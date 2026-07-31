import os

from app.core.config import QDRANT_API_KEY, QDRANT_URL

_client = None


def _local_qdrant_host() -> str:
    return os.getenv("QDRANT_HOST", "localhost").strip()


def _local_qdrant_port() -> int:
    try:
        return int(os.getenv("QDRANT_PORT", "6333"))
    except ValueError:
        return 6333


def get_client():
    global _client

    if _client is None:
        from qdrant_client import QdrantClient

        if QDRANT_URL:
            _client = QdrantClient(
                url=QDRANT_URL,
                api_key=QDRANT_API_KEY or None,
            )
        else:
            _client = QdrantClient(
                host=_local_qdrant_host(),
                port=_local_qdrant_port(),
            )

    return _client
