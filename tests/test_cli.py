from datetime import date

import pytest

from climaperu import cli


def test_ingest_command_passes_dates(monkeypatch, tmp_path):
    captured = {}

    def fake_run(db, raw_dir, start, end):
        captured.update(db=db, raw_dir=raw_dir, start=start, end=end)
        return {"stations_ok": 10, "stations_failed": [], "reference_failed": [], "rows": 100}

    monkeypatch.setattr(cli, "run_ingestion", fake_run)
    code = cli.main(["ingest", "--start", "2024-01-01", "--end", "2024-01-31", "--db", "x.db"])
    assert code == 0
    assert captured["start"] == date(2024, 1, 1)
    assert captured["end"] == date(2024, 1, 31)
    assert captured["db"] == "x.db"


def test_ingest_returns_error_code_on_failure(monkeypatch):
    monkeypatch.setattr(
        cli,
        "run_ingestion",
        lambda db, raw_dir, start, end: {
            "stations_ok": 0,
            "stations_failed": ["lima"],
            "reference_failed": [],
            "rows": 0,
        },
    )
    assert cli.main(["ingest", "--start", "2024-01-01", "--end", "2024-01-02"]) == 1


def test_invalid_date_is_rejected():
    with pytest.raises(SystemExit):
        cli.main(["ingest", "--start", "not-a-date"])
