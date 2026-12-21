"""S7-ML-01: word error rate per condition. Run from the repo root: python ml/eval/speech.py
Uses data/eval/speech/{file}.wav + transcripts.csv (file,text,accent,condition) when the team has
recorded them; otherwise it speaks the phrases with Piper (PIPER_VOICE) and labels the result synthetic."""

import csv
import io
import pathlib
import random
import re
import sys
import time
import wave
from collections import defaultdict

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "services" / "ml"))

from app import speech  # noqa: E402

PHRASES = """add two strips of paracetamol
order five ORS sachets
I need a digital thermometer
send baby diapers medium
same as last month
where is my order
remove the soap from my cart
get me vitamin C tablets
one hand sanitizer please
I want a gauze roll
three adhesive bandages
add face masks
two crepe bandages
repeat my last order
order toilet soap
add diaper rash cream
send me baby soap
I need cetirizine
talk to the pharmacist
add one more thermometer
take out the bandages
order paracetamol and ORS
my usual order please
two hand sanitizers
add sanitizer and masks
what is the status of my order
send vitamin C and soap
five face masks please
one gauze roll and tape
reorder everything from last time""".splitlines()


def words(text: str) -> list[str]:
    spelled = dict(zip("1 2 3 4 5".split(), "one two three four five".split()))
    return [spelled.get(w, w) for w in re.findall(r"[a-z0-9]+", text.lower())]


def errors(ref: list[str], hyp: list[str]) -> int:
    row = list(range(len(hyp) + 1))
    for i, r in enumerate(ref, 1):
        previous, row[0] = row[0], i
        for j, h in enumerate(hyp, 1):
            previous, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, previous + (r != h))
    return row[-1]


def with_noise(wav: bytes, level: int) -> bytes:
    rng = random.Random(42)
    with wave.open(io.BytesIO(wav)) as src:
        params, frames = src.getparams(), src.readframes(src.getnframes())
    out = bytearray()
    for i in range(0, len(frames), 2):
        sample = int.from_bytes(frames[i : i + 2], "little", signed=True) + int(rng.gauss(0, level))
        out += max(-32768, min(32767, sample)).to_bytes(2, "little", signed=True)
    buffer = io.BytesIO()
    with wave.open(buffer, "wb") as dst:
        dst.setparams(params)
        dst.writeframes(bytes(out))
    return buffer.getvalue()


def samples():
    folder = ROOT / "data" / "eval" / "speech"
    if (folder / "transcripts.csv").exists():
        for row in csv.DictReader(open(folder / "transcripts.csv", encoding="utf-8")):
            yield (row["accent"], row["condition"]), row["text"], (folder / row["file"]).read_bytes(), False
        return
    for text in PHRASES:
        spoken = speech.speak(text)
        if not spoken:
            raise SystemExit("Set PIPER_VOICE to a .onnx voice, or add team recordings to data/eval/speech/")
        yield ("synthetic voice", "clean"), text, spoken[0], True
        yield ("synthetic voice", "added noise"), text, with_noise(spoken[0], 900), True


def main() -> None:
    totals = defaultdict(lambda: [0, 0, 0])
    slowest, synthetic = 0.0, False
    warm = speech.speak("hello")  # model loading is a start-up cost, not part of a round trip
    if warm:
        speech.transcribe(warm[0])
    for key, text, audio, synthetic in samples():
        began = time.perf_counter()
        heard = speech.transcribe(audio)
        speech.speak(heard or "sorry")
        slowest = max(slowest, time.perf_counter() - began)
        totals[key][0] += errors(words(text), words(heard))
        totals[key][1] += len(words(text))
        totals[key][2] += 1
    report = ["# Speech eval (S7-ML-01)", ""]
    if synthetic:
        report += ["**Synthetic speech from Piper, not people.** It shows the pipeline works; it says nothing",
                   "about Indian or Canadian accents. Record the team phrases to get the real figures.", ""]
    report += ["| Accent | Condition | Phrases | WER |", "| --- | --- | --- | --- |"]
    report += [f"| {a} | {c} | {n} | {100 * e / w:.1f}% |" for (a, c), (e, w, n) in sorted(totals.items())]
    report += ["", f"Slowest speech to text to speech on the developer laptop (not staging): {slowest:.1f} s."]
    (ROOT / "ml" / "reports" / "speech.md").write_text("\n".join(report) + "\n", encoding="utf-8")
    print("\n".join(report))


if __name__ == "__main__":
    main()
