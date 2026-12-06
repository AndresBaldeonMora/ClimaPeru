CREATE TABLE IF NOT EXISTS station (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    region TEXT NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS daily_observation (
    station_id TEXT NOT NULL REFERENCES station (id),
    obs_date TEXT NOT NULL,
    t2m REAL,
    t2m_max REAL,
    t2m_min REAL,
    precip_mm REAL,
    rh2m REAL,
    quality_flag TEXT NOT NULL CHECK (quality_flag IN ('ok', 'missing', 'out_of_range', 'inconsistent')),
    PRIMARY KEY (station_id, obs_date)
);

CREATE TABLE IF NOT EXISTS reference_observation (
    station_id TEXT NOT NULL REFERENCES station (id),
    obs_date TEXT NOT NULL,
    t2m REAL,
    t2m_max REAL,
    t2m_min REAL,
    precip_mm REAL,
    rh2m REAL,
    PRIMARY KEY (station_id, obs_date)
);

CREATE TABLE IF NOT EXISTS grid_elevation (
    station_id TEXT NOT NULL REFERENCES station (id),
    source TEXT NOT NULL,
    elevation_m REAL NOT NULL,
    PRIMARY KEY (station_id, source)
);

CREATE INDEX IF NOT EXISTS ix_daily_observation_date ON daily_observation (obs_date);

CREATE TABLE IF NOT EXISTS ingestion_run (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    started_at TEXT NOT NULL,
    finished_at TEXT,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    stations INTEGER NOT NULL DEFAULT 0,
    rows_loaded INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'running'
);

CREATE VIEW IF NOT EXISTS monthly_summary AS
SELECT
    station_id,
    substr(obs_date, 1, 7) AS month,
    COUNT(*) AS days,
    SUM(CASE WHEN quality_flag = 'ok' THEN 1 ELSE 0 END) AS ok_days,
    ROUND(AVG(CASE WHEN quality_flag = 'ok' THEN t2m END), 2) AS avg_t2m,
    ROUND(MAX(CASE WHEN quality_flag = 'ok' THEN t2m_max END), 2) AS max_t2m,
    ROUND(MIN(CASE WHEN quality_flag = 'ok' THEN t2m_min END), 2) AS min_t2m,
    ROUND(SUM(CASE WHEN quality_flag = 'ok' THEN precip_mm END), 2) AS total_precip_mm,
    ROUND(AVG(CASE WHEN quality_flag = 'ok' THEN rh2m END), 2) AS avg_rh2m
FROM daily_observation
GROUP BY station_id, substr(obs_date, 1, 7);

CREATE VIEW IF NOT EXISTS quality_report AS
SELECT
    station_id,
    quality_flag,
    COUNT(*) AS days
FROM daily_observation
GROUP BY station_id, quality_flag;
