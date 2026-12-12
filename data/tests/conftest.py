import sys
from pathlib import Path

# Make data/scripts importable (synthetic_s3), like running the generator does.
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
