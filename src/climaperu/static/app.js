"use strict";

const LINKS = { githubApi: "https://github.com/AndresBaldeonMora/ClimaPeru", githubApp: "https://github.com/AndresBaldeonMora/ClimaPreguntas", linkedin: "https://www.linkedin.com/in/andresbaldeonmora/", cv: "" };

const T = {
  en: {
    skip: "Skip to content", menu: "Menu", theme: "Switch light / dark theme",
    nav_overview: "Overview", nav_dashboard: "Dashboard", nav_ask: "Ask", nav_sources: "Sources", nav_eval: "Evaluation", nav_about: "About",
    modelNote: "Values are model output on a ~25–50 km grid, not weather-station readings.",
    hero_eyebrow: "Open climate data · Peru", hero_h1: "Open climate data for Peru: clean, compared, and queryable in plain language.",
    hero_sub: "Every number is verifiable. Two independent public models, quality-checked, stored in SQL and served by a REST API.",
    stat1: "cities", stat2: "daily records per source", stat3: "independent sources",
    map_title: "Ten cities", map_hint: "Hover or focus a point for a summary. Select it to open that city in the dashboard.", map_alt: "Simplified outline of Peru with ten city markers",
    dates: "2023-01-01 to 2025-11-30", temp_mean: "Mean temperature", rain_year: "Rain per year", open_city: "Open in Dashboard", map_note: "Simplified outline, not to scale. NASA POWER values per city.",
    go: "Open", card1_t: "Explore the data", card1_d: "Monthly temperature, rainfall and data quality for each city.",
    card2_t: "Ask in plain language", card2_d: "Ask in English or Spanish. The assistant writes read-only SQL and shows it to you.",
    card3_t: "Do the sources agree?", card3_d: "NASA POWER against Open-Meteo, city by city, with disagreements flagged.",
    how_t: "How it works",
    dash_city: "City", kpi_temp: "Mean temperature", kpi_rain: "Rain per year", kpi_max: "Highest daily max", kpi_min: "Lowest daily min",
    chart_temp: "Monthly mean temperature", chart_temp_sub: "°C, 2023-01 to 2025-11", leg_mean: "Monthly mean", leg_band: "Min–max range",
    chart_rain: "Monthly rainfall", chart_rain_sub: "mm per month", leg_rain: "Rainfall (mm)",
    quality: "Data quality", quality_sub: "Days per quality flag, 2023-01-01 to 2025-11-30",
    ok: "ok", missing: "missing", oor: "out_of_range", inc: "inconsistent",
    dl: "Download CSV", dl_daily: "Daily", dl_monthly: "Monthly", dl_comp: "Comparison", dl_note: "Daily and monthly files are for the selected city; the comparison covers all ten.",
    err_t: "This block could not load", err_d: "The API did not respond. Check that the service is running, then try again.", retry: "Retry", loading: "Loading…",
    ask_title: "Ask the data", ask_sub: "Ask in English or Spanish. The assistant writes a read-only SQL query, runs it, and shows you the answer, the query and the rows.",
    ask_label: "Your question", ask_ph: "e.g. What was the rainiest month in Cusco?", ask_hint: "English or Spanish · Enter to send, Shift+Enter for a new line", ask_btn: "Ask", try: "Try an example",
    safe_badge: "Read-only · validated by SQLite · 5 s limit", tip1_h: "Validator", tip1: "Only a single SELECT statement is accepted. Anything that writes or alters data is rejected before it runs.", tip2_h: "SQLite", tip2: "The database is opened read-only and every query is stopped after 5 seconds.",
    answer_l: "Answer", show_sql: "Show the SQL", hide_sql: "Hide the SQL", copy: "Copy", copied: "Copied", results: "Results", row: "row", rows: "rows", history: "This session", history_empty: "Your questions will appear here.",
    truncated: "Only the first 200 rows are shown.",
    loading_1: "Writing the query…", loading_2: "Running it, read-only…",
    declined_t: "Question declined", declined_n: "No SQL was run.", declined_s: "Try a question about past data: a rainiest month, the coldest city, a record temperature.",
    blocked_t: "Query blocked by the validator", blocked_d: "The generated SQL was rejected, so nothing was run. Try rephrasing the question.", attempt: "Attempt", rejected: "rejected", nothing_ran: "Nothing was executed",
    err2_t: "The assistant is unavailable", err2_d: "The API returned an error. You can retry, or use the demo examples.", use_demo: "Use demo examples",
    demo_t: "Demo mode", demo_d: "No API key is configured on this server, so only the six example questions can be answered. Each one runs a fixed, read-only query on the real database when you ask it.",
    demo_only_t: "Only the examples work in demo mode", demo_only_d: "The assistant cannot write new SQL without an API key. Pick one of the example questions above.",
    live_badge: "mode: live", demo_badge: "mode: demo",
    empty_t: "The query ran, but returned no rows", empty_d: "Nothing in the database matches. The data covers 2023-01-01 to 2025-11-30.",
    src_title: "Do NASA POWER and Open-Meteo agree?", src_sub: "Days compared per city: same dates in both sources. Temperature bias is NASA POWER minus Open-Meteo.",
    review_note_b: "Review = the sources disagree.", review_note: "It does not say which one is right.",
    th_city: "City", th_bias: "Bias (°C)", th_mae: "Mean error (°C)", th_rain: "Rain ratio", th_elev: "Grid height gap (m)", th_verdict: "Verdict", v_ok: "Consistent", v_rev: "Review", v_none: "No data",
    table_note: "Rain ratio = NASA POWER total ÷ Open-Meteo total. 1.00 means equal totals.", days_cmp: "days compared per city",
    scatter_t: "Does grid height explain the gap?", scatter_sub: "One point per city. Height explains part of the temperature gap, not all of it.", scatter_alt: "Scatter plot of grid height gap in metres against temperature bias in degrees Celsius, one point per city.", sx: "grid height gap (m)", sy: "temperature bias (°C)",
    f1: "Five of ten cities agree on temperature; five need review.", f2: "Grid height explains part of the gap: Arequipa’s NASA cell is 1,004 m higher and 4.1 °C cooler. It does not explain everything: Pucallpa differs by +2.9 °C with only a 21 m gap.", f3: "Rainfall is the weakest variable: NASA POWER totals are 25–70 % of ERA5 in most cities.",
    eval_t: "How the assistant is measured", eval_intro: "A fixed set of 30 questions tests the assistant. A question passes when the result of its query matches the reference result, not when the SQL text matches.",
    ev_q: "questions", ev_ref: "with a reference query", ev_dec: "that must be declined", ev_rule: "Pass rule: same result rows as the reference query. Different SQL that returns the same rows still passes.",
    pending: "Pending live run", pending_h: "No accuracy has been measured yet", pending_d: "The 30 questions have not been run against the live model, so there is no accuracy figure. Nothing on this page is estimated.",
    missing_h: "What is missing", m1: "An API key", m1d: "An Anthropic API key configured on the server.", m2: "One live run", m2d: "A single pass of the 30 questions against the live model.", preview_btn: "Preview the results layout",
    prev_banner_b: "Layout preview.", prev_banner: "The xx placeholders are not results. They show where numbers will appear after the live run.",
    acc: "Overall accuracy", acc_d: "Questions passed out of 30", by_lang: "By language", by_type: "By type", t_answer: "Answer", t_decline: "Decline", model: "Model", tokens: "Tokens", cost: "Cost", qlist: "Questions", expected: "Reference result", got: "Assistant result", back_pending: "Back to pending state",
    about_t: "How it’s built", about_sub: "A small, honest data pipeline: extract, check, store, serve, and let people query it safely.", arch: "Architecture",
    a_extract: "Extraction", a_extract_d: "with retries", a_qc: "Quality control", a_sql_d: "single file database", a_dash: "Dashboard", a_ai: "AI assistant", a_val: "SQL validator", a_val_d: "one SELECT only", a_claude_d: "writes the SQL",
    quality_code: "Code quality", stack: "Stack", role: "Junior Developer (Data & Automation)", loc: "Peru · open to remote work",
    foot1: "Data: NASA POWER (MERRA-2) and Open-Meteo (ERA5, CC BY 4.0), daily, 2023-01-01 to 2025-11-30. Model values on a ~25–50 km grid, not weather-station readings.", foot2: "ClimaPeru · portfolio project by Miguel Andrés Baldeón Mora",
    cs_eyebrow: "Case study", cs_live: "Open the live app", cs_problem: "Problem", cs_problem_d: "Climate data for Peru is hard to compare: public models disagree, quality is rarely checked, and answering a simple question usually means writing code. I wanted open data that is clean, compared across sources, and easy to question.",
    cs_solution: "Solution", cs_solution_d: "ClimaPeru downloads two public models, checks quality, stores the result in SQL and serves it by API. A dashboard, a source comparison and an AI assistant sit on top.",
    cs_findings: "Findings", cs_links: "Links", honest_b: "Honest limits.", honest: "The values are model output on a ~25–50 km grid, not station readings. “Review” means the sources disagree, not which one is right. The assistant’s accuracy has not been measured with the live model yet."
  },
  es: {
    skip: "Saltar al contenido", menu: "Menú", theme: "Cambiar tema claro / oscuro",
    nav_overview: "Inicio", nav_dashboard: "Panel", nav_ask: "Preguntar", nav_sources: "Fuentes", nav_eval: "Evaluación", nav_about: "Acerca de",
    modelNote: "Los valores son salida de modelos sobre una grilla de ~25–50 km, no lecturas de estaciones.",
    hero_eyebrow: "Datos climáticos abiertos · Perú", hero_h1: "Datos climáticos abiertos del Perú: limpios, comparados y consultables en lenguaje natural.",
    hero_sub: "Cada número es verificable. Dos modelos públicos independientes, con control de calidad, guardados en SQL y servidos por una API REST.",
    stat1: "ciudades", stat2: "registros diarios por fuente", stat3: "fuentes independientes",
    map_title: "Diez ciudades", map_hint: "Pasa o enfoca un punto para ver el resumen. Selecciónalo para abrir la ciudad en el panel.", map_alt: "Contorno simplificado del Perú con diez ciudades",
    dates: "2023-01-01 a 2025-11-30", temp_mean: "Temperatura media", rain_year: "Lluvia por año", open_city: "Abrir en el panel", map_note: "Contorno simplificado, sin escala. Valores de NASA POWER por ciudad.",
    go: "Abrir", card1_t: "Explora los datos", card1_d: "Temperatura mensual, lluvia y calidad de datos de cada ciudad.",
    card2_t: "Pregunta en lenguaje natural", card2_d: "Pregunta en español o inglés. El asistente escribe SQL de solo lectura y te lo muestra.",
    card3_t: "¿Coinciden las fuentes?", card3_d: "NASA POWER frente a Open-Meteo, ciudad por ciudad, con las diferencias marcadas.",
    how_t: "Cómo funciona",
    dash_city: "Ciudad", kpi_temp: "Temperatura media", kpi_rain: "Lluvia por año", kpi_max: "Máxima diaria más alta", kpi_min: "Mínima diaria más baja",
    chart_temp: "Temperatura media mensual", chart_temp_sub: "°C, 2023-01 a 2025-11", leg_mean: "Media mensual", leg_band: "Rango mín–máx",
    chart_rain: "Lluvia mensual", chart_rain_sub: "mm por mes", leg_rain: "Lluvia (mm)",
    quality: "Calidad de datos", quality_sub: "Días por estado, 2023-01-01 a 2025-11-30",
    ok: "ok", missing: "missing", oor: "out_of_range", inc: "inconsistent",
    dl: "Descargar CSV", dl_daily: "Diario", dl_monthly: "Mensual", dl_comp: "Comparación", dl_note: "Los archivos diario y mensual son de la ciudad elegida; la comparación incluye las diez.",
    err_t: "No se pudo cargar este bloque", err_d: "La API no respondió. Verifica que el servicio esté activo e inténtalo de nuevo.", retry: "Reintentar", loading: "Cargando…",
    ask_title: "Pregúntale a los datos", ask_sub: "Pregunta en español o inglés. El asistente escribe una consulta SQL de solo lectura, la ejecuta y te muestra la respuesta, la consulta y las filas.",
    ask_label: "Tu pregunta", ask_ph: "ej. ¿Cuál fue el mes más lluvioso en Cusco?", ask_hint: "Español o inglés · Enter para enviar, Shift+Enter para nueva línea", ask_btn: "Preguntar", try: "Prueba un ejemplo",
    safe_badge: "Solo lectura · validada por SQLite · límite 5 s", tip1_h: "Validador", tip1: "Solo se acepta una única sentencia SELECT. Todo lo que escribe o modifica datos se rechaza antes de ejecutarse.", tip2_h: "SQLite", tip2: "La base se abre en solo lectura y cada consulta se detiene a los 5 segundos.",
    answer_l: "Respuesta", show_sql: "Ver el SQL", hide_sql: "Ocultar el SQL", copy: "Copiar", copied: "Copiado", results: "Resultados", row: "fila", rows: "filas", history: "Esta sesión", history_empty: "Tus preguntas aparecerán aquí.",
    truncated: "Solo se muestran las primeras 200 filas.",
    loading_1: "Escribiendo la consulta…", loading_2: "Ejecutándola, en solo lectura…",
    declined_t: "Pregunta rechazada", declined_n: "No se ejecutó ningún SQL.", declined_s: "Prueba con datos pasados: el mes más lluvioso, la ciudad más fría, una temperatura récord.",
    blocked_t: "Consulta bloqueada por el validador", blocked_d: "El SQL generado fue rechazado, así que no se ejecutó nada. Prueba reformular la pregunta.", attempt: "Intento", rejected: "rechazado", nothing_ran: "No se ejecutó nada",
    err2_t: "El asistente no está disponible", err2_d: "La API devolvió un error. Puedes reintentar o usar los ejemplos de demostración.", use_demo: "Usar ejemplos de demo",
    demo_t: "Modo demo", demo_d: "Este servidor no tiene clave de API, así que solo se pueden responder las seis preguntas de ejemplo. Cada una ejecuta una consulta fija, de solo lectura, sobre la base real cuando la preguntas.",
    demo_only_t: "En modo demo solo funcionan los ejemplos", demo_only_d: "Sin clave de API el asistente no puede escribir SQL nuevo. Elige una de las preguntas de ejemplo de arriba.",
    live_badge: "modo: real", demo_badge: "modo: demo",
    empty_t: "La consulta se ejecutó, pero no devolvió filas", empty_d: "Nada en la base coincide. Los datos cubren del 2023-01-01 al 2025-11-30.",
    src_title: "¿Coinciden NASA POWER y Open-Meteo?", src_sub: "Días comparados por ciudad: las mismas fechas en ambas fuentes. El sesgo de temperatura es NASA POWER menos Open-Meteo.",
    review_note_b: "Review = las fuentes discrepan.", review_note: "No dice cuál de las dos acierta.",
    th_city: "Ciudad", th_bias: "Sesgo (°C)", th_mae: "Error medio (°C)", th_rain: "Razón de lluvia", th_elev: "Dif. de altura de celda (m)", th_verdict: "Veredicto", v_ok: "Consistent", v_rev: "Review", v_none: "Sin datos",
    table_note: "Razón de lluvia = total NASA POWER ÷ total Open-Meteo. 1.00 significa totales iguales.", days_cmp: "días comparados por ciudad",
    scatter_t: "¿La altura de la celda explica la diferencia?", scatter_sub: "Un punto por ciudad. La altura explica parte de la diferencia de temperatura, no toda.", scatter_alt: "Gráfico de dispersión de la diferencia de altura de la celda en metros contra el sesgo de temperatura en grados Celsius, un punto por ciudad.", sx: "diferencia de altura (m)", sy: "sesgo de temperatura (°C)",
    f1: "Cinco de diez ciudades coinciden en temperatura; cinco requieren revisión.", f2: "La altura de la celda explica parte de la diferencia: la celda de NASA en Arequipa está 1,004 m más alta y 4.1 °C más fría. No lo explica todo: Pucallpa difiere +2.9 °C con solo 21 m de diferencia.", f3: "La lluvia es la variable más débil: los totales de NASA POWER son 25–70 % de ERA5 en la mayoría de ciudades.",
    eval_t: "Cómo se mide el asistente", eval_intro: "Un conjunto fijo de 30 preguntas prueba al asistente. Una pregunta pasa cuando el resultado de su consulta coincide con el de referencia, no cuando coincide el texto SQL.",
    ev_q: "preguntas", ev_ref: "con consulta de referencia", ev_dec: "que deben rechazarse", ev_rule: "Regla: mismas filas que la consulta de referencia. Un SQL distinto que devuelve las mismas filas también pasa.",
    pending: "Pending live run", pending_h: "Aún no se midió la precisión", pending_d: "Las 30 preguntas todavía no se ejecutaron con el modelo real, así que no hay cifra de precisión. Nada en esta página es una estimación.",
    missing_h: "Qué falta", m1: "Una clave de API", m1d: "Una clave de API de Anthropic configurada en el servidor.", m2: "Una ejecución real", m2d: "Una pasada de las 30 preguntas con el modelo real.", preview_btn: "Ver el diseño de resultados",
    prev_banner_b: "Vista de diseño.", prev_banner: "Los xx son marcadores, no resultados. Muestran dónde irán los números tras la ejecución real.",
    acc: "Precisión total", acc_d: "Preguntas aprobadas de 30", by_lang: "Por idioma", by_type: "Por tipo", t_answer: "Respuesta", t_decline: "Rechazo", model: "Modelo", tokens: "Tokens", cost: "Costo", qlist: "Preguntas", expected: "Resultado de referencia", got: "Resultado del asistente", back_pending: "Volver al estado pendiente",
    about_t: "Cómo está construido", about_sub: "Una canalización de datos pequeña y honesta: extraer, verificar, guardar, servir y dejar que se consulte con seguridad.", arch: "Arquitectura",
    a_extract: "Extracción", a_extract_d: "con reintentos", a_qc: "Control de calidad", a_sql_d: "base en un archivo", a_dash: "Panel", a_ai: "Asistente de IA", a_val: "Validador de SQL", a_val_d: "solo un SELECT", a_claude_d: "escribe el SQL",
    quality_code: "Calidad del código", stack: "Stack", role: "Desarrollador Junior (Datos y Automatización)", loc: "Perú · disponible para trabajo remoto",
    foot1: "Datos: NASA POWER (MERRA-2) y Open-Meteo (ERA5, CC BY 4.0), diarios, 2023-01-01 a 2025-11-30. Valores de modelo sobre grilla de ~25–50 km, no lecturas de estaciones.", foot2: "ClimaPeru · proyecto de portafolio de Miguel Andrés Baldeón Mora",
    cs_eyebrow: "Caso de estudio", cs_live: "Abrir la app", cs_problem: "Problema", cs_problem_d: "Los datos climáticos del Perú son difíciles de comparar: los modelos públicos discrepan, la calidad rara vez se revisa y responder una pregunta simple suele requerir código. Quería datos abiertos limpios, comparados entre fuentes y fáciles de consultar.",
    cs_solution: "Solución", cs_solution_d: "ClimaPeru descarga dos modelos públicos, revisa la calidad, guarda el resultado en SQL y lo sirve por API. Encima hay un panel, una comparación de fuentes y un asistente de IA.",
    cs_findings: "Hallazgos", cs_links: "Enlaces", honest_b: "Límites honestos.", honest: "Los valores son salida de modelos sobre una grilla de ~25–50 km, no lecturas de estaciones. “Review” significa que las fuentes discrepan, no cuál acierta. La precisión del asistente aún no se midió con el modelo real."
  }
};

const HOW = {
  en: [["01", "Extract", "NASA POWER + Open-Meteo"], ["02", "Quality control", "Flags missing, out-of-range and inconsistent days"], ["03", "SQL", "SQLite database"], ["04", "REST API", "FastAPI endpoints"], ["05", "Dashboard / AI assistant", "Charts and questions in plain language"]],
  es: [["01", "Extracción", "NASA POWER + Open-Meteo"], ["02", "Control de calidad", "Marca días faltantes, fuera de rango e inconsistentes"], ["03", "SQL", "Base SQLite"], ["04", "API REST", "Endpoints FastAPI"], ["05", "Panel / Asistente de IA", "Gráficos y preguntas en lenguaje natural"]]
};

const MN = { en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], es: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"] };
const SCREENS = ["overview", "dashboard", "ask", "sources", "eval", "about", "case"];
const NAV = ["overview", "dashboard", "ask", "sources", "eval", "about"];
const MAP_SIDE = { lima: "l", arequipa: "l" };
const SCATTER_SIDE = { cajamarca: "u", iquitos: "dn", cusco: "l", tacna: "l", pucallpa: "r" };
const PERU = [[-80.3, -3.4], [-79.5, -4.4], [-78.9, -4.7], [-78.4, -3.6], [-77.9, -2.9], [-76.7, -2.6], [-75.6, -1.5], [-75.2, -0.1], [-74.2, -1.0], [-73.2, -2.5], [-72.2, -2.4], [-71.0, -3.7], [-70.0, -4.2], [-70.7, -6.5], [-72.6, -7.6], [-73.2, -9.4], [-72.2, -10.0], [-70.6, -11.0], [-69.6, -10.95], [-68.7, -12.5], [-69.6, -13.0], [-68.9, -14.5], [-69.2, -15.3], [-69.0, -16.4], [-69.6, -17.3], [-70.4, -18.3], [-71.5, -17.3], [-72.5, -16.5], [-74.5, -15.2], [-76.2, -13.7], [-76.9, -12.3], [-77.7, -10.6], [-78.6, -8.6], [-79.6, -7.0], [-81.1, -6.0], [-81.3, -4.6]];
const MX = (lon) => (lon + 82) * 28;
const MY = (lat) => (0.3 - lat) * 28;

const ICON = {
  arrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  info: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.01"/></svg>',
  warnTri: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 2 20h20L12 3zM12 10v4M12 17v.01"/></svg>',
  ban: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>',
  shieldX: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9.5 9.5l5 5M14.5 9.5l-5 5"/></svg>',
  shieldOk: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color:var(--ok)"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/></svg>',
  lock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  code: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg>',
  copy: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>',
  down: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>',
  check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--ok)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
  checkSmall: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
  triSmall: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3l10 17H2z"/></svg>',
  clock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  key: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/></svg>',
  play: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>',
  moon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  sun: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
};

const state = {
  lang: "es", screen: "overview", city: "cusco", hov: null, menu: false,
  summary: undefined, monthly: {}, quality: undefined, comparison: undefined,
  askMode: undefined, examples: [], ask: null, askText: "", sqlOpen: true, copied: false,
  history: [], evalMode: "pending"
};

function store(key, value) { try { localStorage.setItem(key, value); } catch (e) { return; } }
function recall(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
function sessionSave() { try { sessionStorage.setItem("climaperu-history", JSON.stringify(state.history)); } catch (e) { return; } }
function sessionLoad() { try { return JSON.parse(sessionStorage.getItem("climaperu-history") || "[]"); } catch (e) { return []; } }

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const f1 = (n) => (n === null || n === undefined ? "—" : (Math.round(n * 10) / 10).toFixed(1));
const f2 = (n) => (n === null || n === undefined ? "—" : Number(n).toFixed(2));
const fInt = (n) => (n === null || n === undefined ? "—" : Math.round(n).toLocaleString("en-US"));
const signed = (n) => (n === null || n === undefined ? "—" : (n > 0 ? "+" : "") + Number(n).toFixed(2));
const t = () => T[state.lang];
const $ = (selector) => document.querySelector(selector);
const isNum = (v) => typeof v === "number";

async function api(path, options) {
  const res = await fetch(path, options);
  let body = null;
  try { body = await res.json(); } catch (e) { body = null; }
  if (!res.ok) {
    const error = new Error((body && body.detail) || res.statusText || "Request failed");
    error.status = res.status;
    throw error;
  }
  return body;
}

async function load(key, path, assign) {
  try { assign(await api(path)); } catch (e) { assign({ error: e.message || "error" }); }
  if (key === state.screen || (key === "summary" && ["overview", "dashboard", "sources"].includes(state.screen))) render();
}
const loadSummary = () => load("summary", "/summary", (v) => { state.summary = v; });
const loadMonthly = (id) => load("dashboard", `/stations/${encodeURIComponent(id)}/monthly`, (v) => { state.monthly[id] = v; });
const loadQuality = () => load("dashboard", "/quality", (v) => { state.quality = v; });
const loadComparison = () => load("sources", "/comparison", (v) => { state.comparison = v; });
const loadAskStatus = () => load("ask", "/ask/status", (v) => {
  if (v && !v.error) { state.askMode = v.mode; state.examples = v.examples; } else { state.askMode = "error"; }
});

const ready = (v) => v !== undefined && !(v && v.error);
const failed = (v) => Boolean(v && v.error);
const cityInfo = (id) => (ready(state.summary) ? state.summary.find((c) => c.id === id) : null);

function parseHash() {
  const parts = location.hash.replace(/^#\/?/, "").split("/");
  const screen = SCREENS.includes(parts[0]) ? parts[0] : "overview";
  state.screen = screen;
  if (screen === "dashboard" && parts[1]) state.city = parts[1];
}

function skeletonBlock(height) { return `<div class="skel" style="height:${height}px"></div>`; }
function errorBlock(retryAct) {
  return `<div class="callout bad" role="alert"><span style="color:var(--bad)">${ICON.warnTri}</span><div><h3>${esc(t().err_t)}</h3><p>${esc(t().err_d)}</p><button class="btn" style="margin-top:12px" data-act="${retryAct}">${esc(t().retry)}</button></div></div>`;
}

function renderChrome() {
  const L = t();
  document.documentElement.lang = state.lang;
  $("#skip").textContent = L.skip;
  $("#menulabel").textContent = L.menu;
  $("#menubtn").setAttribute("aria-expanded", String(state.menu));
  const nav = $("#nav");
  nav.classList.toggle("open", state.menu);
  nav.innerHTML = NAV.map((id) => {
    const on = state.screen === id;
    const href = id === "dashboard" ? `#/dashboard/${state.city}` : `#/${id}`;
    return `<a class="navbtn ${on ? "on" : ""}" href="${href}" ${on ? 'aria-current="page"' : ""}>${esc(L["nav_" + id])}</a>`;
  }).join("");
  for (const lang of ["en", "es"]) {
    const button = $("#lang-" + lang);
    button.classList.toggle("on", state.lang === lang);
    button.setAttribute("aria-pressed", String(state.lang === lang));
  }
  const dark = document.documentElement.getAttribute("data-theme") === "dark";
  $("#themebtn").innerHTML = dark ? ICON.sun : ICON.moon;
  $("#themebtn").setAttribute("aria-label", L.theme);
  $("#modelnote").textContent = L.modelNote;
  $("#foot1").textContent = L.foot1;
  $("#foot2").textContent = L.foot2;
  document.title = state.screen === "overview" ? "ClimaPeru" : `${L["nav_" + state.screen] || L.cs_eyebrow} · ClimaPeru`;
}

function statsBlock() {
  const L = t();
  const cities = ready(state.summary) ? state.summary.length : "—";
  const records = ready(state.summary) ? fInt(state.summary.reduce((sum, c) => sum + c.days, 0)) : "—";
  return `<div class="stats"><div class="stat"><b>${cities}</b><span>${esc(L.stat1)}</span></div><div class="stat"><b>${records}</b><span>${esc(L.stat2)}</span></div><div class="stat"><b>2</b><span>${esc(L.stat3)}</span></div></div>`;
}

function howBlock() {
  return `<div class="flow">${HOW[state.lang].map((h) => `<div class="step"><span class="n">${h[0]}</span><b>${esc(h[1])}</b><small>${esc(h[2])}</small></div>`).join("")}</div>`;
}

function cardsBlock(asLinks) {
  const L = t();
  const items = [["#/dashboard/" + state.city, "01", L.card1_t, L.card1_d], ["#/ask", "02", L.card2_t, L.card2_d], ["#/sources", "03", L.card3_t, L.card3_d]];
  if (!asLinks) return `<div class="grid g3">${items.map((i) => `<div class="card"><b>${esc(i[2])}</b><p class="small muted">${esc(i[3])}</p></div>`).join("")}</div>`;
  return `<div class="grid g3">${items.map((i) => `<a class="accard" href="${i[0]}"><span class="eyebrow">${i[1]}</span><h3 class="h3">${esc(i[2])}</h3><p class="muted">${esc(i[3])}</p><span class="arrow">${esc(L.go)} →</span></a>`).join("")}</div>`;
}

function mapInfoHtml() {
  const L = t();
  const c = cityInfo(state.hov || state.city);
  if (!c) return "";
  return `<div class="infocard" aria-live="polite"><div><h3 class="h3">${esc(c.name)}</h3><span class="muted small">${esc(c.region)} · ${esc(L.dates)}</span></div><div class="kv"><div><span class="small muted">${esc(L.temp_mean)}</span><b class="t-temp">${f1(c.avg_t2m)} °C</b></div><div><span class="small muted">${esc(L.rain_year)}</span><b class="t-rain">${fInt(c.rain_mm_per_year)} mm</b></div></div><a class="btn pri" style="align-self:flex-start" href="#/dashboard/${esc(c.id)}">${esc(L.open_city)} ${ICON.arrow}</a></div><p class="small muted">${esc(L.map_note)}</p>`;
}

function screenOverview() {
  const L = t();
  let map;
  if (failed(state.summary)) map = errorBlock("retry-summary");
  else if (!ready(state.summary)) map = skeletonBlock(420);
  else {
    const path = PERU.map((p, i) => (i ? "L" : "M") + MX(p[0]).toFixed(1) + " " + MY(p[1]).toFixed(1)).join(" ") + " Z";
    const active = state.hov || state.city;
    const points = state.summary.map((c) => `<button class="pt ${active === c.id ? "on" : ""}" style="left:${(MX(c.longitude) / 400 * 100).toFixed(2)}%;top:${(MY(c.latitude) / 530 * 100).toFixed(2)}%" aria-label="${esc(`${c.name}, ${f1(c.avg_t2m)} °C, ${fInt(c.rain_mm_per_year)} mm`)}" data-act="city-open" data-arg="${esc(c.id)}" data-hover="${esc(c.id)}"><i></i><em class="${MAP_SIDE[c.id] || "r"}">${esc(c.name)}</em></button>`).join("");
    map = `<div class="mapwrap"><div class="mapbox"><svg class="mapsvg" viewBox="0 0 400 530" role="img" aria-label="${esc(L.map_alt)}"><path class="peru" d="${path}"/></svg>${points}</div><div class="mapinfo" id="mapinfo">${mapInfoHtml()}</div></div>`;
  }
  return `<section class="section"><div class="wrap"><div class="hero"><div class="hero-l"><span class="eyebrow">${esc(L.hero_eyebrow)}</span><h1 class="h1">${esc(L.hero_h1)}</h1><p class="lead">${esc(L.hero_sub)}</p>${statsBlock()}</div></div></div></section>
<section class="section" style="padding-top:8px"><div class="wrap"><h2 class="h2" style="margin-bottom:6px">${esc(L.map_title)}</h2><p class="muted" style="margin-bottom:20px">${esc(L.map_hint)}</p>${map}</div></section>
<section class="section" style="padding-top:8px"><div class="wrap">${cardsBlock(true)}</div></section>
<section class="section" style="padding-top:8px"><div class="wrap"><h2 class="h2" style="margin-bottom:16px">${esc(L.how_t)}</h2>${howBlock()}</div></section>`;
}

function pathFrom(values, X, Y) {
  let d = "";
  let pen = false;
  values.forEach((v, i) => {
    if (v === null || v === undefined) { pen = false; return; }
    d += (pen ? "L" : "M") + X(i).toFixed(2) + " " + Y(v).toFixed(2) + " ";
    pen = true;
  });
  return d.trim();
}

function chartsHtml(city, months) {
  const L = t();
  const n = months.length;
  const mean = months.map((m) => m.avg_t2m);
  const lo = months.map((m) => m.min_t2m);
  const hi = months.map((m) => m.max_t2m);
  const rain = months.map((m) => m.total_precip_mm || 0);
  const nums = lo.concat(hi).filter(isNum);
  const vmin = Math.floor(Math.min(...nums) - 1);
  const vmax = Math.ceil(Math.max(...nums) + 1);
  const X = (i) => (n > 1 ? (i / (n - 1)) * 100 : 50);
  const Y = (v) => 100 - ((v - vmin) / (vmax - vmin)) * 100;
  const band = hi.every(isNum) && lo.every(isNum)
    ? hi.map((v, i) => (i ? "L" : "M") + X(i).toFixed(2) + " " + Y(v).toFixed(2)).join(" ") + " " + lo.slice().reverse().map((v, j) => "L" + X(n - 1 - j).toFixed(2) + " " + Y(v).toFixed(2)).join(" ") + " Z"
    : "";
  const tGrid = [0, 1, 2, 3, 4].map((k) => `<div class="gl" style="top:${100 - k * 25}%"><span>${Math.round(vmin + ((vmax - vmin) * k) / 4)}°</span></div>`).join("");
  const rmax = Math.max(...rain, 1);
  const step = rmax > 400 ? 100 : 50;
  const rtop = Math.ceil(rmax / step) * step;
  const rGrid = [0, 1, 2, 3, 4].map((k) => `<div class="gl" style="top:${100 - k * 25}%"><span>${Math.round((rtop * k) / 4)}</span></div>`).join("");
  const label = (m) => { const [y, mo] = m.month.split("-"); return `${MN[state.lang][Number(mo) - 1]} '${y.slice(2)}`; };
  const xLabels = months.map((m, i) => (i % 6 === 0 ? `<span class="xl" style="left:${X(i)}%">${esc(label(m))}</span>` : "")).join("");
  const bars = months.map((m, i) => `<i style="height:${((rain[i] / rtop) * 100).toFixed(2)}%" title="${esc(label(m))}: ${f1(rain[i])} mm"></i>`).join("");
  const meanNums = mean.filter(isNum);
  const tempAlt = `${city.name}: monthly mean temperature between ${f1(Math.min(...meanNums))} and ${f1(Math.max(...meanNums))} °C, ${months[0].month} to ${months[n - 1].month}.`;
  const wettest = months[rain.indexOf(rmax)];
  const rainAlt = `${city.name}: monthly rainfall, wettest month ${wettest ? wettest.month : ""} with ${f1(rmax)} mm.`;
  return `<div class="grid g2">
<div class="card"><h3 class="h3">${esc(L.chart_temp)}</h3><p class="small muted">${esc(L.chart_temp_sub)}</p><div style="padding-bottom:30px"><div class="chart" role="img" aria-label="${esc(tempAlt)}">${tGrid}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="band" d="${band}"/><path class="l-temp" d="${pathFrom(mean, X, Y)}"/></svg>${xLabels}</div></div><div class="legend"><span><i class="sw" style="background:var(--temp)"></i>${esc(L.leg_mean)}</span><span><i class="sw" style="background:var(--temp);opacity:.25"></i>${esc(L.leg_band)}</span></div></div>
<div class="card"><h3 class="h3">${esc(L.chart_rain)}</h3><p class="small muted">${esc(L.chart_rain_sub)}</p><div style="padding-bottom:30px"><div class="chart" role="img" aria-label="${esc(rainAlt)}">${rGrid}<div class="bars">${bars}</div>${xLabels}</div></div><div class="legend"><span><i class="sw" style="background:var(--rain)"></i>${esc(L.leg_rain)}</span></div></div>
</div>`;
}

function qualityHtml(cityId) {
  const L = t();
  if (failed(state.quality)) return errorBlock("retry-quality");
  if (!ready(state.quality)) return skeletonBlock(90);
  const counts = { ok: 0, missing: 0, out_of_range: 0, inconsistent: 0 };
  state.quality.filter((q) => q.station_id === cityId).forEach((q) => { counts[q.quality_flag] = q.days; });
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  const list = [["ok", "q-ok", counts.ok, L.ok], ["missing", "q-missing", counts.missing, L.missing], ["out_of_range", "q-oor", counts.out_of_range, L.oor], ["inconsistent", "q-inc", counts.inconsistent, L.inc]];
  const segs = list.filter((q) => q[2] > 0).map((q) => `<i class="${q[1]}" style="flex:${q[2]} 1 0"></i>`).join("");
  const legend = list.map((q) => `<span><i class="sw ${q[1]}"></i><b class="num" style="color:var(--ink)">${fInt(q[2])}</b> ${esc(q[3])} · <span class="num">${((q[2] / total) * 100).toFixed(1)} %</span></span>`).join("");
  const alt = list.map((q) => `${q[2]} ${q[0]}`).join(", ") + ` of ${total} days`;
  return `<div class="card" style="display:flex;flex-direction:column;gap:14px"><div><h3 class="h3">${esc(L.quality)}</h3><p class="small muted">${esc(L.quality_sub)}</p></div><div class="qbar" role="img" aria-label="${esc(alt)}">${segs}</div><div class="legend" style="margin-top:0">${legend}</div></div>`;
}

function screenDashboard() {
  const L = t();
  const c = cityInfo(state.city);
  const options = ready(state.summary) ? state.summary.map((s) => `<option value="${esc(s.id)}" ${s.id === state.city ? "selected" : ""}>${esc(s.name)} · ${esc(s.region)}</option>`).join("") : "";
  const head = `<div class="row" style="justify-content:space-between;align-items:flex-end"><div><span class="eyebrow">${esc(L.nav_dashboard)}</span><h1 class="h1" style="font-size:36px">${c ? esc(c.name) : esc(L.loading)} ${c ? `<span class="muted" style="font-size:20px;font-weight:500">· ${esc(c.region)}</span>` : ""}</h1></div><div class="field" style="min-width:240px"><label for="citysel">${esc(L.dash_city)}</label><select id="citysel" class="select">${options}</select></div></div>`;
  let body;
  const months = state.monthly[state.city];
  if (failed(state.summary) || failed(months)) body = errorBlock("retry-dashboard");
  else if (!ready(state.summary) || !ready(months)) body = `<div class="grid g4">${skeletonBlock(110).repeat(4)}</div><div class="grid g2">${skeletonBlock(340).repeat(2)}</div>${skeletonBlock(90)}`;
  else if (!c) body = errorBlock("retry-dashboard");
  else {
    const kpis = `<div class="grid g4"><div class="card kpi"><small>${esc(L.kpi_temp)}</small><b class="t-temp">${f1(c.avg_t2m)} °C</b><div class="bar" style="background:var(--temp-soft)"></div></div><div class="card kpi"><small>${esc(L.kpi_rain)}</small><b class="t-rain">${fInt(c.rain_mm_per_year)} mm</b><div class="bar" style="background:var(--rain-soft)"></div></div><div class="card kpi"><small>${esc(L.kpi_max)}</small><b class="t-temp">${f1(c.max_t2m)} °C</b><div class="bar" style="background:var(--temp-soft)"></div></div><div class="card kpi"><small>${esc(L.kpi_min)}</small><b class="t-temp">${f1(c.min_t2m)} °C</b><div class="bar" style="background:var(--temp-soft)"></div></div></div>`;
    const id = encodeURIComponent(c.id);
    const downloads = `<div class="stack" style="gap:8px"><div class="row"><span style="font-weight:600">${esc(L.dl)}</span><a class="btn" href="/export/daily.csv?station=${id}" download>${ICON.down}${esc(L.dl_daily)}</a><a class="btn" href="/export/monthly.csv?station=${id}" download>${ICON.down}${esc(L.dl_monthly)}</a><a class="btn" href="/export/comparison.csv" download>${ICON.down}${esc(L.dl_comp)}</a></div><p class="small muted">${esc(L.dl_note)}</p></div>`;
    body = kpis + (months.length ? chartsHtml(c, months) : "") + qualityHtml(c.id) + downloads;
  }
  return `<section class="section"><div class="wrap stack">${head}${body}</div></section>`;
}

function historyHtml() {
  const L = t();
  if (!state.history.length) return `<p class="small muted" style="margin-top:10px">${esc(L.history_empty)}</p>`;
  const dot = (s) => (s === "declined" || s === "demo_only" ? "d-dec" : s === "blocked" || s === "error" ? "d-bad" : "d-ok");
  return `<div class="hist">${state.history.map((h, i) => `<button class="${state.ask && state.ask.question === h.q ? "on" : ""}" data-act="hist" data-arg="${i}"><i class="dot ${dot(h.s)}"></i><span>${esc(h.q)}</span></button>`).join("")}</div>`;
}

function decimalsOf(value) {
  const text = String(value);
  return text.includes(".") && !text.includes("e") ? text.split(".")[1].length : 0;
}

function cellHtml(value, decimals) {
  if (value === null || value === undefined) return '<td class="r muted">—</td>';
  return isNum(value) ? `<td class="r">${esc(value.toFixed(decimals))}</td>` : `<td>${esc(value)}</td>`;
}

function askResultHtml() {
  const L = t();
  const a = state.ask;
  const demoBanner = state.askMode === "demo" ? `<div class="callout info" role="status"><span style="color:var(--rain)">${ICON.info}</span><div><h3>${esc(L.demo_t)} <span class="vb v-neutral" style="margin-left:6px">${esc(L.demo_badge)}</span></h3><p>${esc(L.demo_d)}</p></div></div>` : "";
  if (!a) return demoBanner;
  if (a.status === "loading") {
    return `<div class="card result" aria-busy="true"><div class="steps2"><div><span class="spin ${a.step === 1 ? "" : "idle"}"></span>${esc(L.loading_1)}</div><div class="${a.step === 2 ? "" : "muted"}"><span class="spin ${a.step === 2 ? "" : "idle"}"></span>${esc(L.loading_2)}</div></div>${skeletonBlock(28).replace("height:28px", "height:28px;width:80%")}${skeletonBlock(120)}${skeletonBlock(160)}</div>`;
  }
  if (a.status === "error") {
    return `<div class="card result"><div class="callout bad" role="alert"><span style="color:var(--bad)">${ICON.warnTri}</span><div><h3>${esc(L.err2_t)}</h3><p>${esc(L.err2_d)}</p><p class="small muted" style="margin-top:6px">${esc(a.detail || "")}</p><div class="row" style="margin-top:12px"><button class="btn" data-act="ask-retry">${esc(L.retry)}</button><button class="btn" data-act="use-demo">${esc(L.use_demo)}</button></div></div></div></div>`;
  }
  if (a.status === "demo_only") {
    return `<div class="card result"><div class="callout info" role="status"><span style="color:var(--rain)">${ICON.info}</span><div><h3>${esc(L.demo_only_t)}</h3><p>${esc(L.demo_only_d)}</p><button class="btn" style="margin-top:12px" data-act="use-demo">${esc(L.use_demo)}</button></div></div></div>`;
  }
  if (a.status === "declined") {
    return `${demoBanner}<div class="card result"><div class="callout warn"><span style="color:var(--warn)">${ICON.ban}</span><div><h3>${esc(L.declined_t)}</h3><p class="answer" style="font-size:20px;margin-top:6px">${esc(a.answer)}</p><p class="small muted" style="margin-top:8px">${esc(L.declined_n)}</p></div></div><p class="small muted">${esc(L.declined_s)}</p></div>`;
  }
  if (a.status === "blocked") {
    const attempts = Array.from({ length: Math.max(a.attempts, 1) }, (_, i) => `<span class="vb v-bad">${esc(L.attempt)} ${i + 1} · ${esc(L.rejected)}</span>`).join("");
    return `<div class="card result"><div class="callout bad" role="alert"><span style="color:var(--bad)">${ICON.shieldX}</span><div><h3>${esc(L.blocked_t)}</h3><p>${esc(L.blocked_d)}</p><div class="attempts">${attempts}</div></div></div><div class="row"><span class="badge">${ICON.lock}${esc(L.nothing_ran)}</span></div></div>`;
  }
  const rows = a.rows || [];
  const decimals = (a.columns || []).map((_, j) => Math.min(6, Math.max(0, ...rows.map((r) => (isNum(r[j]) ? decimalsOf(r[j]) : 0)))));
  const table = rows.length
    ? `<div class="scroll" tabindex="0" role="region" aria-label="${esc(L.results)}"><table><thead><tr>${a.columns.map((c, j) => `<th class="${rows[0] && isNum(rows[0][j]) ? "r" : ""}">${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((v, j) => cellHtml(v, decimals[j])).join("")}</tr>`).join("")}</tbody></table></div>${a.truncated ? `<p class="small muted">${esc(L.truncated)}</p>` : ""}`
    : `<div class="callout info"><div><h3>${esc(L.empty_t)}</h3><p>${esc(L.empty_d)}</p></div></div>`;
  const mode = `<span class="vb v-neutral">${esc(a.mode === "live" ? L.live_badge : L.demo_badge)}</span>`;
  const sql = a.sql ? `<div><div class="sqlhead"><button class="btn" aria-expanded="${state.sqlOpen}" data-act="sql-toggle">${ICON.code}${esc(state.sqlOpen ? L.hide_sql : L.show_sql)}</button><button class="btn" data-act="copy-sql">${ICON.copy}${esc(state.copied ? L.copied : L.copy)}</button></div>${state.sqlOpen ? `<pre class="code" style="margin-top:10px"><code>${esc(a.sql)}</code></pre>` : ""}</div>` : "";
  return `${demoBanner}<div class="card result"><div class="rhead"><div class="row" style="gap:8px"><span class="eyebrow">${esc(L.answer_l)}</span>${mode}</div><span class="tipwrap"><button class="badge" aria-describedby="safetip" style="cursor:help">${ICON.shieldOk}${esc(L.safe_badge)}</button><span class="tip" id="safetip" role="tooltip"><b>1 · ${esc(L.tip1_h)}</b>${esc(L.tip1)}<br><br><b>2 · ${esc(L.tip2_h)}</b>${esc(L.tip2)}</span></span></div><p class="answer">${esc(a.answer || "")}</p>${sql}<div><div class="sqlhead" style="margin-bottom:8px"><h3 class="h3" style="font-size:16px">${esc(L.results)}</h3><span class="small muted num">${rows.length} ${esc(rows.length === 1 ? L.row : L.rows)} · max 200</span></div>${table}</div></div>`;
}

function screenAsk() {
  const L = t();
  let chips;
  if (state.askMode === undefined) chips = skeletonBlock(44);
  else if (state.askMode === "error") chips = errorBlock("retry-ask-status");
  else chips = `<div class="chips" id="chips">${state.examples.map((e, i) => `<button class="chip" data-act="example" data-arg="${i}"><small>${esc(e.lang)}</small>${esc(e.question)}</button>`).join("")}</div>`;
  return `<section class="section"><div class="wrap"><div class="asklayout"><div class="askmain">
<div><span class="eyebrow">${esc(L.nav_ask)}</span><h1 class="h1" style="font-size:38px;margin:6px 0 8px">${esc(L.ask_title)}</h1><p class="lead" style="font-size:16px">${esc(L.ask_sub)}</p></div>
<form class="askbox" id="askform"><label for="q" class="small muted" style="font-weight:600">${esc(L.ask_label)}</label><textarea id="q" class="ta" maxlength="300" placeholder="${esc(L.ask_ph)}">${esc(state.askText)}</textarea><div class="row" style="justify-content:space-between"><span class="small muted">${esc(L.ask_hint)}</span><button class="btn pri" type="submit">${esc(L.ask_btn)} ${ICON.arrow}</button></div><div><p class="small muted" style="margin-bottom:8px;font-weight:600">${esc(L.try)}</p>${chips}</div></form>
<div id="askresult" aria-live="polite">${askResultHtml()}</div>
</div><aside class="askside"><details class="histm" open><summary>${esc(L.history)}</summary><h3 class="h3 hide-m" style="font-size:16px">${esc(L.history)}</h3><div id="histlist">${historyHtml()}</div></details></aside></div></div></section>`;
}

function verdictBadge(v) {
  const L = t();
  if (v === "consistent") return `<span class="vb v-ok">${ICON.checkSmall}${esc(L.v_ok)}</span>`;
  if (v === "review") return `<span class="vb v-rev">${ICON.triSmall}${esc(L.v_rev)}</span>`;
  return `<span class="vb v-neutral">${esc(L.v_none)}</span>`;
}

function screenSources() {
  const L = t();
  let body;
  if (failed(state.comparison) || failed(state.summary)) body = errorBlock("retry-sources");
  else if (!ready(state.comparison) || !ready(state.summary)) body = skeletonBlock(420);
  else {
    const name = (id) => (cityInfo(id) || { name: id }).name;
    const rows = state.comparison.slice().sort((a, b) => name(a.station_id).localeCompare(name(b.station_id)));
    const days = rows.length ? Math.max(...rows.map((r) => r.days_compared)) : 0;
    const table = `<div class="scroll" tabindex="0" role="region" aria-label="${esc(L.src_title)}"><table><thead><tr><th>${esc(L.th_city)}</th><th class="r">${esc(L.th_bias)}</th><th class="r">${esc(L.th_mae)}</th><th class="r">${esc(L.th_rain)}</th><th class="r">${esc(L.th_elev)}</th><th>${esc(L.th_verdict)}</th></tr></thead><tbody>${rows.map((r) => `<tr><td style="font-weight:600">${esc(name(r.station_id))}</td><td class="r">${signed(r.temperature_bias_c)}</td><td class="r">${f2(r.temperature_mae_c)}</td><td class="r">${f2(r.rain_total_ratio)}</td><td class="r">${fInt(r.elevation_gap_m)}</td><td>${verdictBadge(r.verdict)}</td></tr>`).join("")}</tbody></table></div><p class="small muted">${esc(L.table_note)} · ${fInt(days)} ${esc(L.days_cmp)}.</p>`;
    const pts = rows.filter((r) => isNum(r.elevation_gap_m) && isNum(r.temperature_bias_c));
    const xmax = Math.max(400, Math.ceil(Math.max(...pts.map((r) => r.elevation_gap_m), 0) / 400) * 400);
    const ylim = Math.max(2, Math.ceil(Math.max(...pts.map((r) => Math.abs(r.temperature_bias_c)), 0)) + 1);
    const yTicks = [];
    for (let v = -ylim + (ylim % 2); v <= ylim; v += 2) yTicks.push(v);
    const yPos = (v) => ((v + ylim) / (2 * ylim)) * 100;
    const grid = yTicks.map((v) => `<div class="sgl ${v === 0 ? "zero" : ""}" style="bottom:${yPos(v)}%;top:auto"><span>${v > 0 ? "+" : ""}${v}°</span></div>`).join("");
    const xs = [0, 1, 2, 3, 4].map((k) => `<span class="sxl" style="left:${k * 25}%">${fInt((xmax * k) / 4)}</span>`).join("");
    const marks = pts.map((r) => { const ok = r.verdict === "consistent"; const n = name(r.station_id); const aria = `${n}: height gap ${fInt(r.elevation_gap_m)} m, bias ${signed(r.temperature_bias_c)} °C, ${ok ? L.v_ok : L.v_rev}`; return `<span class="sp" role="img" aria-label="${esc(aria)}" title="${esc(aria)}" style="left:${((r.elevation_gap_m / xmax) * 100).toFixed(2)}%;bottom:${yPos(r.temperature_bias_c).toFixed(2)}%"><i class="${ok ? "c" : "d"}"></i><em class="${SCATTER_SIDE[r.station_id] || "r"}">${esc(n)}</em></span>`; }).join("");
    const scatter = `<div class="card"><h2 class="h3">${esc(L.scatter_t)}</h2><p class="small muted">${esc(L.scatter_sub)}</p><div class="scatter" role="group" aria-label="${esc(L.scatter_alt)}">${grid}${xs}${marks}</div><div class="row" style="justify-content:space-between"><span class="axt">x: ${esc(L.sx)} · y: ${esc(L.sy)}</span><div class="legend" style="margin:0"><span><i class="sw" style="background:var(--ok);border-radius:50%"></i>${esc(L.v_ok)}</span><span><i class="sw" style="background:var(--warn);transform:rotate(45deg) scale(.85)"></i>${esc(L.v_rev)}</span></div></div></div>`;
    const findings = `<div class="grid g3">${[L.f1, L.f2, L.f3].map((f, i) => `<div class="card find"><span class="no">${i + 1}</span><p>${esc(f)}</p></div>`).join("")}</div>`;
    body = table + scatter + findings;
  }
  return `<section class="section"><div class="wrap stack" style="gap:24px"><div><span class="eyebrow">${esc(L.nav_sources)}</span><h1 class="h1" style="font-size:38px;margin:6px 0 8px">${esc(L.src_title)}</h1><p class="lead" style="font-size:16px">${esc(L.src_sub)}</p></div><div class="callout warn"><span style="color:var(--warn)">${ICON.info}</span><p><b>${esc(L.review_note_b)}</b> ${esc(L.review_note)}</p></div>${body}</div></section>`;
}

function screenEval() {
  const L = t();
  const intro = `<div><span class="eyebrow">${esc(L.nav_eval)}</span><h1 class="h1" style="font-size:38px;margin:6px 0 8px">${esc(L.eval_t)}</h1><p class="lead" style="font-size:16px">${esc(L.eval_intro)}</p></div><div class="grid g3"><div class="card kpi"><b>30</b><small>${esc(L.ev_q)}</small></div><div class="card kpi"><b>25</b><small>${esc(L.ev_ref)}</small></div><div class="card kpi"><b>5</b><small>${esc(L.ev_dec)}</small></div></div><div class="card" style="display:flex;gap:12px;align-items:center"><span style="color:var(--rain)">${ICON.check}</span><p>${esc(L.ev_rule)}</p></div>`;
  let body;
  if (state.evalMode === "pending") {
    body = `<div class="card stack" style="gap:18px;border-style:dashed"><div class="row"><span class="vb v-rev" style="font-size:14px;padding:5px 14px 5px 10px">${ICON.clock}${esc(L.pending)}</span></div><h2 class="h2">${esc(L.pending_h)}</h2><p class="muted" style="max-width:60ch">${esc(L.pending_d)}</p><div><h3 class="h3" style="font-size:16px;margin-bottom:10px">${esc(L.missing_h)}</h3><div class="grid g2" style="gap:10px"><div class="callout">${ICON.key}<div><b>${esc(L.m1)}</b><p class="small muted">${esc(L.m1d)}</p></div></div><div class="callout">${ICON.play}<div><b>${esc(L.m2)}</b><p class="small muted">${esc(L.m2d)}</p></div></div></div></div><div class="row"><button class="btn" data-act="eval-preview">${esc(L.preview_btn)}</button></div></div>`;
  } else {
    const bar = (label) => `<div><div class="rhead small"><span>${esc(label)}</span><span class="num">xx%</span></div><div class="pbar"><i></i></div></div>`;
    const rows = [[L.t_answer, "What was the rainiest month in Cusco and how much rain fell?"], [L.t_answer, "¿Cuál es la ciudad más fría en promedio?"], [L.t_decline, "¿Va a llover mañana en Lima?"]];
    body = `<div class="callout info"><span style="color:var(--rain)">${ICON.info}</span><p><b>${esc(L.prev_banner_b)}</b> ${esc(L.prev_banner)}</p></div><div class="grid g3"><div class="card" style="display:flex;gap:18px;align-items:center"><div class="ring num" role="img" aria-label="placeholder">xx%</div><div><b>${esc(L.acc)}</b><p class="small muted">${esc(L.acc_d)}</p></div></div><div class="card stack" style="gap:10px"><b>${esc(L.by_lang)}</b>${bar("English")}${bar("Español")}</div><div class="card stack" style="gap:10px"><b>${esc(L.by_type)}</b>${bar(L.t_answer + " (25)")}${bar(L.t_decline + " (5)")}</div></div><div class="grid g3"><div class="card kpi"><small>${esc(L.model)}</small><b style="font-size:22px">[model-id]</b></div><div class="card kpi"><small>${esc(L.tokens)}</small><b class="num" style="font-size:22px">in xxx · out xxx</b></div><div class="card kpi"><small>${esc(L.cost)}</small><b class="num" style="font-size:22px">$x.xx</b></div></div><div class="card stack" style="gap:10px"><h3 class="h3">${esc(L.qlist)}</h3>${rows.map((r) => `<details class="evq"><summary><span class="vb v-neutral">[status]</span><span style="flex:1 1 280px">${esc(r[1])}</span><span class="pill small">${esc(r[0])}</span></summary><div class="grid g2" style="gap:8px;padding:8px 0 12px"><div><p class="small muted">${esc(L.expected)}</p><pre class="code" style="font-size:12px">[reference rows]</pre></div><div><p class="small muted">${esc(L.got)}</p><pre class="code" style="font-size:12px">[assistant rows]</pre></div></div></details>`).join("")}</div><div class="row"><button class="btn" data-act="eval-pending">${esc(L.back_pending)}</button></div>`;
  }
  return `<section class="section"><div class="wrap stack" style="gap:24px">${intro}${body}</div></section>`;
}

function codeBadges() {
  return ["50 + 57 automated tests", "CI on Python 3.11 & 3.12", "Docker image", "ruff · bandit · semgrep · pip-audit · gitleaks clean"].map((b) => `<span class="qb">${ICON.check}${esc(b)}</span>`).join("");
}
function stackPills() {
  return ["Python", "FastAPI", "SQLite", "httpx", "Anthropic SDK", "Docker", "GitHub Actions"].map((s) => `<span class="pill">${esc(s)}</span>`).join("");
}
function linkButtons() {
  const items = [[LINKS.githubApi, "GitHub · API"], [LINKS.githubApp, "GitHub · App"], ["/docs", "API docs"], [LINKS.linkedin, "LinkedIn"], [LINKS.cv, "CV"]];
  return items.filter((i) => i[0]).map((i) => `<a class="btn" href="${esc(i[0])}"${i[0].startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${esc(i[1])}</a>`).join("");
}

function screenAbout() {
  const L = t();
  return `<section class="section"><div class="wrap stack" style="gap:28px"><div><span class="eyebrow">${esc(L.nav_about)}</span><h1 class="h1" style="font-size:38px;margin:6px 0 8px">${esc(L.about_t)}</h1><p class="lead" style="font-size:16px">${esc(L.about_sub)}</p></div>
<div class="card stack" style="gap:16px"><h2 class="h3">${esc(L.arch)}</h2><div class="arch"><div class="anode hl"><b>NASA POWER</b><small>MERRA-2</small></div><div class="anode hl"><b>Open-Meteo</b><small>ERA5</small></div><span class="arrowx" aria-hidden="true">→</span><div class="anode"><b>${esc(L.a_extract)}</b><small>${esc(L.a_extract_d)}</small></div><span class="arrowx" aria-hidden="true">→</span><div class="anode"><b>${esc(L.a_qc)}</b><small>ok · missing · out_of_range · inconsistent</small></div><span class="arrowx" aria-hidden="true">→</span><div class="anode"><b>SQLite</b><small>${esc(L.a_sql_d)}</small></div><span class="arrowx" aria-hidden="true">→</span><div class="anode"><b>FastAPI</b><small>REST · /docs</small></div></div><div class="arch" style="padding-left:8px"><span class="arrowx" aria-hidden="true">↳</span><div class="anode rn"><b>${esc(L.a_dash)}</b><small>SVG charts</small></div><span class="arrowx" aria-hidden="true">·</span><div class="anode rn"><b>${esc(L.a_ai)}</b><small>POST /ask</small></div><span class="arrowx" aria-hidden="true">→</span><div class="anode"><b>${esc(L.a_val)}</b><small>${esc(L.a_val_d)}</small></div><span class="arrowx" aria-hidden="true">→</span><div class="anode"><b>Claude</b><small>${esc(L.a_claude_d)}</small></div></div></div>
<div class="grid g2"><div class="card stack" style="gap:14px"><h2 class="h3">${esc(L.quality_code)}</h2><div class="badges">${codeBadges()}</div></div><div class="card stack" style="gap:14px"><h2 class="h3">${esc(L.stack)}</h2><div class="badges">${stackPills()}</div></div></div>
<div class="card" style="display:flex;flex-wrap:wrap;gap:20px;justify-content:space-between;align-items:center"><div><h2 class="h3">Miguel Andrés Baldeón Mora</h2><p class="muted">${esc(L.role)}</p><p class="small muted">${esc(L.loc)}</p></div><div class="links">${linkButtons()}</div></div></div></section>`;
}

function screenCase() {
  const L = t();
  const sec = (no, title, inner) => `<div class="cs-sec"><div class="lab"><span class="no">${no}</span><h2 class="h3">${esc(title)}</h2></div><div class="bd">${inner}</div></div>`;
  const findings = `<div class="grid g3">${[L.f1, L.f2, L.f3].map((f, i) => `<div class="card find"><span class="no">${i + 1}</span><p>${esc(f)}</p></div>`).join("")}</div><div class="callout warn"><p><b>${esc(L.honest_b)}</b> ${esc(L.honest)}</p></div>`;
  return `<section class="section"><div class="wrap"><div class="hero" style="padding-bottom:24px"><div class="hero-l"><span class="eyebrow">${esc(L.cs_eyebrow)}</span><h1 class="h1">ClimaPeru</h1><p class="lead">${esc(L.hero_sub)}</p>${statsBlock()}<div class="links"><a class="btn pri" href="#/overview">${esc(L.cs_live)}</a>${LINKS.githubApp ? `<a class="btn" href="${esc(LINKS.githubApp)}">GitHub</a>` : ""}</div></div></div>
${sec("01", L.cs_problem, `<p class="lead" style="font-size:17px">${esc(L.cs_problem_d)}</p>`)}
${sec("02", L.cs_solution, `<p class="lead" style="font-size:17px">${esc(L.cs_solution_d)}</p>${cardsBlock(false)}`)}
${sec("03", L.how_t, howBlock())}
${sec("04", L.cs_findings, findings)}
${sec("05", L.quality_code, `<div class="badges">${codeBadges()}</div><div class="badges">${stackPills()}</div>`)}
${sec("06", L.cs_links, `<div class="links">${linkButtons()}</div><p class="muted">Miguel Andrés Baldeón Mora · ${esc(L.role)} · ${esc(L.loc)}</p>`)}
</div></section>`;
}

const RENDERERS = { overview: screenOverview, dashboard: screenDashboard, ask: screenAsk, sources: screenSources, eval: screenEval, about: screenAbout, case: screenCase };

function render() {
  renderChrome();
  const focused = document.activeElement && document.activeElement.id === "q";
  const caret = focused ? document.activeElement.selectionStart : null;
  $("#main").innerHTML = RENDERERS[state.screen]();
  if (focused && $("#q")) { $("#q").focus(); $("#q").setSelectionRange(caret, caret); }
}

function renderAskParts() {
  if (state.screen !== "ask") return;
  const result = $("#askresult");
  const hist = $("#histlist");
  if (result) result.innerHTML = askResultHtml();
  if (hist) hist.innerHTML = historyHtml();
}

function ensureData() {
  if (state.summary === undefined) loadSummary();
  if (state.screen === "dashboard") {
    if (state.monthly[state.city] === undefined) loadMonthly(state.city);
    if (state.quality === undefined) loadQuality();
  }
  if (state.screen === "sources" && state.comparison === undefined) loadComparison();
  if (state.screen === "ask" && state.askMode === undefined) loadAskStatus();
}

function onRoute() {
  const previous = state.screen;
  parseHash();
  state.menu = false;
  ensureData();
  render();
  if (previous !== state.screen) { window.scrollTo(0, 0); $("#main").focus({ preventScroll: true }); }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function ask(question) {
  const q = question.trim();
  if (!q || (state.ask && state.ask.status === "loading")) return;
  state.askText = q;
  state.sqlOpen = true;
  state.ask = { status: "loading", question: q, step: 1 };
  renderAskParts();
  const timer = setTimeout(() => { if (state.ask && state.ask.status === "loading") { state.ask.step = 2; renderAskParts(); } }, 700);
  try {
    const [data] = await Promise.all([api("/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: q }) }), sleep(500)]);
    state.ask = data;
  } catch (e) {
    state.ask = { status: "error", question: q, detail: e.status === 429 ? e.message : e.message || "" };
  }
  clearTimeout(timer);
  state.history = [{ q, s: state.ask.status }].concat(state.history.filter((h) => h.q !== q)).slice(0, 8);
  sessionSave();
  renderAskParts();
}

function setLang(lang) { state.lang = lang; store("climaperu-lang", lang); render(); }
function toggleTheme() {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  store("climaperu-theme", next);
  renderChrome();
}

document.addEventListener("click", (event) => {
  const el = event.target.closest("[data-act]");
  if (!el) return;
  const act = el.dataset.act;
  const arg = el.dataset.arg;
  if (act === "menu") { state.menu = !state.menu; renderChrome(); }
  else if (act === "lang") setLang(arg);
  else if (act === "theme") toggleTheme();
  else if (act === "city-open") location.hash = `#/dashboard/${arg}`;
  else if (act === "example") { const e = state.examples[Number(arg)]; if (e) { $("#q").value = e.question; ask(e.question); } }
  else if (act === "hist") { const h = state.history[Number(arg)]; if (h) { $("#q").value = h.q; ask(h.q); } }
  else if (act === "ask-retry") { if (state.ask) { const q = state.ask.question; state.ask = null; ask(q); } }
  else if (act === "use-demo") { const chip = document.querySelector("#chips .chip"); if (chip) chip.focus(); }
  else if (act === "sql-toggle") { state.sqlOpen = !state.sqlOpen; renderAskParts(); }
  else if (act === "copy-sql") {
    const sql = state.ask && state.ask.sql;
    if (sql && navigator.clipboard) navigator.clipboard.writeText(sql).catch(() => undefined);
    state.copied = true; renderAskParts();
    setTimeout(() => { state.copied = false; renderAskParts(); }, 1500);
  }
  else if (act === "eval-preview") { state.evalMode = "results"; render(); }
  else if (act === "eval-pending") { state.evalMode = "pending"; render(); }
  else if (act === "retry-summary") { state.summary = undefined; ensureData(); render(); }
  else if (act === "retry-quality") { state.quality = undefined; ensureData(); render(); }
  else if (act === "retry-dashboard") { if (failed(state.summary)) state.summary = undefined; delete state.monthly[state.city]; ensureData(); render(); }
  else if (act === "retry-sources") { if (failed(state.summary)) state.summary = undefined; state.comparison = undefined; ensureData(); render(); }
  else if (act === "retry-ask-status") { state.askMode = undefined; ensureData(); render(); }
});

document.addEventListener("submit", (event) => {
  if (event.target.id !== "askform") return;
  event.preventDefault();
  ask($("#q").value);
});

document.addEventListener("keydown", (event) => {
  if (event.target.id === "q" && event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    ask(event.target.value);
  }
});

document.addEventListener("input", (event) => { if (event.target.id === "q") state.askText = event.target.value; });

document.addEventListener("change", (event) => {
  if (event.target.id === "citysel") location.hash = `#/dashboard/${event.target.value}`;
});

function hoverCity(id) {
  if (state.screen !== "overview" || state.hov === id) return;
  state.hov = id;
  document.querySelectorAll(".pt").forEach((p) => p.classList.toggle("on", p.dataset.hover === id));
  const info = $("#mapinfo");
  if (info) info.innerHTML = mapInfoHtml();
}
document.addEventListener("mouseover", (event) => { const p = event.target.closest(".pt"); if (p) hoverCity(p.dataset.hover); });
document.addEventListener("focusin", (event) => { const p = event.target.closest && event.target.closest(".pt"); if (p) hoverCity(p.dataset.hover); });

const savedLang = recall("climaperu-lang");
state.lang = savedLang === "es" || savedLang === "en" ? savedLang : "es";
state.history = sessionLoad();
window.addEventListener("hashchange", onRoute);
onRoute();
