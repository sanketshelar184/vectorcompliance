from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.chat_conversation import ChatConversation
from app.models.chat_message import ChatMessage
from app.models.company import Company
from app.models.company_member import CompanyMember
from app.models.document import Document
from app.models.report_export import ReportExport
from app.models.user import User

PLAN_LIMITS: dict[str, dict[str, Any]] = {
    "free": {
        "workspaces": 1,
        "seats": 1,
        "documents_per_month": 25,
        "ai_messages_per_month": 25,
        "exports_per_month": 3,
        "history_days": 30,
        "scheduled_reports": False,
        "integrations": False,
        "sso": False,
    },
    "starter": {
        "workspaces": 1,
        "seats": 3,
        "documents_per_month": 200,
        "ai_messages_per_month": 200,
        "exports_per_month": 50,
        "history_days": 90,
        "scheduled_reports": False,
        "integrations": False,
        "sso": False,
    },
    "pro": {
        "workspaces": 3,
        "seats": 10,
        "documents_per_month": "unlimited",
        "ai_messages_per_month": 1000,
        "exports_per_month": "unlimited",
        "history_days": 365,
        "scheduled_reports": True,
        "integrations": True,
        "sso": False,
    },
    "enterprise": {
        "workspaces": "unlimited",
        "seats": "unlimited",
        "documents_per_month": "unlimited",
        "ai_messages_per_month": "unlimited",
        "exports_per_month": "unlimited",
        "history_days": 3650,
        "scheduled_reports": True,
        "integrations": True,
        "sso": True,
    },
}

PLAN_LABELS = {
    "free": "Free",
    "starter": "Starter",
    "pro": "Pro",
    "enterprise": "Enterprise",
}


class PlanFeatureError(Exception):
    def __init__(self, feature_name: str, plan_tier: str | None):
        self.feature_name = feature_name
        self.plan_tier = normalize_plan_tier(plan_tier)
        super().__init__(
            f"Your {get_plan_label(plan_tier)} plan does not include {feature_name}."
        )


def normalize_plan_tier(value: str | None) -> str:
    if not value:
        return "free"

    plan_key = value.strip().lower()

    if plan_key in PLAN_LIMITS:
        return plan_key

    return "free"


def get_plan_limits(plan_tier: str | None) -> dict[str, Any]:
    return PLAN_LIMITS[normalize_plan_tier(plan_tier)]


def get_plan_label(plan_tier: str | None) -> str:
    return PLAN_LABELS.get(normalize_plan_tier(plan_tier), "Free")


def has_plan_feature(
    plan_tier: str | None,
    feature_name: str,
) -> bool:
    limits = get_plan_limits(plan_tier)
    return bool(limits.get(feature_name, False))


def require_plan_feature(
    plan_tier: str | None,
    feature_name: str,
    friendly_name: str,
) -> None:
    if has_plan_feature(plan_tier, feature_name):
        return

    raise PlanFeatureError(friendly_name, plan_tier)


def month_start(now: datetime | None = None) -> datetime:
    current = now or datetime.now(timezone.utc)

    return current.replace(
        day=1,
        hour=0,
        minute=0,
        second=0,
        microsecond=0,
    )


def _ensure_allowed(
    allowed: int | str,
    used: int,
    plan_tier: str | None,
    resource_name: str,
) -> None:
    if allowed == "unlimited":
        return

    if used < int(allowed):
        return

    plan_label = get_plan_label(plan_tier)

    raise HTTPException(
        status_code=403,
        detail=(
            f"Your {plan_label} plan allows {allowed} "
            f"{resource_name}. Upgrade to continue."
        ),
    )


def count_owned_companies(
    db: Session,
    current_user: User,
) -> int:
    return (
        db.query(Company)
        .filter(
            Company.owner_id == current_user.id,
        )
        .count()
    )


def enforce_workspace_limit(
    db: Session,
    current_user: User,
) -> None:
    limits = get_plan_limits(current_user.plan_tier)

    _ensure_allowed(
        allowed=limits["workspaces"],
        used=count_owned_companies(db, current_user),
        plan_tier=current_user.plan_tier,
        resource_name="workspaces",
    )


def count_company_members(
    db: Session,
    company_id: int,
) -> int:
    return (
        db.query(CompanyMember)
        .filter(
            CompanyMember.company_id == company_id,
            CompanyMember.status == "ACTIVE",
        )
        .count()
    )


def enforce_seat_limit(
    db: Session,
    current_user: User,
    company_id: int,
) -> None:
    limits = get_plan_limits(current_user.plan_tier)

    _ensure_allowed(
        allowed=limits["seats"],
        used=count_company_members(db, company_id),
        plan_tier=current_user.plan_tier,
        resource_name="team seats",
    )


def count_monthly_documents(
    db: Session,
    current_user: User,
) -> int:
    start = month_start()

    return (
        db.query(Document)
        .join(
            Company,
            Company.id == Document.company_id,
        )
        .filter(
            Company.owner_id == current_user.id,
            Document.uploaded_at >= start,
        )
        .count()
    )


def enforce_document_limit(
    db: Session,
    current_user: User,
) -> None:
    limits = get_plan_limits(current_user.plan_tier)

    _ensure_allowed(
        allowed=limits["documents_per_month"],
        used=count_monthly_documents(db, current_user),
        plan_tier=current_user.plan_tier,
        resource_name="documents per month",
    )


def count_monthly_ai_messages(
    db: Session,
    current_user: User,
) -> int:
    start = month_start()

    return (
        db.query(ChatMessage)
        .join(
            ChatConversation,
            ChatConversation.id == ChatMessage.conversation_id,
        )
        .filter(
            ChatConversation.user_id == current_user.id,
            ChatMessage.role == "user",
            ChatMessage.created_at >= start,
        )
        .count()
    )


def enforce_ai_message_limit(
    db: Session,
    current_user: User,
) -> None:
    limits = get_plan_limits(current_user.plan_tier)

    _ensure_allowed(
        allowed=limits["ai_messages_per_month"],
        used=count_monthly_ai_messages(db, current_user),
        plan_tier=current_user.plan_tier,
        resource_name="AI messages per month",
    )


def count_monthly_exports(
    db: Session,
    current_user: User,
) -> int:
    start = month_start()

    return (
        db.query(ReportExport)
        .filter(
            ReportExport.user_id == current_user.id,
            ReportExport.created_at >= start,
        )
        .count()
    )


def enforce_export_limit(
    db: Session,
    current_user: User,
) -> None:
    limits = get_plan_limits(current_user.plan_tier)

    _ensure_allowed(
        allowed=limits["exports_per_month"],
        used=count_monthly_exports(db, current_user),
        plan_tier=current_user.plan_tier,
        resource_name="exports per month",
    )


def record_export(
    db: Session,
    current_user: User,
    company_id: int,
    report_type: str,
) -> ReportExport:
    export = ReportExport(
        user_id=current_user.id,
        company_id=company_id,
        report_type=report_type,
    )

    db.add(export)
    db.commit()
    db.refresh(export)

    return export


def get_history_cutoff(
    current_user: User,
) -> datetime:
    limits = get_plan_limits(current_user.plan_tier)

    return datetime.now(timezone.utc) - (
        timedelta_days(limits["history_days"])
    )


def timedelta_days(days: int):
    from datetime import timedelta

    return timedelta(days=days)
