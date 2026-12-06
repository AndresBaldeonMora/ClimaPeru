import csv
import io
import sqlite3
from collections.abc import Iterable
from pathlib import Path

from climaperu.compare import compare_all

DAILY_QUERY = """
SELECT s.name AS city, s.region, d.obs_date, d.t2m, d.t2m_max, d.t2m_min,
       d.precip_mm, d.rh2m, d.quality_flag
FROM daily_observation d
JOIN station s ON s.id = d.station_id
WHERE (:station_id IS NULL OR s.id = :station_id)
ORDER BY s.name, d.obs_date
"""

MONTHLY_QUERY = """
SELECT s.name AS city, s.region, m.month, m.days, m.ok_days, m.avg_t2m, m.max_t2m,
       m.min_t2m, m.total_precip_mm, m.avg_rh2m
FROM monthly_summary m
JOIN station s ON s.id = m.station_id
WHERE (:station_id IS NULL OR s.id = :station_id)
ORDER BY s.name, m.month
"""

KINDS = ("daily", "monthly", "comparison")

Table = tuple[list[str], Iterable[tuple]]


def query_table(connection: sqlite3.Connection, query: str, station_id: str | None) -> Table:
    cursor = connection.execute(query, {"station_id": station_id})
    return [column[0] for column in cursor.description], (tuple(row) for row in cursor)


def comparison_table(connection: sqlite3.Connection) -> Table:
    rows = compare_all(connection)
    names = {row["id"]: row["name"] for row in connection.execute("SELECT id, name FROM station")}
    if not rows:
        return ["city"], []
    headers = ["city", *[key for key in rows[0] if key != "station_id"]]
    body = [
        (names[row["station_id"]], *[value for key, value in row.items() if key != "station_id"])
        for row in rows
    ]
    return headers, body


def build_table(connection: sqlite3.Connection, kind: str, station_id: str | None = None) -> Table:
    if kind == "daily":
        return query_table(connection, DAILY_QUERY, station_id)
    if kind == "monthly":
        return query_table(connection, MONTHLY_QUERY, station_id)
    if kind == "comparison":
        return comparison_table(connection)
    raise ValueError(f"Unknown export: {kind}")


def write_table(handle, table: Table) -> int:
    headers, rows = table
    writer = csv.writer(handle)
    writer.writerow(headers)
    count = 0
    for row in rows:
        writer.writerow(row)
        count += 1
    return count


def csv_text(connection: sqlite3.Connection, kind: str, station_id: str | None = None) -> str:
    buffer = io.StringIO()
    buffer.write("﻿")
    write_table(buffer, build_table(connection, kind, station_id))
    return buffer.getvalue()


def export_csv(connection: sqlite3.Connection, out_dir: str | Path) -> dict[str, int]:
    target = Path(out_dir)
    target.mkdir(parents=True, exist_ok=True)
    counts = {}
    for kind in KINDS:
        with (target / f"{kind}.csv").open("w", newline="", encoding="utf-8-sig") as handle:
            counts[f"{kind}.csv"] = write_table(handle, build_table(connection, kind))
    return counts
