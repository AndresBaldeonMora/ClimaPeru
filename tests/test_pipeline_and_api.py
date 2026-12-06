from datetime import date

import httpx
import pytest
from fastapi.testclient import TestClient

from climaperu import load
from climaperu.api import app
from climaperu.config import STATIONS
from climaperu.extract import ExtractError, fetch_station
from climaperu.pipeline import run_ingestion


@pytest.fixture
def loaded_db(tmp_path, mock_client, monkeypatch):
    db = tmp_path / "test.db"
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
    return db


def count_rows(db):
    connection = load.connect(db)
    try:
        return connection.execute("SELECT COUNT(*) FROM daily_observation").fetchone()[0]
    finally:
        connection.close()


def test_ingestion_is_idempotent(loaded_db, mock_client, tmp_path):
    assert count_rows(loaded_db) == 8
    run_ingestion(
        loaded_db,
        tmp_path / "raw",
        date(2024, 1, 1),
        date(2024, 1, 4),
        stations=STATIONS[:2],
        client=mock_client,
        pause_seconds=0,
        log=lambda message: None,
    )
    assert count_rows(loaded_db) == 8


def test_failed_station_marks_run_partial(tmp_path):
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(500)

    client = httpx.Client(transport=httpx.MockTransport(handler))
    import climaperu.extract as extract

    original_sleep = extract.time.sleep
    extract.time.sleep = lambda seconds: None
    try:
        summary = run_ingestion(
            tmp_path / "x.db",
            tmp_path / "raw",
            date(2024, 1, 1),
            date(2024, 1, 4),
            stations=STATIONS[:1],
            client=client,
            pause_seconds=0,
            log=lambda message: None,
        )
    finally:
        extract.time.sleep = original_sleep
    assert summary["stations_failed"] == ["lima"]


def test_fetch_rejects_unexpected_payload(monkeypatch):
    import climaperu.extract as extract

    monkeypatch.setattr(extract.time, "sleep", lambda seconds: None)
    client = httpx.Client(
        transport=httpx.MockTransport(lambda request: httpx.Response(200, json={"x": 1}))
    )
    with pytest.raises(ExtractError):
        fetch_station(client, STATIONS[0], date(2024, 1, 1), date(2024, 1, 2), retries=2)


def test_api_stations_and_daily(loaded_db):
    client = TestClient(app)
    assert client.get("/health").json()["status"] == "ok"
    assert len(client.get("/stations").json()) == 10
    response = client.get(
        "/stations/lima/daily", params={"start": "2024-01-01", "end": "2024-01-04"}
    )
    assert response.status_code == 200
    assert len(response.json()) == 4
    only_ok = client.get(
        "/stations/lima/daily",
        params={"start": "2024-01-01", "end": "2024-01-04", "only_ok": "true"},
    )
    assert len(only_ok.json()) == 1


def test_api_validation(loaded_db):
    client = TestClient(app)
    assert (
        client.get(
            "/stations/nope/daily", params={"start": "2024-01-01", "end": "2024-01-02"}
        ).status_code
        == 404
    )
    assert (
        client.get(
            "/stations/lima/daily", params={"start": "2024-02-01", "end": "2024-01-02"}
        ).status_code
        == 422
    )
    assert (
        client.get(
            "/stations/lima/daily", params={"start": "1990-01-01", "end": "2024-01-02"}
        ).status_code
        == 422
    )
    assert client.get("/stations/lima/daily", params={"start": "x", "end": "y"}).status_code == 422


def test_api_sql_injection_in_station_id_is_harmless(loaded_db):
    client = TestClient(app)
    response = client.get(
        "/stations/lima'%20OR%201=1--/daily", params={"start": "2024-01-01", "end": "2024-01-02"}
    )
    assert response.status_code == 404


def test_api_monthly_and_quality(loaded_db):
    client = TestClient(app)
    monthly = client.get("/stations/lima/monthly").json()
    assert monthly == [
        {
            "month": "2024-01",
            "days": 4,
            "ok_days": 1,
            "avg_t2m": 18.0,
            "max_t2m": 22.0,
            "min_t2m": 14.0,
            "total_precip_mm": 1.5,
            "avg_rh2m": 70.0,
        }
    ]
    flags = {
        item["quality_flag"]: item["days"]
        for item in client.get("/quality").json()
        if item["station_id"] == "lima"
    }
    assert flags == {"ok": 1, "missing": 1, "out_of_range": 1, "inconsistent": 1}


def test_api_without_database(tmp_path, monkeypatch):
    monkeypatch.setenv("CLIMAPERU_DB", str(tmp_path / "missing.db"))
    assert TestClient(app).get("/stations").status_code == 503


def test_dashboard_is_served(loaded_db):
    response = TestClient(app).get("/")
    assert response.status_code == 200
    assert "ClimaPeru" in response.text


def test_ingestion_stores_reference_and_elevations(loaded_db):
    connection = load.connect(loaded_db)
    try:
        assert connection.execute("SELECT COUNT(*) FROM reference_observation").fetchone()[0] == 8
        sources = {
            row["source"]
            for row in connection.execute("SELECT source FROM grid_elevation").fetchall()
        }
    finally:
        connection.close()
    assert sources == {"nasa_power", "open_meteo"}


def test_reference_failure_does_not_block_main_data(tmp_path, good_payload, monkeypatch):
    import climaperu.extract as extract

    monkeypatch.setattr(extract.time, "sleep", lambda seconds: None)

    def handler(request: httpx.Request) -> httpx.Response:
        if "open-meteo" in request.url.host:
            return httpx.Response(500)
        return httpx.Response(200, json=good_payload)

    summary = run_ingestion(
        tmp_path / "r.db",
        tmp_path / "raw",
        date(2024, 1, 1),
        date(2024, 1, 4),
        stations=STATIONS[:1],
        client=httpx.Client(transport=httpx.MockTransport(handler)),
        pause_seconds=0,
        log=lambda message: None,
    )
    assert summary["stations_ok"] == 1
    assert summary["reference_failed"] == ["lima"]


def test_api_comparison(loaded_db):
    response = TestClient(app).get("/comparison")
    assert response.status_code == 200
    lima = next(item for item in response.json() if item["station_id"] == "lima")
    assert lima["nasa_elevation_m"] == 1194.76
    assert lima["reference_elevation_m"] == 148.0


def test_api_handles_concurrent_requests(loaded_db):
    from concurrent.futures import ThreadPoolExecutor

    client = TestClient(app)

    def call(_):
        return client.get("/stations/lima/monthly").status_code

    with ThreadPoolExecutor(max_workers=8) as pool:
        codes = list(pool.map(call, range(40)))
    assert set(codes) == {200}
