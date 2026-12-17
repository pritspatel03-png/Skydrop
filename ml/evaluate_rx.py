from pathlib import Path
import json
import sys

sys.path.insert(0, "services/ml/app")
from rx import parse_lines, norm

stats = {True: [0, 0, 0], False: [0, 0, 0]}
times = []
for path in Path("cache/rx_ocr").glob("*.json"):
    gt = json.loads(
        (Path("data/prescriptions/ground_truth") / path.name).read_text(encoding="utf8")
    )
    ocr = json.loads(path.read_text())
    times.append(ocr["seconds"])
    result = parse_lines(ocr["lines"])
    counts = stats[gt["handwritten"]]
    for i, m in enumerate(gt["medicines"], 1):
        counts[0] += 1
        row = next(
            (v for v in result["items"] + result["blocked"] if v["line_no"] == i), None
        )
        if (
            row
            and row["matched"]
            and all(norm(m[k]) == norm(row["matched"][k]) for k in ("salt", "strength"))
        ):
            counts[1] += 1
        if any(m["name"] + " " + m["strength"] in line for line, _ in ocr["lines"]):
            counts[2] += 1
report = f"""# Prescription OCR on {len(times)} synthetic images

RapidOCR with PP-OCR and strength-constrained RapidFuzz matching.
Score by line number, salt and strength. Missing lines count as errors.
The baseline requires a literal medicine name and strength in OCR text.

| Style | Lines | Match | Exact baseline |
| --- | ---: | ---: | ---: |
"""
for style, (total, hits, baseline) in stats.items():
    if total:
        report += (
            f"| {'Handwritten' if style else 'Printed'} | {total} | {100 * hits / total:.1f}% | {100 * baseline / total:.1f}% |"
            + chr(10)
        )
report += (
    f"\nSlowest OCR was {max(times):.2f} s. Every result requires pharmacist review.\n"
)
print(report)
Path("ml/reports/rx.md").write_text(report)
