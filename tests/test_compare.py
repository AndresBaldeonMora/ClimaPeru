import math

import pytest

from climaperu import load
from climaperu.compare import compare_station, pearson, verdict


def seed(tmp_path, offset, rain_scale=1.0):
    connection = load.connect(tmp_path / "c.db")
    load.init_db(connection)
    nasa, reference = [], []
    for day in range(1, 29):
        base = 15 + 5 * math.sin(day / 4)
        date_text = f"2024-02-{day:02d}"
        nasa.append(
            {
                "station_id": "lima",
                "obs_date": date_text,
                "t2m": base,
                "t2m_max": base + 4,
                "t2m_min": base - 4,
                "precip_mm": 1.0,
                "rh2m": 70.0,
                "quality_flag": "ok",
            }
        )
        reference.append(
            {
                "station_id": "lima",
                "obs_date": date_text,
                "t2m": base + offset,
                "t2m_max": base + 4,
                "t2m_min": base - 4,
                "precip_mm": 1.0 * rain_scale,
                "rh2m": 70.0,
            }
        )
    load.load_rows(connection, nasa)
    load.load_reference_rows(connection, reference)
    load.save_elevation(connection, "lima", "nasa_power", 1194.8)
    load.save_elevation(connection, "lima", "open_meteo", 148.0)
    return connection


def test_large_offset_is_flagged_for_review(tmp_path):
    connection = seed(tmp_path, offset=3.0)
    result = compare_station(connection, "lima")
    assert result["temperature_bias_c"] == -3.0
    assert result["temperature_correlation"] == 1.0
    assert result["elevation_gap_m"] == 1046.8
    assert result["verdict"] == "review"
    connection.close()


def test_small_offset_is_consistent(tmp_path):
    connection = seed(tmp_path, offset=0.5, rain_scale=2.0)
    result = compare_station(connection, "lima")
    assert result["verdict"] == "consistent"
    assert result["rain_total_ratio"] == 0.5
    connection.close()


def test_no_reference_data_is_insufficient(tmp_path):
    connection = load.connect(tmp_path / "e.db")
    load.init_db(connection)
    result = compare_station(connection, "lima")
    assert result["days_compared"] == 0
    assert result["verdict"] == "insufficient_data"
    connection.close()


def test_pearson_handles_constant_and_short_series():
    assert pearson([1.0, 1.0, 1.0], [1.0, 2.0, 3.0]) is None
    assert pearson([1.0], [1.0]) is None


@pytest.mark.parametrize(
    ("bias", "mae", "expected"),
    [
        (1.4, 1.9, "consistent"),
        (1.6, 1.0, "review"),
        (0.1, 2.5, "review"),
        (None, 1.0, "insufficient_data"),
    ],
)
def test_verdict_thresholds(bias, mae, expected):
    assert verdict(bias, mae) == expected
