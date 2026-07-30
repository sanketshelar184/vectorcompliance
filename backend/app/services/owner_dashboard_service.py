from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.constants import EvidenceStatus
from app.models.audit import Audit
from app.models.company import Company
from app.models.company_framework import CompanyFramework
from app.models.company_member import CompanyMember
from app.models.company_control import CompanyControl
from app.models.document import Document
from app.models.evidence import Evidence
from app.models.notification import Notification
from app.models.report_export import ReportExport
from app.models.risk import Risk
from app.models.task import Task
from app.models.user import User


def get_owner_dashboard_insights(
    db: Session,
    owner_id: int,
) -> dict:
    companies = (
        db.query(Company)
        .filter(Company.owner_id == owner_id)
        .order_by(Company.name.asc())
        .all()
    )
    company_ids = [company.id for company in companies]

    owned_documents = (
        db.query(Document)
        .join(Company, Company.id == Document.company_id)
        .filter(Company.owner_id == owner_id)
        .all()
    )
    owned_risks = (
        db.query(Risk)
        .join(Company, Company.id == Risk.company_id)
        .filter(Company.owner_id == owner_id)
        .all()
    )
    owned_audits = (
        db.query(Audit)
        .join(Company, Company.id == Audit.company_id)
        .filter(Company.owner_id == owner_id)
        .all()
    )
    owned_tasks = (
        db.query(Task)
        .join(Company, Company.id == Task.company_id)
        .filter(Company.owner_id == owner_id)
        .all()
    )
    owned_notifications = (
        db.query(Notification)
        .join(Company, Company.id == Notification.company_id)
        .filter(Company.owner_id == owner_id)
        .all()
    )
    owned_exports = (
        db.query(ReportExport)
        .join(Company, Company.id == ReportExport.company_id)
        .filter(Company.owner_id == owner_id)
        .all()
    )
    owned_evidence = (
        db.query(Evidence)
        .join(CompanyControl, CompanyControl.id == Evidence.company_control_id)
        .join(CompanyFramework, CompanyFramework.id == CompanyControl.company_framework_id)
        .join(Company, Company.id == CompanyFramework.company_id)
        .filter(Company.owner_id == owner_id)
        .all()
    )

    status = {
        "risks": {
            "total": len(owned_risks),
            "open": sum(1 for risk in owned_risks if risk.status == "OPEN"),
            "in_progress": sum(1 for risk in owned_risks if risk.status == "IN_PROGRESS"),
            "completed": sum(1 for risk in owned_risks if risk.status in {"MITIGATED", "CLOSED"}),
        },
        "audits": {
            "total": len(owned_audits),
            "open": sum(1 for audit in owned_audits if audit.status in {"PLANNED", "IN_PROGRESS"}),
            "in_progress": sum(1 for audit in owned_audits if audit.status == "IN_PROGRESS"),
            "completed": sum(1 for audit in owned_audits if audit.status == "COMPLETED"),
        },
        "evidence": {
            "total": len(owned_evidence),
            "pending": sum(1 for evidence in owned_evidence if evidence.status == EvidenceStatus.PENDING.value),
            "verified": sum(1 for evidence in owned_evidence if evidence.status == EvidenceStatus.VERIFIED.value),
            "rejected": sum(1 for evidence in owned_evidence if evidence.status == EvidenceStatus.REJECTED.value),
        },
        "tasks": {
            "total": len(owned_tasks),
            "open": sum(1 for task in owned_tasks if task.status == "OPEN"),
            "in_progress": sum(1 for task in owned_tasks if task.status == "IN_PROGRESS"),
            "completed": sum(1 for task in owned_tasks if task.status == "DONE"),
        },
    }

    metrics = [
        {
            "label": "Companies",
            "value": str(len(companies)),
            "detail": "Owned accounts",
        },
        {
            "label": "Documents",
            "value": str(len(owned_documents)),
            "detail": "Uploaded across owned companies",
        },
        {
            "label": "Members",
            "value": str(
                db.query(func.count(CompanyMember.id))
                .join(Company, Company.id == CompanyMember.company_id)
                .filter(Company.owner_id == owner_id)
                .scalar()
                or 0
            ),
            "detail": "Active memberships",
        },
        {
            "label": "Open risks",
            "value": str(status["risks"]["open"] + status["risks"]["in_progress"]),
            "detail": "Needs attention",
        },
        {
            "label": "Pending evidence",
            "value": str(status["evidence"]["pending"]),
            "detail": "Awaiting verification",
        },
        {
            "label": "Active audits",
            "value": str(status["audits"]["open"]),
            "detail": "In progress or planned",
        },
        {
            "label": "Open tasks",
            "value": str(status["tasks"]["open"] + status["tasks"]["in_progress"]),
            "detail": "Remediation queue",
        },
        {
            "label": "Reports exported",
            "value": str(len(owned_exports)),
            "detail": "Generated by your account",
        },
    ]

    top_companies = []
    for company in companies:
        docs = [doc for doc in owned_documents if doc.company_id == company.id]
        risks = [risk for risk in owned_risks if risk.company_id == company.id]
        audits = [audit for audit in owned_audits if audit.company_id == company.id]
        scores = [doc.compliance_score for doc in docs if doc.compliance_score is not None]
        avg_score = round(sum(scores) / len(scores)) if scores else 0

        top_companies.append(
            {
                "id": company.id,
                "name": company.name,
                "company_size": company.company_size,
                "industry": company.industry,
                "documents": len(docs),
                "risks": len(risks),
                "audits": len(audits),
                "average_score": avg_score,
            }
        )

    recent_activity = _get_recent_activity(
        documents=owned_documents,
        risks=owned_risks,
        audits=owned_audits,
        tasks=owned_tasks,
        notifications=owned_notifications,
        exports=owned_exports,
    )

    health = [
        {
            "label": "Verified evidence rate",
            "value": _percent(status["evidence"]["verified"], status["evidence"]["total"]),
        },
        {
            "label": "Risk closure rate",
            "value": _percent(status["risks"]["completed"], status["risks"]["total"]),
        },
        {
            "label": "Audit completion rate",
            "value": _percent(status["audits"]["completed"], status["audits"]["total"]),
        },
        {
            "label": "Task completion rate",
            "value": _percent(status["tasks"]["completed"], status["tasks"]["total"]),
        },
    ]

    return {
        "metrics": metrics,
        "companies": top_companies,
        "status": status,
        "recent_activity": recent_activity,
        "health": health,
    }


def _percent(completed: int, total: int) -> str:
    if total <= 0:
        return "0%"
    return f"{round((completed / total) * 100)}%"


def _get_recent_activity(
    documents: list[Document],
    risks: list[Risk],
    audits: list[Audit],
    tasks: list[Task],
    notifications: list[Notification],
    exports: list[ReportExport],
) -> list[dict[str, str]]:
    events: list[tuple[datetime, str]] = []

    for document in sorted(documents, key=lambda item: item.uploaded_at or datetime.now(timezone.utc), reverse=True)[:5]:
        if document.uploaded_at:
            events.append((document.uploaded_at, f"Document uploaded: {document.filename}"))

    for risk in sorted(risks, key=lambda item: item.updated_at or item.created_at, reverse=True)[:5]:
        timestamp = risk.updated_at or risk.created_at
        if timestamp:
            events.append((timestamp, f"Risk updated: {risk.title}"))

    for audit in sorted(audits, key=lambda item: item.updated_at or item.created_at, reverse=True)[:5]:
        timestamp = audit.updated_at or audit.created_at
        if timestamp:
            events.append((timestamp, f"Audit updated: {audit.title}"))

    for task in sorted(tasks, key=lambda item: item.created_at or datetime.now(timezone.utc), reverse=True)[:5]:
        if task.created_at:
            events.append((task.created_at, f"Task created: {task.title}"))

    for notification in sorted(notifications, key=lambda item: item.created_at or datetime.now(timezone.utc), reverse=True)[:5]:
        if notification.created_at:
            prefix = "Read" if notification.is_read else "Unread"
            events.append((notification.created_at, f"{prefix} notification: {notification.title}"))

    for export in sorted(exports, key=lambda item: item.created_at or datetime.now(timezone.utc), reverse=True)[:5]:
        if export.created_at:
            events.append((export.created_at, f"Report exported: {export.report_type}"))

    events.sort(key=lambda item: item[0], reverse=True)

    return [
        {
            "time": _relative_time(timestamp),
            "event": event,
        }
        for timestamp, event in events[:8]
    ]


def _relative_time(timestamp: datetime) -> str:
    if timestamp.tzinfo is None:
        timestamp = timestamp.replace(tzinfo=timezone.utc)

    now = datetime.now(timezone.utc)
    delta = now - timestamp
    seconds = max(int(delta.total_seconds()), 0)

    if seconds < 60:
        return "Just now"

    minutes = seconds // 60
    if minutes < 60:
        return f"{minutes} minutes ago"

    hours = minutes // 60
    if hours < 24:
        return f"{hours} hours ago"

    days = hours // 24
    if days == 1:
        return "Yesterday"

    return f"{days} days ago"
