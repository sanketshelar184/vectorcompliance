import logging
import os

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base
from sqlalchemy.orm import sessionmaker

from app.core.config import (
    DATABASE_SSLMODE,
    DATABASE_URL,
    ENVIRONMENT,
    SQLITE_DATABASE_URL,
)

logger = logging.getLogger(__name__)


def _build_engine(url: str):
    if url.startswith("sqlite"):
        return create_engine(
            url,
            connect_args={"check_same_thread": False},
        )

    connect_args = {}
    if DATABASE_SSLMODE:
        connect_args["sslmode"] = DATABASE_SSLMODE

    return create_engine(
        url,
        connect_args=connect_args,
        pool_pre_ping=True,
        pool_recycle=300,
    )


def _select_database_url() -> str:
    use_local_sqlite = os.getenv("USE_LOCAL_SQLITE", "").strip().lower() in {
        "1",
        "true",
        "yes",
        "on",
    }

    if ENVIRONMENT == "development" and (use_local_sqlite or not DATABASE_URL):
        logger.info(
            "Development environment using local SQLite at %s",
            SQLITE_DATABASE_URL,
        )
        return SQLITE_DATABASE_URL

    if not DATABASE_URL:
        raise RuntimeError(
            "DATABASE_URL is required when ENVIRONMENT is not development."
        )

    if ENVIRONMENT not in {"production", "staging", "development"}:
        logger.warning(
            "Unknown ENVIRONMENT=%s; using DATABASE_URL directly.",
            ENVIRONMENT,
        )

    return DATABASE_URL

engine = _build_engine(_select_database_url())

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
