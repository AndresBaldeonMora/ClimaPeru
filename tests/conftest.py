import httpx
import pytest

from climaperu.config import NASA_TO_COLUMN


def make_payload(days: dict[str, dict[str, float]]) -> dict:
    parameter: dict[str, dict[str, float]] = {name: {} for name in NASA_TO_COLUMN}
    for day, values in days.items():
        for name in NASA_TO_COLUMN:
            parameter[name][day] = values[name]
    return {
        "type": "Feature",
        "geometry": {"coordinates": [-77.04, -12.05, 1194.76]},
        "properties": {"parameter": parameter},
        "header": {"fill_value": -999.0},
    }


GOOD_DAY = {"T2M": 18.0, "T2M_MAX": 22.0, "T2M_MIN": 14.0, "PRECTOTCORR": 1.5, "RH2M": 70.0}


def make_reference_payload(offset: float = 3.0) -> dict:
    return {
        "elevation": 148.0,
        "daily": {
            "time": ["2024-01-01", "2024-01-02", "2024-01-03", "2024-01-04"],
            "temperature_2m_mean": [18.0 + offset, 18.5 + offset, 19.0 + offset, 19.5 + offset],
            "temperature_2m_max": [22.0, 22.0, 22.0, 22.0],
            "temperature_2m_min": [14.0, 14.0, 14.0, 14.0],
            "precipitation_sum": [1.5, 0.5, 2.0, 1.0],
            "relative_humidity_2m_mean": [70, 71, 72, 73],
        },
    }


@pytest.fixture
def good_payload() -> dict:
    return make_payload(
        {
            "20240101": GOOD_DAY,
            "20240102": {**GOOD_DAY, "PRECTOTCORR": -999.0},
            "20240103": {**GOOD_DAY, "RH2M": 140.0},
            "20240104": {**GOOD_DAY, "T2M": 30.0},
        }
    )


@pytest.fixture
def mock_client(good_payload: dict) -> httpx.Client:
    def handler(request: httpx.Request) -> httpx.Response:
        if "open-meteo" in request.url.host:
            return httpx.Response(200, json=make_reference_payload())
        return httpx.Response(200, json=good_payload)

    return httpx.Client(transport=httpx.MockTransport(handler))
