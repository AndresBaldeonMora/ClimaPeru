from datetime import date

from climaperu.quality import build_rows, find_missing_dates, flag_row


def test_build_rows_flags_each_case(good_payload):
    rows = build_rows("lima", good_payload)
    flags = {row["obs_date"]: row["quality_flag"] for row in rows}
    assert flags == {
        "2024-01-01": "ok",
        "2024-01-02": "missing",
        "2024-01-03": "out_of_range",
        "2024-01-04": "inconsistent",
    }


def test_fill_value_becomes_none(good_payload):
    rows = build_rows("lima", good_payload)
    assert rows[1]["precip_mm"] is None


def test_flag_priority_missing_over_range():
    row = {"t2m": None, "t2m_max": 22.0, "t2m_min": 14.0, "precip_mm": 1.0, "rh2m": 500.0}
    assert flag_row(row) == "missing"


def test_find_missing_dates():
    rows = [{"obs_date": "2024-01-01"}, {"obs_date": "2024-01-03"}]
    assert find_missing_dates(rows, date(2024, 1, 1), date(2024, 1, 4)) == [
        date(2024, 1, 2),
        date(2024, 1, 4),
    ]
