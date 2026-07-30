from __future__ import annotations

import json
from urllib import request, error

from app.core.config import (
    BREVO_API_KEY,
    BREVO_SENDER_EMAIL,
    BREVO_SENDER_NAME,
)

BREVO_API_URL = "https://api.brevo.com/v3/smtp/email"


def _decode_http_error(exc: error.HTTPError) -> str:
    try:
        body = exc.read().decode("utf-8", errors="ignore")
    except Exception:
        body = ""

    return (
        f"Brevo email send failed "
        f"(status={exc.code}, reason={exc.reason}): {body}"
    )


def send_brevo_email(
    to_email: str,
    to_name: str,
    subject: str,
    html_content: str,
    text_content: str | None = None,
) -> None:
    if not BREVO_API_KEY or not BREVO_SENDER_EMAIL:
        raise RuntimeError(
            "BREVO_API_KEY and BREVO_SENDER_EMAIL must be set."
        )

    payload: dict[str, object] = {
        "sender": {
            "email": BREVO_SENDER_EMAIL,
            "name": BREVO_SENDER_NAME,
        },
        "to": [
            {
                "email": to_email,
                "name": to_name,
            }
        ],
        "subject": subject,
        "htmlContent": html_content,
    }

    if text_content:
        payload["textContent"] = text_content

    req = request.Request(
        BREVO_API_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "accept": "application/json",
            "content-type": "application/json",
            "api-key": BREVO_API_KEY,
        },
        method="POST",
    )

    try:
        with request.urlopen(req, timeout=20) as response:
            response.read()
            print(
                f"Brevo email sent to {to_email} "
                f"with status {response.status}"
            )
    except error.HTTPError as exc:
        raise RuntimeError(_decode_http_error(exc)) from exc
