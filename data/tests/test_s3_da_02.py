"""S3-DA-02 acceptance tests (pytest).

AC1  every catalogue medicine has salt and strength
AC2  150 images + ground truth generate with a viewer notebook (test makes a
     small batch for speed; the script default is 150)
AC3  no Schedule X item is sellable
"""

import csv
import importlib.util
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SEED = ROOT / "data" / "seed"


def _load_master() -> list[dict]:
    with (SEED / "medicine_master.csv").open(encoding="utf-8") as fh:
        return list(csv.DictReader(fh))


def _catalogue_medicine_skus() -> set[str]:
    with (SEED / "products.csv").open(encoding="utf-8") as fh:
        return {r["sku"] for r in csv.DictReader(fh) if r["category_id"] == "cat_medicines"}


def test_ac1_every_catalogue_medicine_has_salt_and_strength():
    master = _load_master()
    by_product = {r["product_id"]: r for r in master if r["product_id"]}
    skus = _catalogue_medicine_skus()
    assert skus, "no catalogue medicines found"
    for sku in skus:
        assert sku in by_product, f"{sku} missing from medicine_master"
        row = by_product[sku]
        assert row["salt"].strip(), f"{sku} has no salt"
        assert row["strength"].strip(), f"{sku} has no strength"


def test_ac3_no_schedule_x_is_sellable():
    master = _load_master()
    skus = _catalogue_medicine_skus()
    # X rows exist (kept to block) but are never linked to a product...
    x_rows = [r for r in master if r["schedule"] == "X"]
    assert x_rows, "expected Schedule X block rows"
    for r in x_rows:
        assert not r["product_id"].strip(), f"Schedule X {r['brand']} is linked to a product"
    # ...and no sellable catalogue product maps to a Schedule X salt.
    by_product = {r["product_id"]: r for r in master if r["product_id"]}
    for sku in skus:
        assert by_product[sku]["schedule"] != "X", f"{sku} is Schedule X but sellable"


def test_jan_aushadhi_has_download_date():
    with (SEED / "jan_aushadhi.csv").open(encoding="utf-8") as fh:
        rows = list(csv.DictReader(fh))
    assert rows and all(r["download_date"] and r["ja_drug_code"] for r in rows)


def test_ac2_images_and_ground_truth_generate(tmp_path):
    spec = importlib.util.spec_from_file_location(
        "prescriptions", ROOT / "data" / "scripts" / "07_prescriptions.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)

    n = mod.generate(n=12, out_dir=tmp_path, seed=42)
    imgs = sorted((tmp_path / "images").glob("*.jpg"))
    gts = sorted((tmp_path / "ground_truth").glob("*.json"))
    assert len(imgs) == n == 12 and len(gts) == 12
    for g in gts:
        gt = json.loads(g.read_text())
        assert gt["medicines"] and all(m["strength"] for m in gt["medicines"])
        assert gt["data_source"] == "simulated"
        # No Schedule X ever appears on a prescription.
        assert all(m["schedule"] != "X" for m in gt["medicines"])
    assert (ROOT / "ml" / "notebooks" / "01_prescription_viewer.ipynb").exists()
