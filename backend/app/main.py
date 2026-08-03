from fastapi import FastAPI
from fastapi import Request
from app.api.company_member import (
    router as company_member_router,
)
from app.db.database import Base, engine
from app.api.auth import router as auth_router
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.api.chat import router as chat_router
from app.api.company import router as company_router
from app.api.document import router as document_router
from app.api.framework import router as framework_router
from fastapi import Depends
from app.api.audit import router as audit_router
from app.api.risk import router as risk_router
import app.models
from app.models.document_chunk import DocumentChunk
from app.api.chat import router as chat_router
from app.api.dashboard import router as dashboard_router
import os

from fastapi.middleware.cors import CORSMiddleware
from app.api import dashboard
from app.api.report_routes import router as report_router
from app.api.company_control import router as company_control_router
from app.api.evidence import router as evidence_router
from app.api.analytics_routes import router as analytics_router
from app.api.compliance_officer import (
    router as compliance_officer_router,
)
from app.api.task import router as task_router
from app.api.remediation import router as remediation_router
from app.api.notification import router as notification_router
from app.api.search import router as search_router
from app.api.billing import router as billing_router
from app.api.owner import router as owner_router
from sqlalchemy import inspect, text
from sqlalchemy.exc import SQLAlchemyError
import logging
import time
from app.core.config import ALLOWED_ORIGINS, FRONTEND_ORIGINS, FRONTEND_URL
from app.services.storage_service import (
    is_cloud_storage_enabled,
    storage_bucket,
    storage_endpoint_url,
    storage_provider,
    validate_cloud_storage_configuration,
)

logger = logging.getLogger(__name__)

def _safe_init_db() -> None:
    try:
        Base.metadata.create_all(bind=engine)
    except SQLAlchemyError as exc:
        logger.warning("Skipping database table creation during startup: %s", exc)


def ensure_plan_tier_column() -> None:
    try:
        inspector = inspect(engine)
        columns = [column["name"] for column in inspector.get_columns("users")]
    except SQLAlchemyError as exc:
        logger.warning("Skipping plan_tier migration during startup: %s", exc)
        return

    if "plan_tier" in columns:
        return

    with engine.begin() as connection:
        connection.execute(
            text(
                "ALTER TABLE users ADD COLUMN plan_tier VARCHAR NOT NULL DEFAULT 'free'"
            )
        )


ensure_plan_tier_column()


def ensure_user_verification_columns() -> None:
    try:
        inspector = inspect(engine)
        columns = [column["name"] for column in inspector.get_columns("users")]
    except SQLAlchemyError as exc:
        logger.warning("Skipping user verification migration during startup: %s", exc)
        return

    with engine.begin() as connection:
        if "account_role" not in columns:
            connection.execute(
                text(
                    "ALTER TABLE users ADD COLUMN account_role VARCHAR NOT NULL DEFAULT 'USER'"
                )
            )

        if "is_owner" not in columns:
            connection.execute(
                text(
                    "ALTER TABLE users ADD COLUMN is_owner BOOLEAN NOT NULL DEFAULT FALSE"
                )
            )

        if "email_verified" not in columns:
            connection.execute(
                text(
                    "ALTER TABLE users ADD COLUMN email_verified BOOLEAN NOT NULL DEFAULT FALSE"
                )
            )

        if "email_verification_token" not in columns:
            connection.execute(
                text(
                    "ALTER TABLE users ADD COLUMN email_verification_token VARCHAR NULL"
                )
            )

        if "email_verification_token_expires_at" not in columns:
            connection.execute(
                text(
                    "ALTER TABLE users ADD COLUMN email_verification_token_expires_at TIMESTAMP WITH TIME ZONE NULL"
                )
            )

        if "password_reset_token" not in columns:
            connection.execute(
                text(
                    "ALTER TABLE users ADD COLUMN password_reset_token VARCHAR NULL"
                )
            )

        if "password_reset_token_expires_at" not in columns:
            connection.execute(
                text(
                    "ALTER TABLE users ADD COLUMN password_reset_token_expires_at TIMESTAMP WITH TIME ZONE NULL"
                )
            )


ensure_user_verification_columns()


def ensure_team_invites_table() -> None:
    try:
        inspector = inspect(engine)
        if "team_invites" in inspector.get_table_names():
            return

        from app.models.team_invite import TeamInvite  # noqa: F401

        Base.metadata.create_all(bind=engine, tables=[TeamInvite.__table__])
    except SQLAlchemyError as exc:
        logger.warning("Skipping team_invites migration during startup: %s", exc)


ensure_team_invites_table()


def ensure_company_settings_columns() -> None:
    try:
        inspector = inspect(engine)
        columns = [column["name"] for column in inspector.get_columns("companies")]
    except SQLAlchemyError as exc:
        logger.warning("Skipping company settings migration during startup: %s", exc)
        return

    with engine.begin() as connection:
        if "ai_analysis_enabled" not in columns:
            connection.execute(
                text(
                    "ALTER TABLE companies ADD COLUMN ai_analysis_enabled BOOLEAN NOT NULL DEFAULT TRUE"
                )
            )

        if "auto_analysis_enabled" not in columns:
            connection.execute(
                text(
                    "ALTER TABLE companies ADD COLUMN auto_analysis_enabled BOOLEAN NOT NULL DEFAULT TRUE"
                )
            )

        if "email_notifications_enabled" not in columns:
            connection.execute(
                text(
                    "ALTER TABLE companies ADD COLUMN email_notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE"
                )
            )

        if "weekly_reports_enabled" not in columns:
            connection.execute(
                text(
                    "ALTER TABLE companies ADD COLUMN weekly_reports_enabled BOOLEAN NOT NULL DEFAULT FALSE"
                )
            )


ensure_company_settings_columns()
_safe_init_db()

# Create FastAPI app
app = FastAPI(
    title="VectorCompliance API",
    version="1.0.0",
)

@app.middleware("http")
async def request_logging_middleware(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    duration_ms = round((time.perf_counter() - start) * 1000, 2)
    logger.info(
        "%s %s %s %.2fms",
        request.method,
        request.url.path,
        response.status_code,
        duration_ms,
    )
    return response

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(
        dict.fromkeys(
            [
                *ALLOWED_ORIGINS,
                *FRONTEND_ORIGINS,
                FRONTEND_URL,
            ]
        )
    ),
    allow_origin_regex=(
        os.getenv("FRONTEND_ORIGIN_REGEX")
        or r"https?://(localhost|127\.0\.0\.1)(:\d+)?$|https?://192\.168\.\d+\.\d+:\d+$"
    ),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(auth_router)
app.include_router(company_router)
app.include_router(document_router)
app.include_router(chat_router)
app.include_router(dashboard_router)
app.include_router(report_router)
app.include_router(framework_router)
app.include_router(company_control_router)
app.include_router(evidence_router)
app.include_router(
    analytics_router
)
app.include_router(
    company_member_router
)
app.include_router(search_router)
app.include_router(risk_router)
app.include_router(audit_router)
app.include_router(remediation_router)
app.include_router(
    compliance_officer_router
)
app.include_router(task_router)
app.include_router(notification_router)
app.include_router(billing_router)
app.include_router(owner_router)

@app.get("/")
def root():
    return {
        "status": "running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "VectorCompliance API",
        "environment": os.getenv("ENVIRONMENT", "development"),
    }


@app.get("/health/storage")
def storage_health():
    provider = storage_provider()
    payload = {
        "provider": provider,
        "cloud_enabled": is_cloud_storage_enabled(),
    }

    if is_cloud_storage_enabled():
        try:
            validate_cloud_storage_configuration()
            payload["bucket"] = storage_bucket()
            payload["endpoint_url"] = storage_endpoint_url()
            payload["configured"] = True
        except ValueError as exc:
            payload["configured"] = False
            payload["error"] = str(exc)

    return payload
    
@app.get("/me")
def me(
    current_user: User = Depends(get_current_user)
):
    return {
        "id": current_user.id,
        "name": current_user.full_name,
        "email": current_user.email
    }    
    
    
