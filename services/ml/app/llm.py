"""One switchable LLM client. Speaks the OpenAI chat format, which Ollama also serves,
so LLM_PROVIDER=ollama (local, free) and a hosted provider use the same code."""

from __future__ import annotations

import json
import os
import urllib.request


class LLMUnavailable(Exception):
    pass


def model_name() -> str:
    return os.environ.get("LLM_MODEL", "qwen2.5:7b")


def chat(messages: list[dict], tools: list[dict] | None = None, timeout: float = 20) -> dict:
    """Returns the assistant message (may contain tool_calls)."""
    provider = os.environ.get("LLM_PROVIDER", "ollama")
    if provider == "rules":
        raise LLMUnavailable("LLM_PROVIDER=rules")
    base = os.environ.get("LLM_BASE_URL", "http://localhost:11434/v1").rstrip("/")
    body = {"model": model_name(), "messages": messages, "temperature": 0}
    if tools:
        body["tools"] = tools
    headers = {"Content-Type": "application/json"}
    if os.environ.get("LLM_API_KEY"):
        headers["Authorization"] = "Bearer " + os.environ["LLM_API_KEY"]
    try:
        request = urllib.request.Request(base + "/chat/completions", json.dumps(body).encode(), headers)
        with urllib.request.urlopen(request, timeout=timeout) as response:
            return json.load(response)["choices"][0]["message"]
    except (OSError, KeyError, IndexError, ValueError) as exc:
        raise LLMUnavailable(str(exc)) from exc
