import csv

from test_compare import seed

from climaperu import cli
from climaperu.export import export_csv


def read(path):
    with path.open(encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def test_export_writes_three_files(tmp_path):
    connection = seed(tmp_path, offset=3.0)
    counts = export_csv(connection, tmp_path / "out")
    connection.close()
    assert counts == {"daily.csv": 28, "monthly.csv": 1, "comparison.csv": 10}
    daily = read(tmp_path / "out" / "daily.csv")
    assert daily[0]["city"] == "Lima"
    assert daily[0]["quality_flag"] == "ok"
    comparison = read(tmp_path / "out" / "comparison.csv")
    lima = next(row for row in comparison if row["city"] == "Lima")
    assert lima["verdict"] == "review"
    assert "station_id" not in comparison[0]


def test_export_command_requires_database(tmp_path, capsys):
    code = cli.main(["export", "--db", str(tmp_path / "none.db"), "--out", str(tmp_path / "o")])
    assert code == 1
    assert "Run ingest first" in capsys.readouterr().err


def test_export_command_success(tmp_path):
    seed(tmp_path, offset=0.5).close()
    out = tmp_path / "o"
    assert cli.main(["export", "--db", str(tmp_path / "c.db"), "--out", str(out)]) == 0
    assert (out / "monthly.csv").exists()
