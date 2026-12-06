"""
End-to-end Deal Hunter daily orchestration script.

Required env vars:
  DATABRICKS_HOST
  DATABRICKS_TOKEN
  DATABRICKS_WAREHOUSE_ID

Usage:
  python pipeline/sync_pipeline.py --stores all
  python pipeline/sync_pipeline.py --stores dream2000,dubaiphone --limit 5 --skip-upload   # safe dry test
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import time
from pathlib import Path

import requests

REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO_ROOT))
sys.path.insert(0, str(REPO_ROOT / "pipeline"))

from daily_price_updater import run_updates  # noqa: E402

HOST = os.environ["DATABRICKS_HOST"].rstrip("/")
TOKEN = os.environ["DATABRICKS_TOKEN"]
WAREHOUSE_ID = os.environ["DATABRICKS_WAREHOUSE_ID"]

AUTH_HEADERS = {"Authorization": f"Bearer {TOKEN}"}
JSON_HEADERS = {**AUTH_HEADERS, "Content-Type": "application/json"}

BRONZE_VOLUME_MAP = {
    "amazon": ("amazon_eg_enriched_products.csv", "/Volumes/dealhunter/bronze/raw_data/Amazon/amazon_eg_enriched_products.csv"),
    "dream2000": ("dream2000_enriched_products.csv", "/Volumes/dealhunter/bronze/raw_data/Dream2000/dream2000_enriched_products.csv"),
    "dubaiphone": ("dubaiphone_eg_enriched_products.csv", "/Volumes/dealhunter/bronze/raw_data/DubaiPhone/dubaiphone_eg_enriched_products.csv"),
    "noon": ("noon_eg_enriched_products.csv", "/Volumes/dealhunter/bronze/raw_data/Noon/noon_eg_enriched_products.csv"),
}


def download_from_volume(volume_path: str, local_path: Path) -> None:
    url = f"{HOST}/api/2.0/fs/files{volume_path}"
    r = requests.get(url, headers=AUTH_HEADERS, timeout=180)
    r.raise_for_status()
    local_path.parent.mkdir(parents=True, exist_ok=True)
    local_path.write_bytes(r.content)
    print(f"[DOWNLOAD] {volume_path} ({len(r.content)/1024:.0f} KB)")


def upload_to_volume(local_path: Path, volume_path: str) -> None:
    url = f"{HOST}/api/2.0/fs/files{volume_path}?overwrite=true"
    with local_path.open("rb") as fh:
        r = requests.put(url, headers={**AUTH_HEADERS, "Content-Type": "application/octet-stream"}, data=fh, timeout=180)
    r.raise_for_status()
    print(f"[UPLOAD]   {local_path.name} -> {volume_path}")


def execute_sql(sql: str, schema: str = "default") -> None:
    payload = {
        "warehouse_id": WAREHOUSE_ID,
        "catalog": "dealhunter",
        "schema": schema,
        "statement": sql,
        "wait_timeout": "50s",
        "on_wait_timeout": "CONTINUE",
    }
    r = requests.post(f"{HOST}/api/2.0/sql/statements", headers=JSON_HEADERS, json=payload, timeout=65)
    r.raise_for_status()
    data = r.json()
    stmt_id = data["statement_id"]

    while data["status"]["state"] in {"PENDING", "RUNNING"}:
        time.sleep(2)
        poll = requests.get(f"{HOST}/api/2.0/sql/statements/{stmt_id}", headers=JSON_HEADERS, timeout=30)
        poll.raise_for_status()
        data = poll.json()

    if data["status"]["state"] != "SUCCEEDED":
        raise RuntimeError(f"SQL failed: {data['status'].get('error')}\nSQL:\n{sql[:300]}")


def split_sql(raw_sql: str) -> list[str]:
    lines = [
        ln for ln in raw_sql.splitlines()
        if not ln.strip().startswith(("-- MAGIC", "-- COMMAND", "-- Databricks notebook"))
    ]
    stmts = []
    for chunk in "\n".join(lines).split(";"):
        clean = "\n".join(l for l in chunk.splitlines() if not l.strip().startswith("--")).strip()
        if clean:
            stmts.append(clean)
    return stmts


def exec_python_notebook(ipynb_path: Path, work_dir: Path) -> None:
    """Runs pure-Python cells from an .ipynb file directly inside work_dir (no Jupyter required)."""
    nb = json.loads(ipynb_path.read_text(encoding="utf-8"))
    old_cwd = Path.cwd()
    os.chdir(work_dir)
    ns: dict = {"__name__": "__main__", "display": lambda *a, **k: None}
    try:
        for i, cell in enumerate(nb.get("cells", []), 1):
            if cell.get("cell_type") != "code":
                continue
            src = "".join(cell.get("source", []))
            if not src.strip():
                continue
            exec(compile(src, f"{ipynb_path.name}#cell{i}", "exec"), ns)
    finally:
        os.chdir(old_cwd)
    print(f"[NOTEBOOK] Executed {ipynb_path.name} successfully.")


def run_databricks_sql_notebook(ipynb_path: Path, schema: str) -> None:
    nb = json.loads(ipynb_path.read_text(encoding="utf-8"))
    for cell in nb.get("cells", []):
        if cell.get("cell_type") != "code":
            continue
        for stmt in split_sql("".join(cell.get("source", []))):
            if stmt.upper().startswith("LIST "):
                continue
            print(f"[SQL:{schema}] {stmt.splitlines()[0][:75]}")
            execute_sql(stmt, schema=schema)


def run_databricks_sql_file(sql_path: Path, schema: str) -> None:
    for stmt in split_sql(sql_path.read_text(encoding="utf-8")):
        # Safety guardrail: never let a stray unfiltered DELETE wipe price_history during automation
        if re.match(r"^DELETE\s+FROM\s+dealhunter\.gold\.price_history\s*$", stmt, re.I):
            raise RuntimeError("Refusing to execute unfiltered DELETE FROM dealhunter.gold.price_history! Remove it from create_dealhunter_gold_db.sql.")
        print(f"[SQL:{schema}] {stmt.splitlines()[0][:75]}")
        execute_sql(stmt, schema=schema)


def find_single(folder: Path, pattern: str) -> Path:
    matches = sorted(folder.glob(pattern))
    if not matches:
        raise FileNotFoundError(f"No {pattern} found in {folder}")
    return matches[0]


def main() -> None:
    import re  # local reference for guardrail above
    globals()["re"] = re

    parser = argparse.ArgumentParser()
    parser.add_argument("--stores", default="all", help="all or comma-separated: dream2000,dubaiphone,noon,amazon")
    parser.add_argument("--limit", type=int, default=None, help="Cap items per store for dry testing")
    parser.add_argument("--skip-upload", action="store_true", help="Skip Databricks upload/SQL/export (local test)")
    args = parser.parse_args()

    work_dir = REPO_ROOT / "work" / "daily_run"
    work_dir.mkdir(parents=True, exist_ok=True)

    # 1. Always download ALL 4 Bronze CSVs so transformation.ipynb has the complete 4-store catalog
    for store, (fname, vpath) in BRONZE_VOLUME_MAP.items():
        download_from_volume(vpath, work_dir / fname)

    # 2. Run fast curl_cffi price/stock updater on selected stores
    stores = list(BRONZE_VOLUME_MAP.keys()) if args.stores.lower() == "all" else [
        s.strip().lower() for s in args.stores.split(",") if s.strip().lower() in BRONZE_VOLUME_MAP
    ]
    summary = run_updates(work_dir, stores, limit=args.limit)
    total_updated = sum(v.get("rows_updated", 0) for v in summary.values())
    print(f"\nTotal refreshed rows across {stores}: {total_updated}")

    if total_updated == 0:
        print("Zero rows were refreshed; aborting Databricks sync to keep previous snapshot intact.")
        return

    # 3. Run your Silver transformation + products.csv builder directly from the repo notebooks
    tx_ipynb = find_single(REPO_ROOT / "transformation", "*transformation*.ipynb")
    prod_ipynb = find_single(REPO_ROOT / "transformation", "*products*.ipynb")
    exec_python_notebook(tx_ipynb, work_dir)
    exec_python_notebook(prod_ipynb, work_dir)

    landing_dir = work_dir / "transformed_tables_v2"
    landing_csvs = sorted(landing_dir.glob("*.csv"))
    assert len(landing_csvs) == 9, f"Expected 9 landing CSVs, found {len(landing_csvs)}"

    if args.skip_upload:
        print("[DRY RUN] --skip-upload enabled. Stopping before Databricks upload.")
        return

    # 4. Upload refreshed Bronze raw CSVs (only stores that updated > 0 rows)
    for store in stores:
        if summary.get(store, {}).get("rows_updated", 0) > 0:
            fname, vpath = BRONZE_VOLUME_MAP[store]
            upload_to_volume(work_dir / fname, vpath)

    # 5. Upload all 9 Silver landing CSVs
    for csv_f in landing_csvs:
        upload_to_volume(csv_f, f"/Volumes/dealhunter/bronze/landing/{csv_f.name}")

    # 6. Rebuild Silver & Gold Delta tables in Databricks
    silver_ipynb = find_single(REPO_ROOT / "silver_database", "*.ipynb")
    gold_sql = find_single(REPO_ROOT / "gold_layer", "*.sql")
    run_databricks_sql_notebook(silver_ipynb, schema="silver")
    run_databricks_sql_file(gold_sql, schema="gold")

    # 7. Export fresh static JSON into website/public/data/
    from gold_layer.export_gold_to_json import export_all
    export_all()
    print("\nPipeline complete! Fresh Gold JSON written to website/public/data/.")


if __name__ == "__main__":
    main()