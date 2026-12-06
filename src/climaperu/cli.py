import argparse
import os
import sys
from datetime import date, timedelta
from pathlib import Path

from climaperu import load
from climaperu.config import DEFAULT_DB, DEFAULT_RAW_DIR
from climaperu.export import export_csv
from climaperu.pipeline import run_ingestion


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="climaperu")
    commands = parser.add_subparsers(dest="command", required=True)

    ingest = commands.add_parser("ingest", help="Download NASA POWER data and load it into SQLite")
    ingest.add_argument("--start", type=date.fromisoformat, help="YYYY-MM-DD")
    ingest.add_argument("--end", type=date.fromisoformat, help="YYYY-MM-DD")
    ingest.add_argument("--db", default=DEFAULT_DB)
    ingest.add_argument("--raw-dir", default=DEFAULT_RAW_DIR)

    export = commands.add_parser("export", help="Write CSV files for Power BI or Excel")
    export.add_argument("--db", default=DEFAULT_DB)
    export.add_argument("--out", default="data/export")

    serve = commands.add_parser("serve", help="Run the REST API")
    serve.add_argument("--db", default=DEFAULT_DB)
    serve.add_argument("--host", default="127.0.0.1")
    serve.add_argument("--port", type=int, default=8000)
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    if args.command == "ingest":
        end = args.end or date.today() - timedelta(days=7)
        start = args.start or date(end.year - 2, 1, 1)
        summary = run_ingestion(args.db, args.raw_dir, start, end)
        print(summary)
        return 1 if summary["stations_failed"] or summary["reference_failed"] else 0
    if args.command == "export":
        if not Path(args.db).exists():
            print(f"Database not found: {args.db}. Run ingest first.", file=sys.stderr)
            return 1
        connection = load.connect(args.db)
        try:
            for name, count in export_csv(connection, args.out).items():
                print(f"{name}: {count} rows")
        finally:
            connection.close()
        return 0
    if args.command == "serve":
        import uvicorn

        os.environ["CLIMAPERU_DB"] = args.db
        uvicorn.run("climaperu.api:app", host=args.host, port=args.port)
        return 0
    return 2


if __name__ == "__main__":
    sys.exit(main())
