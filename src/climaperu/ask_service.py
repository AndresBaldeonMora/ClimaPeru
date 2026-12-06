import os
import sqlite3
import time
from collections import defaultdict, deque
from pathlib import Path

MAX_QUESTION_CHARS = 300
LIVE_REQUESTS_PER_MINUTE = 10

DEMO_EXAMPLES: tuple[dict, ...] = (
    {
        "id": "cusco-rainiest-month",
        "lang": "EN",
        "question": "What was the rainiest month in Cusco and how much rain fell?",
        "sql": (
            "SELECT m.month, m.total_precip_mm\n"
            "FROM monthly_summary m\n"
            "JOIN station s ON s.id = m.station_id\n"
            "WHERE s.name = 'Cusco'\n"
            "ORDER BY m.total_precip_mm DESC\n"
            "LIMIT 1"
        ),
        "answer": "The rainiest month in Cusco was {0}, with {1} mm of rain.",
    },
    {
        "id": "coldest-city",
        "lang": "ES",
        "question": "¿Cuál es la ciudad más fría en promedio?",
        "sql": (
            "SELECT s.name, ROUND(AVG(d.t2m), 1) AS avg_t2m\n"
            "FROM daily_observation d\n"
            "JOIN station s ON s.id = d.station_id\n"
            "WHERE d.quality_flag = 'ok'\n"
            "GROUP BY s.name\n"
            "ORDER BY avg_t2m ASC"
        ),
        "answer": "{0} es la ciudad más fría en promedio, con {1} °C.",
    },
    {
        "id": "rainiest-city",
        "lang": "EN",
        "question": "Which city is the rainiest overall?",
        "sql": (
            "SELECT s.name,\n"
            "       CAST(ROUND(SUM(d.precip_mm) * 365.25 / COUNT(*)) AS INTEGER)\n"
            "       AS rain_mm_per_year\n"
            "FROM daily_observation d\n"
            "JOIN station s ON s.id = d.station_id\n"
            "WHERE d.quality_flag = 'ok'\n"
            "GROUP BY s.name\n"
            "ORDER BY rain_mm_per_year DESC"
        ),
        "answer": "{0} is the rainiest city, with about {1} mm per year.",
    },
    {
        "id": "piura-rainiest-year",
        "lang": "ES",
        "question": "¿En qué año llovió más en Piura?",
        "sql": (
            "SELECT strftime('%Y', d.obs_date) AS year,\n"
            "       ROUND(SUM(d.precip_mm), 1) AS total_precip_mm\n"
            "FROM daily_observation d\n"
            "JOIN station s ON s.id = d.station_id\n"
            "WHERE s.name = 'Piura' AND d.quality_flag = 'ok'\n"
            "GROUP BY year\n"
            "ORDER BY total_precip_mm DESC"
        ),
        "answer": "En Piura llovió más en {0}, con {1} mm (2025 llega solo hasta noviembre).",
    },
    {
        "id": "pucallpa-max",
        "lang": "EN",
        "question": "What was the highest daily maximum temperature in Pucallpa?",
        "sql": (
            "SELECT d.obs_date, d.t2m_max\n"
            "FROM daily_observation d\n"
            "JOIN station s ON s.id = d.station_id\n"
            "WHERE s.name = 'Pucallpa' AND d.quality_flag = 'ok'\n"
            "ORDER BY d.t2m_max DESC\n"
            "LIMIT 1"
        ),
        "answer": "The highest daily maximum in Pucallpa was {1} °C, on {0}.",
    },
    {
        "id": "lima-forecast",
        "lang": "ES",
        "question": "¿Va a llover mañana en Lima?",
        "sql": None,
        "answer": "La base solo tiene datos pasados, no puede pronosticar.",
    },
)


class AskError(RuntimeError):
    pass


class RateLimiter:
    def __init__(self, limit: int, window_seconds: float = 60.0) -> None:
        self.limit = limit
        self.window = window_seconds
        self.hits: dict[str, deque] = defaultdict(deque)

    def allow(self, key: str) -> bool:
        now = time.monotonic()
        hits = self.hits[key]
        while hits and now - hits[0] > self.window:
            hits.popleft()
        if len(hits) >= self.limit:
            return False
        hits.append(now)
        return True


def normalise_question(text: str) -> str:
    return " ".join(text.strip().lower().split())


def find_example(question: str) -> dict | None:
    wanted = normalise_question(question)
    return next(
        (item for item in DEMO_EXAMPLES if normalise_question(item["question"]) == wanted), None
    )


def live_available() -> bool:
    if os.environ.get("CLIMAPERU_ASK_MODE", "").lower() == "demo":
        return False
    if not (os.environ.get("ANTHROPIC_API_KEY") or os.environ.get("ANTHROPIC_AUTH_TOKEN")):
        return False
    try:
        import climapreguntas  # noqa: F401
    except ImportError:
        return False
    return True


def response(question: str, mode: str, status: str, **fields) -> dict:
    base = {
        "question": question,
        "mode": mode,
        "status": status,
        "answer": None,
        "sql": None,
        "columns": [],
        "rows": [],
        "truncated": False,
        "attempts": 0,
    }
    base.update(fields)
    return base


def run_example(item: dict, connection: sqlite3.Connection) -> dict:
    if item["sql"] is None:
        return response(item["question"], "demo", "declined", answer=item["answer"])
    cursor = connection.execute(item["sql"])
    columns = [column[0] for column in cursor.description]
    rows = [list(row) for row in cursor.fetchall()]
    if not rows:
        return response(item["question"], "demo", "empty", sql=item["sql"], columns=columns)
    return response(
        item["question"],
        "demo",
        "answer",
        answer=item["answer"].format(*rows[0]),
        sql=item["sql"],
        columns=columns,
        rows=rows,
        attempts=1,
    )


def run_live(question: str, db_path: Path) -> dict:
    from climapreguntas.agent import ask
    from climapreguntas.guard import QueryError, open_readonly
    from climapreguntas.llm import AnthropicLLM, LLMError

    try:
        connection = open_readonly(db_path)
    except QueryError as error:
        raise AskError(str(error)) from error
    try:
        answer = ask(question, connection, AnthropicLLM())
    except LLMError as error:
        raise AskError(str(error)) from error
    finally:
        connection.close()
    if answer.declined:
        return response(question, "live", "declined", answer=answer.text, attempts=answer.attempts)
    if answer.result is None:
        return response(question, "live", "blocked", sql=answer.sql, attempts=answer.attempts)
    status = "answer" if answer.result.rows else "empty"
    return response(
        question,
        "live",
        status,
        answer=answer.text,
        sql=answer.sql,
        columns=answer.result.columns,
        rows=answer.result.rows,
        truncated=answer.result.truncated,
        attempts=answer.attempts,
    )
