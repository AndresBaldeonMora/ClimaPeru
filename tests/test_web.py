import sys
import types
from datetime import date

import pytest
from fastapi.testclient import TestClient

from climaperu import api as api_module
from climaperu import ask_service
from climaperu.ask_service import DEMO_EXAMPLES, RateLimiter, find_example, run_live
from climaperu.config import STATIONS
from climaperu.pipeline import run_ingestion


@pytest.fixture
def client(tmp_path, mock_client, monkeypatch):
    db = tmp_path / "web.db"
    run_ingestion(
        db,
        tmp_path / "raw",
        date(2024, 1, 1),
        date(2024, 1, 4),
        stations=STATIONS[:2],
        client=mock_client,
        pause_seconds=0,
        log=lambda message: None,
    )
    monkeypatch.setenv("CLIMAPERU_DB", str(db))
    monkeypatch.delenv("ANTHROPIC_API_KEY", raising=False)
    monkeypatch.delenv("ANTHROPIC_AUTH_TOKEN", raising=False)
    monkeypatch.setattr(api_module, "live_limiter", RateLimiter(3))
    return TestClient(app_ref())


def app_ref():
    return api_module.app


def test_static_assets_are_served(client):
    assert "ClimaPeru" in client.get("/").text
    assert client.get("/static/app.js").status_code == 200
    assert "--temp" in client.get("/static/app.css").text


def test_summary(client):
    rows = client.get("/summary").json()
    assert len(rows) == 10
    lima = next(row for row in rows if row["id"] == "lima")
    assert lima["days"] == 1
    assert lima["avg_t2m"] == 18.0
    assert lima["rain_mm_per_year"] == round(1.5 * 365.25)
    empty = next(row for row in rows if row["id"] == "tacna")
    assert empty["days"] == 0
    assert empty["avg_t2m"] is None


def test_export_csv_for_one_station(client):
    response = client.get("/export/daily.csv", params={"station": "lima"})
    assert response.status_code == 200
    assert response.headers["content-type"].startswith("text/csv")
    assert 'filename="climaperu_daily_lima.csv"' in response.headers["content-disposition"]
    lines = response.text.lstrip("﻿").strip().splitlines()
    assert lines[0].startswith("city,region,obs_date")
    assert len(lines) == 5
    assert all(line.startswith("Lima,") for line in lines[1:])


def test_export_all_and_comparison(client):
    assert len(client.get("/export/monthly.csv").text.strip().splitlines()) == 3
    comparison = client.get("/export/comparison.csv").text.lstrip("﻿").splitlines()
    assert comparison[0].startswith("city,days_compared")


def test_export_rejects_unknown(client):
    assert client.get("/export/secret.csv").status_code == 404
    assert client.get("/export/daily.csv", params={"station": "nope"}).status_code == 404


def test_ask_status_in_demo_mode(client):
    status = client.get("/ask/status").json()
    assert status["mode"] == "demo"
    assert [item["question"] for item in status["examples"]] == [
        item["question"] for item in DEMO_EXAMPLES
    ]


def test_demo_example_runs_real_query(client):
    body = client.post(
        "/ask", json={"question": "  what was the RAINIEST month in cusco and how much rain fell? "}
    ).json()
    assert body["mode"] == "demo"
    assert body["status"] == "answer"
    assert body["columns"] == ["month", "total_precip_mm"]
    assert body["rows"] == [["2024-01", 1.5]]
    assert body["answer"] == "The rainiest month in Cusco was 2024-01, with 1.5 mm of rain."
    assert "monthly_summary" in body["sql"]


def test_demo_example_without_rows_is_empty(client):
    question = "What was the highest daily maximum temperature in Pucallpa?"
    body = client.post("/ask", json={"question": question}).json()
    assert body["status"] == "empty"
    assert body["rows"] == []


def test_demo_declined_and_unknown_questions(client):
    declined = client.post("/ask", json={"question": "¿Va a llover mañana en Lima?"}).json()
    assert declined["status"] == "declined"
    assert declined["sql"] is None
    unknown = client.post("/ask", json={"question": "Average humidity in Puno?"}).json()
    assert unknown["status"] == "demo_only"


@pytest.mark.parametrize("question", ["", "   ", "x" * 301])
def test_ask_validates_input(client, question):
    assert client.post("/ask", json={"question": question}).status_code == 422


def test_all_demo_examples_run(client):
    for item in DEMO_EXAMPLES:
        body = client.post("/ask", json={"question": item["question"]}).json()
        assert body["status"] in {"answer", "empty", "declined"}


def test_live_mode_uses_agent_and_rate_limits(client, monkeypatch):
    monkeypatch.setattr(api_module, "live_available", lambda: True)
    calls = []

    def fake_live(question, db_path):
        calls.append(question)
        return ask_service.response(question, "live", "answer", answer="ok", attempts=1)

    monkeypatch.setattr(api_module, "run_live", fake_live)
    assert client.get("/ask/status").json()["mode"] == "live"
    for _ in range(3):
        assert client.post("/ask", json={"question": "Any city?"}).json()["mode"] == "live"
    assert client.post("/ask", json={"question": "Any city?"}).status_code == 429
    assert calls == ["Any city?"] * 3


def test_live_mode_errors_become_502(client, monkeypatch):
    monkeypatch.setattr(api_module, "live_available", lambda: True)

    def broken(question, db_path):
        raise ask_service.AskError("Invalid or missing API key.")

    monkeypatch.setattr(api_module, "run_live", broken)
    response = client.post("/ask", json={"question": "Any city?"})
    assert response.status_code == 502
    assert "API key" in response.json()["detail"]


def test_find_example_and_rate_limiter():
    assert find_example("¿CUÁL es la ciudad   más fría en promedio?")["id"] == "coldest-city"
    assert find_example("something else") is None
    limiter = RateLimiter(2, window_seconds=60)
    assert [limiter.allow("a"), limiter.allow("a"), limiter.allow("a"), limiter.allow("b")] == [
        True,
        True,
        False,
        True,
    ]


def test_live_available_rules(monkeypatch):
    monkeypatch.delenv("ANTHROPIC_API_KEY", raising=False)
    monkeypatch.delenv("ANTHROPIC_AUTH_TOKEN", raising=False)
    assert ask_service.live_available() is False
    monkeypatch.setenv("ANTHROPIC_API_KEY", "x")
    monkeypatch.setitem(sys.modules, "climapreguntas", types.ModuleType("climapreguntas"))
    assert ask_service.live_available() is True
    monkeypatch.setenv("CLIMAPERU_ASK_MODE", "demo")
    assert ask_service.live_available() is False


def install_fake_assistant(monkeypatch, answer=None, llm_error=None):
    from types import SimpleNamespace

    class QueryError(ValueError):
        pass

    class LLMError(RuntimeError):
        pass

    def ask(question, connection, llm):
        if llm_error:
            raise LLMError(llm_error)
        return answer

    modules = {
        "climapreguntas": types.ModuleType("climapreguntas"),
        "climapreguntas.agent": SimpleNamespace(ask=ask),
        "climapreguntas.guard": SimpleNamespace(
            QueryError=QueryError, open_readonly=lambda path: SimpleNamespace(close=lambda: None)
        ),
        "climapreguntas.llm": SimpleNamespace(AnthropicLLM=lambda: object(), LLMError=LLMError),
    }
    for name, module in modules.items():
        monkeypatch.setitem(sys.modules, name, module)


def fake_answer(declined=False, rows=None, result=True):
    from types import SimpleNamespace

    query = SimpleNamespace(columns=["a"], rows=rows or [], truncated=False) if result else None
    return SimpleNamespace(
        declined=declined, text="texto", sql="SELECT 1", attempts=2, result=query
    )


def test_run_live_maps_agent_answers(monkeypatch, tmp_path):
    install_fake_assistant(monkeypatch, fake_answer(rows=[[1]]))
    assert run_live("q", tmp_path)["status"] == "answer"
    install_fake_assistant(monkeypatch, fake_answer(rows=[]))
    assert run_live("q", tmp_path)["status"] == "empty"
    install_fake_assistant(monkeypatch, fake_answer(declined=True))
    declined = run_live("q", tmp_path)
    assert declined["status"] == "declined"
    assert declined["answer"] == "texto"
    install_fake_assistant(monkeypatch, fake_answer(result=False))
    blocked = run_live("q", tmp_path)
    assert blocked["status"] == "blocked"
    assert blocked["attempts"] == 2


def test_run_live_translates_llm_errors(monkeypatch, tmp_path):
    install_fake_assistant(monkeypatch, llm_error="no key")
    with pytest.raises(ask_service.AskError, match="no key"):
        run_live("q", tmp_path)
