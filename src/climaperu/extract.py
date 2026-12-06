import json
import time
from collections.abc import Callable
from datetime import date
from pathlib import Path

import httpx

from climaperu.config import (
    API_URL,
    COMMUNITY,
    NASA_TO_COLUMN,
    REFERENCE_API_URL,
    REFERENCE_TIMEZONE,
    REFERENCE_TO_COLUMN,
    Station,
)


class ExtractError(RuntimeError):
    pass


def get_json(
    client: httpx.Client,
    url: str,
    params: dict,
    is_valid: Callable[[dict], bool],
    label: str,
    retries: int = 3,
    backoff_seconds: float = 2.0,
) -> dict:
    last_error: Exception | None = None
    for attempt in range(1, retries + 1):
        try:
            response = client.get(url, params=params)
            response.raise_for_status()
            payload = response.json()
            if not is_valid(payload):
                raise ExtractError(f"Unexpected response for {label}")
            return payload
        except (httpx.HTTPError, ValueError, ExtractError) as error:
            last_error = error
            if attempt < retries:
                time.sleep(backoff_seconds * attempt)
    raise ExtractError(f"Could not fetch {label} after {retries} attempts: {last_error}")


def fetch_station(
    client: httpx.Client,
    station: Station,
    start: date,
    end: date,
    retries: int = 3,
    backoff_seconds: float = 2.0,
) -> dict:
    params = {
        "parameters": ",".join(NASA_TO_COLUMN),
        "community": COMMUNITY,
        "latitude": station.latitude,
        "longitude": station.longitude,
        "start": start.strftime("%Y%m%d"),
        "end": end.strftime("%Y%m%d"),
        "format": "JSON",
    }
    return get_json(
        client,
        API_URL,
        params,
        lambda payload: "parameter" in payload.get("properties", {}),
        station.id,
        retries,
        backoff_seconds,
    )


def fetch_reference(
    client: httpx.Client,
    station: Station,
    start: date,
    end: date,
    retries: int = 3,
    backoff_seconds: float = 2.0,
) -> dict:
    params = {
        "latitude": station.latitude,
        "longitude": station.longitude,
        "start_date": start.isoformat(),
        "end_date": end.isoformat(),
        "daily": ",".join(REFERENCE_TO_COLUMN),
        "timezone": REFERENCE_TIMEZONE,
    }
    return get_json(
        client,
        REFERENCE_API_URL,
        params,
        lambda payload: "time" in payload.get("daily", {}),
        f"{station.id} (reference)",
        retries,
        backoff_seconds,
    )


def save_raw(
    payload: dict, station: Station, start: date, end: date, raw_dir: Path, source: str = "nasa"
) -> Path:
    raw_dir.mkdir(parents=True, exist_ok=True)
    path = raw_dir / f"{source}_{station.id}_{start:%Y%m%d}_{end:%Y%m%d}.json"
    path.write_text(json.dumps(payload), encoding="utf-8")
    return path
