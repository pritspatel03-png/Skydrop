from pathlib import Path
from time import perf_counter
import json
from rapidocr_onnxruntime import RapidOCR

engine = RapidOCR(intra_op_num_threads=3, inter_op_num_threads=1)
folder = Path("cache/rx_ocr")
folder.mkdir(exist_ok=True, parents=True)
for path in sorted(Path("data/prescriptions/images").glob("*.jpg")):
    dest = folder / (path.stem + ".json")
    if dest.exists():
        continue
    start = perf_counter()
    rows, _ = engine(str(path))
    dest.write_text(
        json.dumps(
            dict(seconds=perf_counter() - start, lines=[r[1:] for r in rows or []])
        )
    )
