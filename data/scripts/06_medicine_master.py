"""S3-DA-02: medicine_master (brand -> salt -> strength -> schedule) + Jan Aushadhi.

Builds data/seed/medicine_master.csv and data/seed/jan_aushadhi.csv.

Schedule enum: otc, H, H1 (specified antibiotics / habit-forming), X (narcotic /
psychotropic). Schedule X and narcotics are kept ONLY to block them: their rows
have product_id empty and are never linked to a sellable catalogue product.

Sources (team-curated for a student project; no real patient data):
- Catalogue salts/strengths: product labels, Indian Pharmacopoeia common names.
- Brand->salt: common Indian OTC/Rx brands (CIMS/1mg style), team-curated.
- Jan Aushadhi: representative sample of the PMBI (janaushadhi.gov.in) product
  list shape (generic, drug code, MRP). See data/README for the licence note.
Run: .venv/Scripts/python data/scripts/06_medicine_master.py
"""
from __future__ import annotations

import csv
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SEED = ROOT / "data" / "seed"
JA_DOWNLOAD_DATE = "2026-12-12"  # date this representative sample was assembled

# SKU -> (salt, strength, form, schedule). Every catalogue medicine gets a salt
# and a strength (AC1); none is left blank.
CATALOGUE: dict[str, tuple[str, str, str, str]] = {
    "SKD0001": ("Paracetamol", "500 mg", "tablet", "otc"),
    "SKD0002": ("Paracetamol", "650 mg", "tablet", "otc"),
    "SKD0003": ("Ibuprofen", "400 mg", "tablet", "otc"),
    "SKD0004": ("Aspirin", "75 mg", "tablet", "otc"),
    "SKD0005": ("Cetirizine", "10 mg", "tablet", "otc"),
    "SKD0006": ("Magnesium hydroxide + Aluminium hydroxide", "fixed-dose", "suspension", "otc"),
    "SKD0007": ("Oral rehydration salts (WHO)", "20.5 g/L", "powder", "otc"),
    "SKD0008": ("Guaifenesin + Dextromethorphan", "fixed-dose", "syrup", "otc"),
    "SKD0009": ("Multivitamin", "once-daily", "tablet", "otc"),
    "SKD0010": ("Ascorbic acid (Vitamin C)", "500 mg", "tablet", "otc"),
    "SKD0011": ("Calcium carbonate + Cholecalciferol", "500 mg + 250 IU", "tablet", "otc"),
    "SKD0012": ("Ferrous sulfate + Folic acid", "60 mg + 0.5 mg", "tablet", "otc"),
    "SKD0013": ("Clotrimazole", "1% w/w", "cream", "otc"),
    "SKD0014": ("Diclofenac diethylamine", "1.16% w/w", "gel", "otc"),
    "SKD0015": ("Amylmetacresol + Dichlorobenzyl alcohol", "0.6 mg + 1.2 mg", "lozenge", "otc"),
    "SKD0016": ("Electrolyte + glucose", "per sachet", "powder", "otc"),
    "SKD0017": ("Xylometazoline", "0.1% w/v", "drops", "otc"),
    "SKD0018": ("Carboxymethylcellulose", "0.5% w/v", "drops", "otc"),
    "SKD0019": ("Fungal diastase + Pepsin", "fixed-dose", "syrup", "otc"),
    "SKD0020": ("Dextrose (glucose)", "per serving", "powder", "otc"),
    "SKD0021": ("Isopropyl alcohol", "70% v/v", "gel", "otc"),
    "SKD0022": ("(device)", "digital", "device", "otc"),
    "SKD0023": ("Calcium carbonate", "500 mg", "tablet", "otc"),
    "SKD0024": ("Loperamide", "2 mg", "tablet", "otc"),
    "SKD0025": ("Domperidone", "10 mg", "tablet", "H"),
    "SKD0026": ("Povidone-iodine", "2% w/v", "gargle", "otc"),
    "SKD0027": ("Zinc sulfate", "20 mg", "tablet", "otc"),
    "SKD0028": ("Lactobacillus (probiotic)", "per sachet", "sachet", "otc"),
    "SKD0029": ("Sodium chloride", "0.65% w/v", "spray", "otc"),
    "SKD0030": ("Menthol + Camphor + Eucalyptus", "fixed-dose", "balm", "otc"),
    "SKD0031": ("Simethicone + Antacid", "fixed-dose", "tablet", "otc"),
    "SKD0032": ("Dextromethorphan", "10 mg/5 mL", "syrup", "otc"),
    "SKD0033": ("Clotrimazole", "1% w/w", "powder", "otc"),
    "SKD0034": ("Oral rehydration salts", "per tablet", "tablet", "otc"),
    "SKD0035": ("Chlorhexidine + Cetrimide", "fixed-dose", "liquid", "otc"),
    "SKD0036": ("Amoxicillin", "500 mg", "capsule", "H1"),
    "SKD0037": ("Azithromycin", "500 mg", "tablet", "H1"),
    "SKD0038": ("Metformin", "500 mg", "tablet", "H"),
    "SKD0039": ("Amlodipine", "5 mg", "tablet", "H"),
    "SKD0040": ("Atorvastatin", "10 mg", "tablet", "H"),
    "SKD0041": ("Telmisartan", "40 mg", "tablet", "H"),
    "SKD0042": ("Pantoprazole", "40 mg", "tablet", "H"),
    "SKD0043": ("Levothyroxine", "50 mcg", "tablet", "H"),
    "SKD0044": ("Montelukast", "10 mg", "tablet", "H"),
    "SKD0045": ("Insulin (human, regular)", "100 IU/mL", "cartridge", "H"),
}

# Common Indian brands -> salt (brand, salt, strength, form, schedule, mrp_paise_per_unit).
BRANDS: list[tuple[str, str, str, str, str, int]] = [
    ("Crocin 500", "Paracetamol", "500 mg", "tablet", "otc", 200),
    ("Dolo 650", "Paracetamol", "650 mg", "tablet", "otc", 250),
    ("Calpol 500", "Paracetamol", "500 mg", "tablet", "otc", 210),
    ("Combiflam", "Ibuprofen + Paracetamol", "400 mg + 325 mg", "tablet", "otc", 300),
    ("Brufen 400", "Ibuprofen", "400 mg", "tablet", "otc", 280),
    ("Disprin", "Aspirin", "325 mg", "tablet", "otc", 120),
    ("Ecosprin 75", "Aspirin", "75 mg", "tablet", "H", 90),
    ("Cetzine", "Cetirizine", "10 mg", "tablet", "otc", 150),
    ("Alerid", "Cetirizine", "10 mg", "tablet", "otc", 150),
    ("Avil 25", "Pheniramine", "25 mg", "tablet", "otc", 110),
    ("Allegra 120", "Fexofenadine", "120 mg", "tablet", "H", 900),
    ("Montair LC", "Montelukast + Levocetirizine", "10 mg + 5 mg", "tablet", "H", 1400),
    ("Montek 10", "Montelukast", "10 mg", "tablet", "H", 1200),
    ("Augmentin 625", "Amoxicillin + Clavulanic acid", "500 mg + 125 mg", "tablet", "H1", 1800),
    ("Mox 500", "Amoxicillin", "500 mg", "capsule", "H1", 700),
    ("Azithral 500", "Azithromycin", "500 mg", "tablet", "H1", 1100),
    ("Azee 500", "Azithromycin", "500 mg", "tablet", "H1", 1050),
    ("Cifran 500", "Ciprofloxacin", "500 mg", "tablet", "H1", 600),
    ("Taxim-O 200", "Cefixime", "200 mg", "tablet", "H1", 1300),
    ("Doxt-SL", "Doxycycline + Lactobacillus", "100 mg", "capsule", "H1", 900),
    ("Metrogyl 400", "Metronidazole", "400 mg", "tablet", "H", 350),
    ("Pan 40", "Pantoprazole", "40 mg", "tablet", "H", 900),
    ("Pan-D", "Pantoprazole + Domperidone", "40 mg + 30 mg", "capsule", "H", 1100),
    ("Omez 20", "Omeprazole", "20 mg", "capsule", "H", 500),
    ("Rantac 150", "Ranitidine", "150 mg", "tablet", "otc", 300),
    ("Digene", "Antacid + Simethicone", "fixed-dose", "tablet", "otc", 180),
    ("Gelusil", "Antacid + Simethicone", "fixed-dose", "tablet", "otc", 170),
    ("Domstal 10", "Domperidone", "10 mg", "tablet", "H", 320),
    ("Perinorm", "Metoclopramide", "10 mg", "tablet", "H", 250),
    ("Eldoper", "Loperamide", "2 mg", "capsule", "otc", 140),
    ("Glycomet 500", "Metformin", "500 mg", "tablet", "H", 300),
    ("Glucophage 500", "Metformin", "500 mg", "tablet", "H", 350),
    ("Amaryl 1", "Glimepiride", "1 mg", "tablet", "H", 450),
    ("Janumet 50/500", "Sitagliptin + Metformin", "50 mg + 500 mg", "tablet", "H", 2400),
    ("Amlong 5", "Amlodipine", "5 mg", "tablet", "H", 280),
    ("Amlokind 5", "Amlodipine", "5 mg", "tablet", "H", 260),
    ("Telma 40", "Telmisartan", "40 mg", "tablet", "H", 900),
    ("Telma-H", "Telmisartan + Hydrochlorothiazide", "40 mg + 12.5 mg", "tablet", "H", 1000),
    ("Losar 50", "Losartan", "50 mg", "tablet", "H", 650),
    ("Concor 5", "Bisoprolol", "5 mg", "tablet", "H", 850),
    ("Atorva 10", "Atorvastatin", "10 mg", "tablet", "H", 700),
    ("Rosuvas 10", "Rosuvastatin", "10 mg", "tablet", "H", 900),
    ("Thyronorm 50", "Levothyroxine", "50 mcg", "tablet", "H", 1300),
    ("Eltroxin 50", "Levothyroxine", "50 mcg", "tablet", "H", 1250),
    ("Shelcal 500", "Calcium + Vitamin D3", "500 mg + 250 IU", "tablet", "otc", 1000),
    ("Zincovit", "Multivitamin + Zinc", "once-daily", "tablet", "otc", 1100),
    ("Becosules", "Vitamin B-complex + C", "once-daily", "capsule", "otc", 500),
    ("Limcee 500", "Ascorbic acid", "500 mg", "tablet", "otc", 300),
    ("Dexorange", "Iron + Folic acid + B12", "fixed-dose", "syrup", "otc", 1500),
    ("Benadryl", "Diphenhydramine", "fixed-dose", "syrup", "otc", 1200),
    ("Ascoril LS", "Ambroxol + Levosalbutamol + Guaifenesin", "fixed-dose", "syrup", "H", 1300),
    ("Grilinctus", "Cough suppressant syrup", "fixed-dose", "syrup", "otc", 1100),
    ("Vicks Action 500", "Paracetamol + Phenylephrine + Caffeine", "fixed-dose", "tablet", "otc", 350),
    ("Sinarest", "Paracetamol + CPM + Phenylephrine", "fixed-dose", "tablet", "otc", 400),
    ("Cheston Cold", "Cetirizine + Paracetamol + Phenylephrine", "fixed-dose", "tablet", "otc", 400),
    ("Otrivin", "Xylometazoline", "0.1% w/v", "drops", "otc", 950),
    ("Candid cream", "Clotrimazole", "1% w/w", "cream", "otc", 850),
    ("Betadine", "Povidone-iodine", "5% w/v", "solution", "otc", 1300),
    ("Volini gel", "Diclofenac + Methyl salicylate", "fixed-dose", "gel", "otc", 1500),
    ("Moov", "Diclofenac + Mint", "fixed-dose", "cream", "otc", 1400),
    ("Electral", "Oral rehydration salts (WHO)", "21.8 g/L", "powder", "otc", 220),
    ("Enterogermina", "Bacillus clausii (probiotic)", "per vial", "suspension", "otc", 1800),
    ("Liv.52", "Herbal hepatoprotective", "once-daily", "tablet", "otc", 1200),
    ("Unienzyme", "Fungal diastase + Papain + Charcoal", "fixed-dose", "tablet", "otc", 600),
    ("Wikoryl", "Paracetamol + CPM + Phenylephrine", "fixed-dose", "tablet", "otc", 380),
]

# Schedule X / narcotic / psychotropic — BLOCK list only, never sellable.
BLOCKED: list[tuple[str, str, str, str, str]] = [
    ("Fentora", "Fentanyl", "100 mcg", "lozenge", "X"),
    ("Morcontin", "Morphine", "10 mg", "tablet", "X"),
    ("Inj Pethidine", "Pethidine", "50 mg/mL", "injection", "X"),
    ("Addwize", "Methylphenidate", "10 mg", "tablet", "X"),
    ("Tenuate", "Diethylpropion", "25 mg", "tablet", "X"),
    ("Pentothal", "Thiopental (barbiturate)", "500 mg", "injection", "X"),
    ("Neuronox", "Amobarbital (barbiturate)", "100 mg", "tablet", "X"),
    ("Secobarb", "Secobarbital (barbiturate)", "100 mg", "capsule", "X"),
]

# Representative Jan Aushadhi generics (generic, drug_code, mrp_paise_per_unit).
JAN_AUSHADHI: list[tuple[str, str, int]] = [
    ("Paracetamol 500 mg tablet", "JA0051", 80),
    ("Amoxicillin 500 mg capsule", "JA0112", 320),
    ("Azithromycin 500 mg tablet", "JA0133", 480),
    ("Metformin 500 mg tablet", "JA0205", 90),
    ("Amlodipine 5 mg tablet", "JA0221", 70),
    ("Atorvastatin 10 mg tablet", "JA0240", 160),
    ("Telmisartan 40 mg tablet", "JA0258", 190),
    ("Pantoprazole 40 mg tablet", "JA0277", 210),
    ("Cetirizine 10 mg tablet", "JA0301", 40),
    ("Omeprazole 20 mg capsule", "JA0318", 120),
    ("Ciprofloxacin 500 mg tablet", "JA0352", 150),
    ("Metronidazole 400 mg tablet", "JA0361", 100),
    ("Levothyroxine 50 mcg tablet", "JA0402", 220),
    ("Glimepiride 1 mg tablet", "JA0415", 95),
    ("Losartan 50 mg tablet", "JA0431", 140),
    ("Ferrous sulfate + Folic acid tablet", "JA0510", 60),
    ("Calcium + Vitamin D3 tablet", "JA0523", 180),
    ("Ascorbic acid 500 mg tablet", "JA0540", 70),
    ("ORS (WHO) powder sachet", "JA0601", 50),
    ("Diclofenac 1% gel", "JA0655", 260),
]
_JA_BY_GENERIC = {g.lower(): (code, mrp) for g, code, mrp in JAN_AUSHADHI}


def _ja_match(salt: str, strength: str) -> tuple[str, int] | None:
    key = f"{salt} {strength}".lower()
    for g, (code, mrp) in _JA_BY_GENERIC.items():
        head = g.split(" tablet")[0].split(" capsule")[0].split(" powder")[0].split(" gel")[0]
        if head and head in key:
            return code, mrp
    return None


def main() -> None:
    products = {}
    with (SEED / "products.csv").open(encoding="utf-8") as fh:
        for row in csv.DictReader(fh):
            products[row["sku"]] = row

    rows = []
    # 1) Catalogue medicines (linked via product_id = sku).
    for sku, (salt, strength, form, sched) in CATALOGUE.items():
        p = products.get(sku, {})
        brand = p.get("name_en", sku)
        mrp = int(p.get("mrp_paise", p.get("price_paise", 0)) or 0)
        ja = _ja_match(salt, strength)
        rows.append({
            "product_id": sku, "brand": brand, "salt": salt, "strength": strength,
            "form": form, "schedule": sched,
            "is_jan_aushadhi": bool(ja), "ja_drug_code": ja[0] if ja else "",
            "mrp_paise_per_unit": mrp, "data_source": "simulated",
        })
    # 2) Extra common brands (no catalogue product).
    for brand, salt, strength, form, sched, mrp in BRANDS:
        ja = _ja_match(salt, strength)
        rows.append({
            "product_id": "", "brand": brand, "salt": salt, "strength": strength,
            "form": form, "schedule": sched,
            "is_jan_aushadhi": bool(ja), "ja_drug_code": ja[0] if ja else "",
            "mrp_paise_per_unit": mrp, "data_source": "simulated",
        })
    # 3) Blocked (Schedule X / narcotic): never linked to a product, never sellable.
    for brand, salt, strength, form, sched in BLOCKED:
        rows.append({
            "product_id": "", "brand": brand, "salt": salt, "strength": strength,
            "form": form, "schedule": sched, "is_jan_aushadhi": False,
            "ja_drug_code": "", "mrp_paise_per_unit": 0, "data_source": "simulated",
        })

    fields = ["product_id", "brand", "salt", "strength", "form", "schedule",
              "is_jan_aushadhi", "ja_drug_code", "mrp_paise_per_unit", "data_source"]
    with (SEED / "medicine_master.csv").open("w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)

    with (SEED / "jan_aushadhi.csv").open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["generic_name", "ja_drug_code", "mrp_paise_per_unit", "download_date", "source"])
        for g, code, mrp in JAN_AUSHADHI:
            w.writerow([g, code, mrp, JA_DOWNLOAD_DATE, "PMBI janaushadhi.gov.in (sample)"])

    n_x = sum(1 for r in rows if r["schedule"] == "X")
    print(f"medicine_master.csv: {len(rows)} rows ({len(CATALOGUE)} catalogue, "
          f"{len(BRANDS)} brands, {len(BLOCKED)} blocked). Schedule X: {n_x} (all product_id empty).")
    print(f"jan_aushadhi.csv: {len(JAN_AUSHADHI)} generics, download_date {JA_DOWNLOAD_DATE}.")
    _readme()


def _readme() -> None:
    from synthetic_s3 import replace_section
    marker = "\n## Medicine master & Jan Aushadhi (S3-DA-02)"
    path = ROOT / "data" / "README.md"
    text = path.read_text(encoding="utf-8") if path.exists() else ""
    section = (
        marker + "\n"
        "- `data/seed/medicine_master.csv`: brand->salt->strength->form->schedule "
        "(otc/H/H1/X), is_jan_aushadhi, ja_drug_code, mrp. Team-curated from public "
        "brand/salt references for a student project; not a regulatory source.\n"
        "- **Schedule X / narcotic / psychotropic** rows are kept ONLY to block them: "
        "product_id is empty and they are never sellable.\n"
        f"- `data/seed/jan_aushadhi.csv`: representative sample of the PMBI product list "
        f"(janaushadhi.gov.in), download_date {JA_DOWNLOAD_DATE}. The real list is public; "
        "this sample mirrors its shape (generic, drug code, MRP). Replace with the official "
        "CSV for production, keeping its licence/attribution.\n"
        "- Synthetic prescriptions use **fake doctor and patient names only** (seeded); "
        "no real patient data is used anywhere.\n"
    )
    path.write_text(replace_section(text, marker, section), encoding="utf-8")


if __name__ == "__main__":
    main()
