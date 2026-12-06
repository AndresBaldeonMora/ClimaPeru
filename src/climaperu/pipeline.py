import time
from collections.abc import Callable
from datetime import date
from pathlib import Path

import httpx

from climaperu import load
from climaperu.config import STATIONS, Station
from climaperu.extract import ExtractError, fetch_reference, fetch_station, save_raw
from climaperu.quality import (
    build_reference_rows,
    build_rows,
    nasa_elevation,
    reference_elevation,
)


def run_ingestion(
    db_path: str | Path,
    raw_dir: str | Path,
    start: date,
    end: date,
    stations: tuple[Station, ...] = STATIONS,
    client: httpx.Client | None = None,
    pause_seconds: float = 1.0,
    with_reference: bool = True,
    log: Callable[[str], None] = print,
) -> dict:
    if start > end:
        raise ValueError("start must be on or before end")
    own_client = client is None
    http = client or httpx.Client(timeout=60.0)
    connection = load.connect(db_path)
    load.init_db(connection)
    run_id = load.start_run(connection, start, end)
    total_rows = 0
    done = 0
    failed: list[str] = []
    reference_failed: list[str] = []
    try:
        for station in stations:
            try:
                payload = fetch_station(http, station, start, end)
            except ExtractError as error:
                log(f"FAILED {station.id}: {error}")
                failed.append(station.id)
                continue
            save_raw(payload, station, start, end, Path(raw_dir))
            rows = build_rows(station.id, payload)
            total_rows += load.load_rows(connection, rows)
            load.save_elevation(connection, station.id, "nasa_power", nasa_elevation(payload))
            done += 1
            log(f"OK {station.id}: {len(rows)} rows")
            if with_reference:
                try:
                    reference = fetch_reference(http, station, start, end)
                except ExtractError as error:
                    log(f"REFERENCE FAILED {station.id}: {error}")
                    reference_failed.append(station.id)
                else:
                    save_raw(reference, station, start, end, Path(raw_dir), "open_meteo")
                    load.load_reference_rows(
                        connection, build_reference_rows(station.id, reference)
                    )
                    load.save_elevation(
                        connection, station.id, "open_meteo", reference_elevation(reference)
                    )
            if pause_seconds:
                time.sleep(pause_seconds)
        status = "ok" if not failed and not reference_failed else "partial"
        load.finish_run(connection, run_id, done, total_rows, status)
    finally:
        connection.close()
        if own_client:
            http.close()
    return {
        "stations_ok": done,
        "stations_failed": failed,
        "reference_failed": reference_failed,
        "rows": total_rows,
    }
