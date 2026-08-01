import json
import math
from urllib import error, parse, request

from app.core.config import (
    EMBEDDING_DIMENSIONS,
    EMBEDDING_MODEL,
    GEMINI_API_KEY,
)


ALLOWED_TASK_TYPES = {
    "RETRIEVAL_DOCUMENT",
    "RETRIEVAL_QUERY",
    "QUESTION_ANSWERING",
}


def _normalize(values: list[float]) -> list[float]:
    magnitude = math.sqrt(
        sum(value * value for value in values)
    )

    if magnitude == 0:
        raise RuntimeError("Gemini returned an empty embedding.")

    return [value / magnitude for value in values]


def generate_embedding(
    text: str,
    *,
    task_type: str = "RETRIEVAL_DOCUMENT",
) -> list[float]:
    if not GEMINI_API_KEY:
        raise RuntimeError(
            "GEMINI_API_KEY is required for embeddings."
        )

    if task_type not in ALLOWED_TASK_TYPES:
        raise ValueError(f"Unsupported embedding task type: {task_type}")

    model = parse.quote(EMBEDDING_MODEL, safe="")
    url = (
        "https://generativelanguage.googleapis.com/"
        f"v1beta/models/{model}:embedContent"
    )
    payload = {
        "model": f"models/{EMBEDDING_MODEL}",
        "content": {
            "parts": [
                {
                    "text": text,
                }
            ]
        },
        "taskType": task_type,
        "outputDimensionality": EMBEDDING_DIMENSIONS,
    }
    api_request = request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": GEMINI_API_KEY,
        },
        method="POST",
    )

    try:
        with request.urlopen(api_request, timeout=20) as response:
            data = json.loads(response.read().decode("utf-8"))
    except error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="ignore")
        raise RuntimeError(
            f"Gemini embedding request failed ({exc.code}): {detail}"
        ) from exc
    except error.URLError as exc:
        raise RuntimeError(
            f"Gemini embedding request failed: {exc.reason}"
        ) from exc

    values = data.get("embedding", {}).get("values")

    if not isinstance(values, list):
        raise RuntimeError("Gemini returned an invalid embedding response.")

    embedding = [float(value) for value in values]

    if len(embedding) != EMBEDDING_DIMENSIONS:
        raise RuntimeError(
            "Gemini returned an unexpected embedding dimension: "
            f"{len(embedding)}"
        )

    return _normalize(embedding)
