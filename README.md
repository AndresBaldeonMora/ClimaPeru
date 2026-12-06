# ClimaPeru

**ES** · [EN](#english)

Flujo de datos climáticos abiertos del Perú. Descarga datos diarios de diez ciudades peruanas desde NASA POWER, los valida, los guarda en SQL y los publica con una API REST y un tablero web.

Existe porque los datos climáticos del Perú son difíciles de obtener de forma limpia y consultable: el servicio meteorológico nacional publica por un portal de descarga manual, con código de verificación y sin API pública. Este proyecto muestra el camino completo, de la fuente cruda a una API documentada, usando solo datos abiertos.

## Qué hace

1. **Extraer**: llama a la API diaria de NASA POWER y al archivo de Open-Meteo para cada ciudad (reintentos con espera creciente; guarda el JSON original para poder rastrearlo).
2. **Control de calidad**: reemplaza los valores de relleno por nulos y marca cada día como `ok`, `missing`, `out_of_range` o `inconsistent` (por ejemplo, temperatura mínima mayor que la media).
3. **Cargar**: inserciones idempotentes en SQLite y una tabla de auditoría `ingestion_run`. Volver a correr el mismo periodo nunca duplica filas.
4. **Servir**: API FastAPI de solo lectura, con entradas validadas y SQL parametrizado.
5. **Web en `/`**: mapa general, panel por ciudad, comparación de fuentes, un asistente en lenguaje natural, cómo se mide el asistente y un caso de estudio de una página (`#/case`). Español e inglés, claro y oscuro, de celular a escritorio. HTML, CSS y JavaScript sin compilación y sin librería de gráficos.

## El asistente (`POST /ask`)

La pantalla Preguntar funciona en uno de dos modos y siempre dice cuál:

- **Modo demo** (por defecto, sin clave de API): solo responde seis preguntas de ejemplo. Cada una ejecuta una consulta fija, de solo lectura, sobre la base real en el momento de la petición, así que las cifras siempre están al día. Cualquier otra pregunta recibe una respuesta clara de "solo demo".
- **Modo real**: instala el paquete [ClimaPreguntas](../ClimaPreguntas) en el mismo entorno (`pip install -e ../ClimaPreguntas`) y define `ANTHROPIC_API_KEY`. Claude escribe el SQL, un validador de dos capas lo revisa y la respuesta vuelve con la consulta y las filas. El modo real tiene un límite de 10 preguntas por minuto por cliente y 300 caracteres por pregunta. Usa `CLIMAPERU_ASK_MODE=demo` para forzar el modo demo en una publicación abierta.

## Fuente de datos y límites

Fuente: [NASA POWER](https://power.larc.nasa.gov/) (MERRA-2). Es un **modelo de reanálisis sobre una grilla de unos 50 km**, no una estación meteorológica física. Sirve para tendencias, estacionalidad y comparar regiones. No reemplaza los registros de estaciones cuando se necesitan extremos locales, sobre todo en valles de montaña. Como el modelo no tiene huecos, las marcas de calidad reales serán casi siempre `ok`; los controles existen para fuentes que sí tienen huecos y errores.

## Comparación de dos fuentes

Cada ciudad también se descarga de [Open-Meteo](https://open-meteo.com/) (reanálisis ERA5, CC BY 4.0, gratis para uso no comercial) para los mismos días, y `GET /comparison` informa sesgo, error medio absoluto, razón de lluvia y la altura de cada celda de la grilla.

Lo que mostraron los datos del 2023-01-01 al 2025-11-30 (10 ciudades, 1065 días cada una):

- Cinco ciudades coinciden en temperatura (sesgo dentro de 1,5 °C y error medio dentro de 2 °C). Cinco reciben el veredicto `review`.
- Parte de la diferencia sigue a la altura de la celda. Arequipa (celda de NASA 1004 m más alta) es 4,1 °C más fría en NASA POWER.
- La altura no lo explica todo: Pucallpa difiere en +2,9 °C con solo 21 m de diferencia de altura.
- La lluvia es la variable más débil. Los totales de NASA POWER son del 25 % al 70 % de los de ERA5 en la mayoría de ciudades.

Un veredicto `review` significa que los dos modelos discrepan. No dice cuál acierta; eso requiere registros de estaciones físicas, que es el siguiente paso del proyecto. Al inicio usé la correlación diaria en el veredicto y la cambié por el error medio, porque la correlación castiga a las ciudades tropicales, que casi no tienen variación estacional.

## Inicio rápido

```
python -m venv .venv
.venv\Scripts\activate
pip install -e ".[dev]"

python -m climaperu ingest --start 2023-01-01 --end 2025-11-30
python -m climaperu serve
```

Exportar CSV para Power BI o Excel (UTF-8 con BOM, para que las tildes se abran bien):

```
python -m climaperu export --out data/export
```

Esto escribe `daily.csv`, `monthly.csv` y `comparison.csv`.

Con Docker:

```
docker compose up -d api
docker compose --profile ingest run --rm ingest
```

La base vive en el volumen `climaperu-data`. Para actualizarla en un horario, ejecuta el segundo comando desde cron o el Programador de tareas de Windows. La imagen de Docker corre el asistente en modo demo.

Abre http://127.0.0.1:8000/ para el tablero y http://127.0.0.1:8000/docs para la documentación de la API.

## API

| Endpoint | Descripción |
|---|---|
| `GET /stations` | Ciudades disponibles |
| `GET /stations/{id}/daily?start=&end=&only_ok=` | Valores diarios (máximo 3660 días) |
| `GET /stations/{id}/monthly` | Medias mensuales, extremos y lluvia |
| `GET /quality` | Cantidad de días por marca de calidad |
| `GET /comparison` | Acuerdo entre NASA POWER y Open-Meteo por ciudad |
| `GET /summary` | Por ciudad: media, extremos, lluvia por año y cantidad de días |
| `GET /export/{daily,monthly,comparison}.csv?station=` | Descargas en CSV |
| `GET /ask/status` | Modo del asistente (`demo` o `live`) y preguntas de ejemplo |
| `POST /ask` | `{"question": "..."}` → respuesta, SQL, columnas, filas, estado |
| `GET /health` | Estado del servicio |

## Controles de calidad del repositorio

```
ruff check .          # estilo y patrones de error
pytest --cov          # pruebas unitarias y de la API
bandit -r src         # análisis de seguridad
pip-audit             # dependencias con vulnerabilidades conocidas
```

Los mismos controles corren en GitHub Actions en cada push.

## Estructura del proyecto

```
src/climaperu/   config, extract, quality, load, compare, export, ask_service, pipeline, api, cli, schema.sql
src/climaperu/static/   index.html, app.css, app.js (la web)
tests/           reglas de calidad, carga idempotente, reintentos, comparación de fuentes, API, exportación CSV, modos del asistente
```

## Pendiente

- Validar ambas fuentes contra registros de estaciones físicas.

## Licencia

MIT. Los datos pertenecen a NASA POWER y Open-Meteo (CC BY 4.0, uso no comercial según sus términos); revisa sus páginas para la atribución.

---

## English

Open climate data pipeline for Peru. It downloads daily weather data for ten Peruvian cities from NASA POWER, validates it, stores it in SQL, and serves it through a REST API and a small dashboard.

It exists because climate data for Peru is hard to get in a clean, queryable form: the national weather service publishes through a manual download portal with a verification code and no public API. This project shows the full path from raw source to a documented API, using only open data.

### What it does

1. **Extract** - calls the NASA POWER daily API and the Open-Meteo archive for each city (retries with backoff, raw JSON saved for traceability).
2. **Quality control** - replaces fill values with nulls and flags every day as `ok`, `missing`, `out_of_range` or `inconsistent` (for example, minimum temperature above the mean).
3. **Load** - idempotent upserts into SQLite, plus an `ingestion_run` audit table. Re-running the same period never duplicates rows.
4. **Serve** - FastAPI read-only API with validated inputs and parameterised SQL.
5. **Web app** at `/` - overview map, dashboard per city, source comparison, a plain-language assistant, how the assistant is measured, and a one-page case study (`#/case`). English and Spanish, light and dark, phone to desktop. Plain HTML, CSS and JavaScript with no build step and no chart library.

### The assistant (`POST /ask`)

The Ask screen runs in one of two modes, and always says which:

- **Demo mode** (default, no API key): only six example questions are answered. Each one runs a fixed, read-only query on the real database at request time, so the numbers are always current. Any other question gets a clear "demo only" reply.
- **Live mode**: install the [ClimaPreguntas](../ClimaPreguntas) package in the same environment (`pip install -e ../ClimaPreguntas`) and set `ANTHROPIC_API_KEY`. Claude writes the SQL, a two-layer validator checks it, and the answer comes back with the query and the rows. Live mode is limited to 10 questions per minute per client and 300 characters per question. Set `CLIMAPERU_ASK_MODE=demo` to force demo mode on a public deployment.

### Data source and limits

Source: [NASA POWER](https://power.larc.nasa.gov/) (MERRA-2). This is a **reanalysis model on a grid of about 50 km**, not a physical weather station. It is good for trends, seasonality and comparing regions. It is not a replacement for station records when you need local extremes, especially in mountain valleys. Because the model has no gaps, real quality flags will mostly be `ok`; the checks are there for sources that do have gaps and errors.

### Cross-checking two sources

Each city is also downloaded from [Open-Meteo](https://open-meteo.com/) (ERA5 reanalysis, CC BY 4.0, free for non-commercial use) for the same days, and `GET /comparison` reports bias, mean absolute error, rain ratio and the height of each grid cell.

What the data showed for 2023-01-01 to 2025-11-30 (10 cities, 1065 days each):

- Five cities agree on temperature (bias within 1.5 °C and mean error within 2 °C). Five get a `review` verdict.
- Part of the gap follows the grid height. Arequipa (NASA cell 1004 m higher) is 4.1 °C cooler in NASA POWER.
- Height does not explain everything: Pucallpa differs by +2.9 °C with only a 21 m height gap.
- Rainfall is the weakest variable. NASA POWER totals are 25 % to 70 % of ERA5 in most cities.

A `review` verdict means the two models disagree. It does not say which is right; that needs physical station records, which is the next step for the project. I first used the daily correlation in the verdict and replaced it with the mean error, because correlation punishes tropical cities that have almost no seasonal swing.

### Quick start

```
python -m venv .venv
.venv\Scripts\activate
pip install -e ".[dev]"

python -m climaperu ingest --start 2023-01-01 --end 2025-11-30
python -m climaperu serve
```

Export CSV files for Power BI or Excel (UTF-8 with BOM, so accents open correctly):

```
python -m climaperu export --out data/export
```

This writes `daily.csv`, `monthly.csv` and `comparison.csv`.

With Docker:

```
docker compose up -d api
docker compose --profile ingest run --rm ingest
```

The database lives in the `climaperu-data` volume. To refresh it on a schedule, run the second command from cron or Windows Task Scheduler. The Docker image runs the assistant in demo mode.

Open http://127.0.0.1:8000/ for the dashboard and http://127.0.0.1:8000/docs for the API documentation.

### API

| Endpoint | Description |
|---|---|
| `GET /stations` | Cities available |
| `GET /stations/{id}/daily?start=&end=&only_ok=` | Daily values (max 3660 days) |
| `GET /stations/{id}/monthly` | Monthly means, extremes and rainfall |
| `GET /quality` | Count of days per quality flag |
| `GET /comparison` | Agreement between NASA POWER and Open-Meteo per city |
| `GET /summary` | Per-city mean, extremes, rain per year and day count |
| `GET /export/{daily,monthly,comparison}.csv?station=` | CSV downloads |
| `GET /ask/status` | Assistant mode (`demo` or `live`) and example questions |
| `POST /ask` | `{"question": "..."}` → answer, SQL, columns, rows, status |
| `GET /health` | Service status |

### Quality checks in this repository

```
ruff check .          # style and bug patterns
pytest --cov          # unit and API tests
bandit -r src         # security linter
pip-audit             # known vulnerable dependencies
```

The same checks run in GitHub Actions on every push.

### Project layout

```
src/climaperu/   config, extract, quality, load, compare, export, ask_service, pipeline, api, cli, schema.sql
src/climaperu/static/   index.html, app.css, app.js (the web app)
tests/           quality rules, idempotent loading, retries, source comparison, API, CSV export, assistant modes
```

### Roadmap

- Validate both sources against physical station records.

### License

MIT. Data belongs to NASA POWER and Open-Meteo (CC BY 4.0, non-commercial use under their terms); see their pages for attribution.
