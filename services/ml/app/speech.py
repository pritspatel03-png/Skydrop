"""S7-ML-01: English speech in (faster-whisper) and out (Piper). Audio lives only in memory."""

from __future__ import annotations

import io
import os
import wave
from functools import lru_cache

MAX_SECONDS = 30


class SpeechError(Exception):
    pass


class TooLong(SpeechError):
    pass


@lru_cache(maxsize=1)
def _whisper():
    from faster_whisper import WhisperModel

    return WhisperModel(os.environ.get("WHISPER_MODEL", "base.en"), device="cpu", compute_type="int8")


@lru_cache(maxsize=1)
def _voice():
    from piper import PiperVoice

    return PiperVoice.load(os.environ["PIPER_VOICE"])  # path to a .onnx voice file


def transcribe(audio: bytes) -> str:
    try:
        segments, info = _whisper().transcribe(io.BytesIO(audio), language="en", vad_filter=True)
        if info.duration > MAX_SECONDS + 0.5:
            raise TooLong
        return " ".join(s.text.strip() for s in segments).strip()
    except SpeechError:
        raise
    except Exception as exc:  # missing model, unreadable audio
        raise SpeechError(str(exc)) from exc


def speak(text: str) -> tuple[bytes, str] | None:
    """(audio, mime) or None when no voice is set up; the app then uses the phone's own voice."""
    if not os.environ.get("PIPER_VOICE"):
        return None
    try:
        buffer = io.BytesIO()
        with wave.open(buffer, "wb") as out:
            _voice().synthesize_wav(text, out)
        return buffer.getvalue(), "audio/wav"
    except Exception:  # a reply without sound is still a reply
        return None
