import sqlite3
from datetime import UTC, date, datetime
from importlib import resources
from pathlib import Path

from climaperu.config import STATIONS

UPSERT_OBSERVATION = """
INSERT INTO daily_observation
    (station_id, obs_date, t2m, t2m_max, t2m_min, precip_mm, rh2m, quality_flag)
VALUES
    (:station_id, :obs_date, :t2m, :t2m_max, :t2m_min, :precip_mm, :rh2m, :quality_flag)
ON CONFLICT (station_id, obs_date) DO UPDATE SET
    t2m = excluded.t2m,
    t2m_max = excluded.t2m_max,
    t2m_min = excluded.t2m_min,
    precip_mm = excluded.precip_mm,
    rh2m = excluded.rh2m,
    quality_flag = excluded.quality_flag
"""

UPSERT_REFERENCE = """
INSERT INTO reference_observation
    (station_id, obs_date, t2m, t2m_max, t2m_min, precip_mm, rh2m)
VALUES
    (:station_id, :obs_date, :t2m, :t2m_max, :t2m_min, :precip_mm, :rh2m)
ON CONFLICT (station_id, obs_date) DO UPDATE SET
    t2m = excluded.t2m,
    t2m_max = excluded.t2m_max,
    t2m_min = excluded.t2m_min,
    precip_mm = excluded.precip_mm,
    rh2m = excluded.rh2m
"""

UPSERT_STATION = """
INSERT INTO station (id, name, region, latitude, longitude)
VALUES (:id, :name, :region, :latitude, :longitude)
ON CONFLICT (id) DO UPDATE SET
    name = excluded.name,
    region = excluded.region,
    latitude = excluded.latitude,
    longitude = excluded.longitude
"""


def connect(db_path: str | Path) -> sqlite3.Connection:
    path = Path(db_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(path)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def init_db(connection: sqlite3.Connection) -> None:
    schema = resources.files("climaperu").joinpath("schema.sql").read_text(encoding="utf-8")
    connection.executescript(schema)
    connection.executemany(
        UPSERT_STATION,
        [
            {
                "id": s.id,
                "name": s.name,
                "region": s.region,
                "latitude": s.latitude,
                "longitude": s.longitude,
            }
            for s in STATIONS
        ],
    )
    connection.commit()


def start_run(connection: sqlite3.Connection, start: date, end: date) -> int:
    cursor = connection.execute(
        "INSERT INTO ingestion_run (started_at, start_date, end_date) VALUES (?, ?, ?)",
        (datetime.now(UTC).isoformat(timespec="seconds"), start.isoformat(), end.isoformat()),
    )
    connection.commit()
    return int(cursor.lastrowid)


def finish_run(
    connection: sqlite3.Connection, run_id: int, stations: int, rows_loaded: int, status: str
) -> None:
    connection.execute(
        "UPDATE ingestion_run SET finished_at = ?, stations = ?, rows_loaded = ?, status = ? "
        "WHERE id = ?",
        (
            datetime.now(UTC).isoformat(timespec="seconds"),
            stations,
            rows_loaded,
            status,
            run_id,
        ),
    )
    connection.commit()


def load_reference_rows(connection: sqlite3.Connection, rows: list[dict]) -> int:
    connection.executemany(UPSERT_REFERENCE, rows)
    connection.commit()
    return len(rows)


def save_elevation(
    connection: sqlite3.Connection, station_id: str, source: str, elevation_m: float | None
) -> None:
    if elevation_m is None:
        return
    connection.execute(
        "INSERT INTO grid_elevation (station_id, source, elevation_m) VALUES (?, ?, ?) "
        "ON CONFLICT (station_id, source) DO UPDATE SET elevation_m = excluded.elevation_m",
        (station_id, source, elevation_m),
    )
    connection.commit()


def load_rows(connection: sqlite3.Connection, rows: list[dict]) -> int:
    connection.executemany(UPSERT_OBSERVATION, rows)
    connection.commit()
    return len(rows)
