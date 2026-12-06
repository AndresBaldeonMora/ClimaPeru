from datetime import date, datetime, timedelta

from climaperu.config import LIMITS, NASA_TO_COLUMN, REFERENCE_TO_COLUMN

DEFAULT_FILL_VALUE = -999.0
COLUMNS = tuple(NASA_TO_COLUMN.values())


def build_rows(station_id: str, payload: dict) -> list[dict]:
    fill_value = float(payload.get("header", {}).get("fill_value", DEFAULT_FILL_VALUE))
    parameters = payload["properties"]["parameter"]
    dates = sorted({day for series in parameters.values() for day in series})
    rows = []
    for day in dates:
        row: dict = {
            "station_id": station_id,
            "obs_date": datetime.strptime(day, "%Y%m%d").date().isoformat(),
        }
        for nasa_name, column in NASA_TO_COLUMN.items():
            value = parameters.get(nasa_name, {}).get(day)
            row[column] = None if value is None or float(value) == fill_value else float(value)
        row["quality_flag"] = flag_row(row)
        rows.append(row)
    return rows


def build_reference_rows(station_id: str, payload: dict) -> list[dict]:
    daily = payload["daily"]
    rows = []
    for index, day in enumerate(daily["time"]):
        row: dict = {"station_id": station_id, "obs_date": day}
        for source_name, column in REFERENCE_TO_COLUMN.items():
            values = daily.get(source_name, [])
            value = values[index] if index < len(values) else None
            row[column] = None if value is None else float(value)
        rows.append(row)
    return rows


def nasa_elevation(payload: dict) -> float | None:
    coordinates = payload.get("geometry", {}).get("coordinates", [])
    return float(coordinates[2]) if len(coordinates) > 2 else None


def reference_elevation(payload: dict) -> float | None:
    value = payload.get("elevation")
    return None if value is None else float(value)


def flag_row(row: dict) -> str:
    values = {column: row.get(column) for column in COLUMNS}
    if any(value is None for value in values.values()):
        return "missing"
    for column, (low, high) in LIMITS.items():
        if not low <= values[column] <= high:
            return "out_of_range"
    if not values["t2m_min"] <= values["t2m"] <= values["t2m_max"]:
        return "inconsistent"
    return "ok"


def find_missing_dates(rows: list[dict], start: date, end: date) -> list[date]:
    present = {date.fromisoformat(row["obs_date"]) for row in rows}
    total_days = (end - start).days + 1
    return [
        start + timedelta(days=offset)
        for offset in range(total_days)
        if start + timedelta(days=offset) not in present
    ]
