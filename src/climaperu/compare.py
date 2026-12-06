import sqlite3
import statistics

from climaperu.config import MAX_ABS_TEMPERATURE_BIAS_C, MAX_TEMPERATURE_MAE_C

PAIRS_QUERY = """
SELECT d.obs_date, d.t2m AS nasa_t2m, r.t2m AS ref_t2m,
       d.precip_mm AS nasa_precip, r.precip_mm AS ref_precip
FROM daily_observation d
JOIN reference_observation r
  ON r.station_id = d.station_id AND r.obs_date = d.obs_date
WHERE d.station_id = ? AND d.quality_flag = 'ok'
  AND r.t2m IS NOT NULL AND r.precip_mm IS NOT NULL
ORDER BY d.obs_date
"""


def pearson(xs: list[float], ys: list[float]) -> float | None:
    if len(xs) < 3:
        return None
    try:
        return round(statistics.correlation(xs, ys), 3)
    except statistics.StatisticsError:
        return None


def elevations(connection: sqlite3.Connection, station_id: str) -> dict[str, float]:
    rows = connection.execute(
        "SELECT source, elevation_m FROM grid_elevation WHERE station_id = ?", (station_id,)
    ).fetchall()
    return {row["source"]: row["elevation_m"] for row in rows}


def verdict(bias: float | None, mae: float | None) -> str:
    if bias is None or mae is None:
        return "insufficient_data"
    if abs(bias) <= MAX_ABS_TEMPERATURE_BIAS_C and mae <= MAX_TEMPERATURE_MAE_C:
        return "consistent"
    return "review"


def compare_station(connection: sqlite3.Connection, station_id: str) -> dict:
    pairs = connection.execute(PAIRS_QUERY, (station_id,)).fetchall()
    nasa_t = [row["nasa_t2m"] for row in pairs]
    ref_t = [row["ref_t2m"] for row in pairs]
    bias = (
        round(statistics.fmean(n - r for n, r in zip(nasa_t, ref_t, strict=True)), 2)
        if pairs
        else None
    )
    mae = (
        round(statistics.fmean(abs(n - r) for n, r in zip(nasa_t, ref_t, strict=True)), 2)
        if pairs
        else None
    )
    correlation = pearson(nasa_t, ref_t)
    nasa_rain = sum(row["nasa_precip"] for row in pairs)
    ref_rain = sum(row["ref_precip"] for row in pairs)
    heights = elevations(connection, station_id)
    nasa_height = heights.get("nasa_power")
    ref_height = heights.get("open_meteo")
    return {
        "station_id": station_id,
        "days_compared": len(pairs),
        "temperature_bias_c": bias,
        "temperature_mae_c": mae,
        "temperature_correlation": correlation,
        "rain_total_ratio": round(nasa_rain / ref_rain, 2) if ref_rain > 0 else None,
        "nasa_elevation_m": nasa_height,
        "reference_elevation_m": ref_height,
        "elevation_gap_m": (
            round(nasa_height - ref_height, 1)
            if nasa_height is not None and ref_height is not None
            else None
        ),
        "verdict": verdict(bias, mae),
    }


def compare_all(connection: sqlite3.Connection) -> list[dict]:
    ids = [row["id"] for row in connection.execute("SELECT id FROM station ORDER BY name")]
    return [compare_station(connection, station_id) for station_id in ids]
