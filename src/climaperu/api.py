import os
import sqlite3
from collections.abc import Iterator
from datetime import date
from pathlib import Path
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Query, Request
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from climaperu import __version__
from climaperu.ask_service import (
    DEMO_EXAMPLES,
    LIVE_REQUESTS_PER_MINUTE,
    MAX_QUESTION_CHARS,
    AskError,
    RateLimiter,
    find_example,
    live_available,
    response,
    run_example,
    run_live,
)
from climaperu.compare import compare_all
from climaperu.config import DEFAULT_DB, MAX_DAILY_RANGE_DAYS
from climaperu.export import KINDS, csv_text

STATIC_DIR = Path(__file__).parent / "static"


class StationOut(BaseModel):
    id: str
    name: str
    region: str
    latitude: float
    longitude: float


class DailyOut(BaseModel):
    obs_date: date
    t2m: float | None
    t2m_max: float | None
    t2m_min: float | None
    precip_mm: float | None
    rh2m: float | None
    quality_flag: str


class MonthlyOut(BaseModel):
    month: str
    days: int
    ok_days: int
    avg_t2m: float | None
    max_t2m: float | None
    min_t2m: float | None
    total_precip_mm: float | None
    avg_rh2m: float | None


class QualityOut(BaseModel):
    station_id: str
    quality_flag: str
    days: int


class ComparisonOut(BaseModel):
    station_id: str
    days_compared: int
    temperature_bias_c: float | None
    temperature_mae_c: float | None
    temperature_correlation: float | None
    rain_total_ratio: float | None
    nasa_elevation_m: float | None
    reference_elevation_m: float | None
    elevation_gap_m: float | None
    verdict: str


class SummaryOut(BaseModel):
    id: str
    name: str
    region: str
    latitude: float
    longitude: float
    days: int
    avg_t2m: float | None
    max_t2m: float | None
    min_t2m: float | None
    rain_mm_per_year: float | None


class AskIn(BaseModel):
    question: str = Field(min_length=1, max_length=MAX_QUESTION_CHARS)


class AskOut(BaseModel):
    question: str
    mode: str
    status: str
    answer: str | None
    sql: str | None
    columns: list[str]
    rows: list[list]
    truncated: bool
    attempts: int


app = FastAPI(
    title="ClimaPeru API",
    version=__version__,
    description="Daily climate data for Peruvian cities from NASA POWER and Open-Meteo, "
    "with quality flags, a source comparison and a plain-language assistant.",
)
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")
live_limiter = RateLimiter(LIVE_REQUESTS_PER_MINUTE)


def database_path() -> Path:
    return Path(os.environ.get("CLIMAPERU_DB", DEFAULT_DB)).resolve()


def get_connection() -> Iterator[sqlite3.Connection]:
    db_path = database_path()
    if not db_path.exists():
        raise HTTPException(status_code=503, detail="Database not initialised. Run ingestion.")
    connection = sqlite3.connect(
        f"file:{db_path.as_posix()}?mode=ro", uri=True, check_same_thread=False
    )
    connection.row_factory = sqlite3.Row
    try:
        yield connection
    finally:
        connection.close()


Db = Annotated[sqlite3.Connection, Depends(get_connection)]


def require_station(connection: sqlite3.Connection, station_id: str) -> None:
    row = connection.execute("SELECT 1 FROM station WHERE id = ?", (station_id,)).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Station not found")


@app.get("/", include_in_schema=False)
def dashboard() -> FileResponse:
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/summary", response_model=list[SummaryOut])
def summary(connection: Db) -> list[dict]:
    rows = connection.execute(
        "SELECT s.id, s.name, s.region, s.latitude, s.longitude, COUNT(d.obs_date) AS days, "
        "ROUND(AVG(d.t2m), 1) AS avg_t2m, ROUND(MAX(d.t2m_max), 1) AS max_t2m, "
        "ROUND(MIN(d.t2m_min), 1) AS min_t2m, "
        "ROUND(SUM(d.precip_mm) * 365.25 / NULLIF(COUNT(d.obs_date), 0)) AS rain_mm_per_year "
        "FROM station s LEFT JOIN daily_observation d "
        "ON d.station_id = s.id AND d.quality_flag = 'ok' "
        "GROUP BY s.id ORDER BY s.name"
    ).fetchall()
    return [dict(row) for row in rows]


@app.get("/export/{kind}.csv")
def export(kind: str, connection: Db, station: str | None = None) -> Response:
    if kind not in KINDS:
        raise HTTPException(status_code=404, detail="Unknown export")
    if station is not None:
        require_station(connection, station)
    suffix = f"_{station}" if station and kind != "comparison" else ""
    return Response(
        csv_text(connection, kind, station),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="climaperu_{kind}{suffix}.csv"'},
    )


@app.get("/ask/status")
def ask_status() -> dict:
    return {
        "mode": "live" if live_available() else "demo",
        "examples": [
            {"id": item["id"], "lang": item["lang"], "question": item["question"]}
            for item in DEMO_EXAMPLES
        ],
    }


@app.post("/ask", response_model=AskOut)
def ask(body: AskIn, request: Request, connection: Db) -> dict:
    question = body.question.strip()
    if not question:
        raise HTTPException(status_code=422, detail="Question is empty")
    example = find_example(question)
    if not live_available():
        if example is None:
            return response(question, "demo", "demo_only")
        return run_example(example, connection)
    client = request.client.host if request.client else "unknown"
    if not live_limiter.allow(client):
        raise HTTPException(status_code=429, detail="Too many questions. Wait a minute.")
    try:
        return run_live(question, database_path())
    except AskError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "version": __version__}


@app.get("/stations", response_model=list[StationOut])
def list_stations(connection: Db) -> list[dict]:
    rows = connection.execute(
        "SELECT id, name, region, latitude, longitude FROM station ORDER BY name"
    ).fetchall()
    return [dict(row) for row in rows]


@app.get("/stations/{station_id}/daily", response_model=list[DailyOut])
def daily(
    station_id: str,
    connection: Db,
    start: Annotated[date, Query()],
    end: Annotated[date, Query()],
    only_ok: bool = False,
) -> list[dict]:
    if start > end:
        raise HTTPException(status_code=422, detail="start must be on or before end")
    if (end - start).days >= MAX_DAILY_RANGE_DAYS:
        raise HTTPException(
            status_code=422, detail=f"Range too large (max {MAX_DAILY_RANGE_DAYS} days)"
        )
    require_station(connection, station_id)
    query = (
        "SELECT obs_date, t2m, t2m_max, t2m_min, precip_mm, rh2m, quality_flag "
        "FROM daily_observation WHERE station_id = ? AND obs_date BETWEEN ? AND ?"
    )
    if only_ok:
        query += " AND quality_flag = 'ok'"
    query += " ORDER BY obs_date"
    rows = connection.execute(query, (station_id, start.isoformat(), end.isoformat())).fetchall()
    return [dict(row) for row in rows]


@app.get("/stations/{station_id}/monthly", response_model=list[MonthlyOut])
def monthly(station_id: str, connection: Db) -> list[dict]:
    require_station(connection, station_id)
    rows = connection.execute(
        "SELECT month, days, ok_days, avg_t2m, max_t2m, min_t2m, total_precip_mm, avg_rh2m "
        "FROM monthly_summary WHERE station_id = ? ORDER BY month",
        (station_id,),
    ).fetchall()
    return [dict(row) for row in rows]


@app.get("/comparison", response_model=list[ComparisonOut])
def comparison(connection: Db) -> list[dict]:
    return compare_all(connection)


@app.get("/quality", response_model=list[QualityOut])
def quality(connection: Db) -> list[dict]:
    rows = connection.execute(
        "SELECT station_id, quality_flag, days FROM quality_report "
        "ORDER BY station_id, quality_flag"
    ).fetchall()
    return [dict(row) for row in rows]
