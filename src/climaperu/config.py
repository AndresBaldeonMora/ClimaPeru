from dataclasses import dataclass


@dataclass(frozen=True)
class Station:
    id: str
    name: str
    region: str
    latitude: float
    longitude: float


STATIONS: tuple[Station, ...] = (
    Station("lima", "Lima", "Lima", -12.05, -77.04),
    Station("cusco", "Cusco", "Cusco", -13.53, -71.97),
    Station("arequipa", "Arequipa", "Arequipa", -16.40, -71.54),
    Station("iquitos", "Iquitos", "Loreto", -3.75, -73.25),
    Station("piura", "Piura", "Piura", -5.19, -80.63),
    Station("puno", "Puno", "Puno", -15.84, -70.02),
    Station("cajamarca", "Cajamarca", "Cajamarca", -7.16, -78.51),
    Station("huancayo", "Huancayo", "Junin", -12.07, -75.21),
    Station("tacna", "Tacna", "Tacna", -18.01, -70.25),
    Station("pucallpa", "Pucallpa", "Ucayali", -8.38, -74.55),
)

NASA_TO_COLUMN: dict[str, str] = {
    "T2M": "t2m",
    "T2M_MAX": "t2m_max",
    "T2M_MIN": "t2m_min",
    "PRECTOTCORR": "precip_mm",
    "RH2M": "rh2m",
}

REFERENCE_TO_COLUMN: dict[str, str] = {
    "temperature_2m_mean": "t2m",
    "temperature_2m_max": "t2m_max",
    "temperature_2m_min": "t2m_min",
    "precipitation_sum": "precip_mm",
    "relative_humidity_2m_mean": "rh2m",
}

LIMITS: dict[str, tuple[float, float]] = {
    "t2m": (-30.0, 45.0),
    "t2m_max": (-30.0, 50.0),
    "t2m_min": (-40.0, 40.0),
    "precip_mm": (0.0, 500.0),
    "rh2m": (0.0, 100.0),
}

API_URL = "https://power.larc.nasa.gov/api/temporal/daily/point"
REFERENCE_API_URL = "https://archive-api.open-meteo.com/v1/archive"
REFERENCE_TIMEZONE = "America/Lima"
COMMUNITY = "AG"
DEFAULT_DB = "data/climaperu.db"
DEFAULT_RAW_DIR = "data/raw"
MAX_DAILY_RANGE_DAYS = 3660

MAX_ABS_TEMPERATURE_BIAS_C = 1.5
MAX_TEMPERATURE_MAE_C = 2.0
