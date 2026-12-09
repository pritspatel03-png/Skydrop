"""Optional Sentry error tracking (S2-DO-01). No-op unless SENTRY_DSN is set
and sentry-sdk is installed; phone numbers are masked before sending."""

import os
import re

_PHONE = re.compile(r"\+\d{7,15}")


def _mask(text: str) -> str:
    def repl(m):
        d = m.group(0)[1:]
        cc = max(0, len(d) - 10)  # 10-digit subscriber (true for +91/+1)
        return f"+{d[:cc]}{'*' * max(0, len(d) - cc - 4)}{d[-4:]}"

    return _PHONE.sub(repl, text)


def _scrub(event, _hint):
    try:
        import json

        return json.loads(_mask(json.dumps(event)))
    except Exception:
        return event


def init_sentry() -> None:
    dsn = os.environ.get("SENTRY_DSN")
    if not dsn:
        return
    try:
        import sentry_sdk
    except ImportError:
        return
    sentry_sdk.init(
        dsn=dsn,
        release=os.environ.get("SENTRY_RELEASE", "dev"),
        environment=os.environ.get("APP_ENV", "dev"),
        before_send=_scrub,
    )
