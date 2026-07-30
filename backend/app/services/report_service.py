from __future__ import annotations

import json
from datetime import datetime, timezone
from typing import Any, Dict, List

from fastapi import HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.audit import Audit
from app.models.audit_finding import AuditFinding
from app.models.company import Company
from app.models.company_framework import CompanyFramework
from app.models.company_member import CompanyMember
from app.models.document import Document
from app.models.risk import Risk
from app.services.ai_service import generate_executive_summary
from app.services.compliance_score_service import calculate_company_score


class ReportService:
    """
    Database-backed reporting service.

    The public report routes use this class for executive, compliance,
    risk, and audit summaries.
    """

    def generate_executive_report(
        self,
        db: Session,
        current_user,
    ) -> Dict[str, Any]:
        company = self._get_primary_company(db, current_user)

        if company is None:
            return self._empty_report("executive")

        score = calculate_company_score(
            db=db,
            company_id=company.id,
        )

        company_report = generate_company_report(
            db=db,
            current_user=current_user,
            company_id=company.id,
        )

        return {
            "report_type": "executive",
            "generated_at": self._current_timestamp(),
            "organization": self._get_organization_summary(
                db=db,
                company=company,
            ),
            "summary": self._get_dashboard_metrics(
                db=db,
                company=company,
                score=score,
            ),
            "compliance": self._get_compliance_summary(
                db=db,
                company=company,
                score=score,
                company_report=company_report,
            ),
            "risks": self._get_risk_summary(
                db=db,
                company=company,
            ),
            "audits": self._get_audit_summary(
                db=db,
                company=company,
            ),
            "recent_activity": self._get_recent_activity(
                db=db,
                company=company,
            ),
        }

    def generate_compliance_report(
        self,
        db: Session,
        current_user,
    ) -> Dict[str, Any]:
        report = self.generate_executive_report(
            db=db,
            current_user=current_user,
        )

        return {
            "report_type": "compliance",
            "generated_at": report["generated_at"],
            "organization": report["organization"],
            "compliance": report["compliance"],
            "recent_activity": report["recent_activity"],
        }

    def generate_risk_report(
        self,
        db: Session,
        current_user,
    ) -> Dict[str, Any]:
        report = self.generate_executive_report(
            db=db,
            current_user=current_user,
        )

        return {
            "report_type": "risk",
            "generated_at": report["generated_at"],
            "organization": report["organization"],
            "risks": report["risks"],
            "recent_activity": report["recent_activity"],
        }

    def generate_audit_report(
        self,
        db: Session,
        current_user,
    ) -> Dict[str, Any]:
        report = self.generate_executive_report(
            db=db,
            current_user=current_user,
        )

        return {
            "report_type": "audit",
            "generated_at": report["generated_at"],
            "organization": report["organization"],
            "audits": report["audits"],
            "recent_activity": report["recent_activity"],
        }

    def _current_timestamp(self) -> str:
        return datetime.now(timezone.utc).isoformat()

    def _get_primary_company(
        self,
        db: Session,
        current_user,
    ) -> Company | None:
        return (
            db.query(Company)
            .filter(
                Company.owner_id == current_user.id,
            )
            .order_by(Company.id.asc())
            .first()
        )

    def _get_organization_summary(
        self,
        db: Session,
        company: Company,
    ) -> Dict[str, Any]:
        primary_framework = (
            db.query(CompanyFramework)
            .filter(
                CompanyFramework.company_id == company.id,
                CompanyFramework.status == "ACTIVE",
            )
            .join(CompanyFramework.framework)
            .order_by(
                CompanyFramework.is_primary.desc(),
                CompanyFramework.created_at.asc(),
            )
            .first()
        )

        employee_count = (
            db.query(CompanyMember)
            .filter(
                CompanyMember.company_id == company.id,
                CompanyMember.status == "ACTIVE",
            )
            .count()
        )

        return {
            "name": company.name,
            "industry": company.industry or "Not specified",
            "employees": employee_count,
            "primary_framework": (
                primary_framework.framework.name
                if primary_framework
                and primary_framework.framework
                else "Not assigned"
            ),
        }

    def _get_dashboard_metrics(
        self,
        db: Session,
        company: Company,
        score: Dict[str, Any],
    ) -> Dict[str, Any]:
        active_audits = (
            db.query(Audit)
            .filter(
                Audit.company_id == company.id,
                Audit.status.in_(("PLANNED", "IN_PROGRESS")),
            )
            .count()
        )

        open_findings = (
            db.query(AuditFinding)
            .join(Audit, Audit.id == AuditFinding.audit_id)
            .filter(
                Audit.company_id == company.id,
                AuditFinding.status.in_(("OPEN", "IN_PROGRESS")),
            )
            .count()
        )

        return {
            "compliance_score": score["overall_score"],
            "risk_score": score["risk_score"],
            "active_audits": active_audits,
            "open_findings": open_findings,
            "completed_controls": score["implemented_controls"],
            "pending_controls": max(
                score["total_controls"] - score["implemented_controls"],
                0,
            ),
        }

    def _get_compliance_summary(
        self,
        db: Session,
        company: Company,
        score: Dict[str, Any],
        company_report: Dict[str, Any],
    ) -> Dict[str, Any]:
        frameworks = []

        company_frameworks = (
            db.query(CompanyFramework)
            .filter(
                CompanyFramework.company_id == company.id,
                CompanyFramework.status == "ACTIVE",
            )
            .join(CompanyFramework.framework)
            .order_by(
                CompanyFramework.is_primary.desc(),
                CompanyFramework.created_at.asc(),
            )
            .all()
        )

        for company_framework in company_frameworks:
            total_controls = len(company_framework.company_controls)
            completed_controls = len(
                [
                    control
                    for control in company_framework.company_controls
                    if control.status == "COMPLIANT"
                ]
            )

            framework_score = (
                round((completed_controls / total_controls) * 100)
                if total_controls
                else 0
            )

            frameworks.append(
                {
                    "name": company_framework.framework.name,
                    "score": framework_score,
                    "status": (
                        "Healthy"
                        if framework_score >= 80
                        else (
                            "Needs Attention"
                            if framework_score >= 60
                            else "At Risk"
                        )
                    ),
                }
            )

        recommendation = (
            company_report.get("recommendations", [])[0]
            if company_report.get("recommendations")
            else "Continue monitoring evidence and control coverage."
        )

        return {
            "overall_status": (
                "Healthy"
                if score["overall_score"] >= 80
                else (
                    "Needs Attention"
                    if score["overall_score"] >= 60
                    else "At Risk"
                )
            ),
            "frameworks": frameworks,
            "gaps": max(
                score["total_controls"] - score["implemented_controls"],
                0,
            ),
            "recommendation": recommendation,
        }

    def _get_risk_summary(
        self,
        db: Session,
        company: Company,
    ) -> Dict[str, Any]:
        risks = (
            db.query(Risk)
            .filter(
                Risk.company_id == company.id,
            )
            .order_by(
                Risk.updated_at.desc(),
                Risk.created_at.desc(),
            )
            .all()
        )

        def count_by_severity(severity: str) -> int:
            return sum(
                1
                for risk in risks
                if risk.severity == severity
            )

        highest_risk = None
        highest_score = -1.0

        severity_weight = {
            "CRITICAL": 10.0,
            "HIGH": 8.0,
            "MEDIUM": 5.0,
            "LOW": 2.0,
        }

        for risk in risks:
            score = severity_weight.get(risk.severity, 1.0)

            if score > highest_score:
                highest_score = score
                highest_risk = risk

        return {
            "critical": count_by_severity("CRITICAL"),
            "high": count_by_severity("HIGH"),
            "medium": count_by_severity("MEDIUM"),
            "low": count_by_severity("LOW"),
            "highest_risk": {
                "title": (
                    highest_risk.title
                    if highest_risk
                    else "No risks recorded"
                ),
                "score": highest_score if highest_risk else 0,
                "owner": (
                    highest_risk.owner.full_name
                    if highest_risk and highest_risk.owner
                    else "Unassigned"
                ),
            },
        }

    def _get_audit_summary(
        self,
        db: Session,
        company: Company,
    ) -> Dict[str, Any]:
        audits = (
            db.query(Audit)
            .filter(
                Audit.company_id == company.id,
            )
            .all()
        )

        active = sum(
            1
            for audit in audits
            if audit.status in {"PLANNED", "IN_PROGRESS"}
        )
        scheduled = sum(
            1 for audit in audits if audit.status == "PLANNED"
        )
        completed = sum(
            1 for audit in audits if audit.status == "COMPLETED"
        )

        completed_dates = [
            audit.completed_date
            for audit in audits
            if audit.completed_date is not None
        ]
        scheduled_dates = [
            audit.scheduled_date
            for audit in audits
            if audit.scheduled_date is not None
        ]

        last_audit = (
            max(completed_dates).isoformat()
            if completed_dates
            else "N/A"
        )
        next_audit = (
            min(scheduled_dates).isoformat()
            if scheduled_dates
            else "N/A"
        )

        return {
            "active": active,
            "scheduled": scheduled,
            "completed": completed,
            "last_audit": last_audit,
            "next_audit": next_audit,
        }

    def _get_recent_activity(
        self,
        db: Session,
        company: Company,
    ) -> List[Dict[str, Any]]:
        events: list[tuple[datetime, str]] = []

        recent_documents = (
            db.query(Document)
            .filter(Document.company_id == company.id)
            .order_by(
                Document.uploaded_at.desc(),
                Document.id.desc(),
            )
            .limit(3)
            .all()
        )
        for document in recent_documents:
            if document.uploaded_at:
                events.append(
                    (
                        document.uploaded_at,
                        f"Document uploaded: {document.filename}",
                    )
                )

        recent_risks = (
            db.query(Risk)
            .filter(Risk.company_id == company.id)
            .order_by(
                Risk.updated_at.desc(),
                Risk.created_at.desc(),
            )
            .limit(2)
            .all()
        )
        for risk in recent_risks:
            timestamp = risk.updated_at or risk.created_at
            if timestamp:
                events.append(
                    (
                        timestamp,
                        f"Risk updated: {risk.title}",
                    )
                )

        recent_audits = (
            db.query(Audit)
            .filter(Audit.company_id == company.id)
            .order_by(
                Audit.updated_at.desc(),
                Audit.created_at.desc(),
            )
            .limit(2)
            .all()
        )
        for audit in recent_audits:
            timestamp = audit.updated_at or audit.created_at
            if timestamp:
                events.append(
                    (
                        timestamp,
                        f"Audit updated: {audit.title}",
                    )
                )

        events.sort(key=lambda item: item[0], reverse=True)

        return [
            {
                "time": self._format_relative_time(timestamp),
                "event": event,
            }
            for timestamp, event in events[:4]
        ]

    def _format_relative_time(
        self,
        timestamp: datetime,
    ) -> str:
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

    def _empty_report(self, report_type: str) -> Dict[str, Any]:
        return {
            "report_type": report_type,
            "generated_at": self._current_timestamp(),
            "organization": {
                "name": "No company selected",
                "industry": "Not specified",
                "employees": 0,
                "primary_framework": "Not assigned",
            },
            "summary": {
                "compliance_score": 0,
                "risk_score": 0,
                "active_audits": 0,
                "open_findings": 0,
                "completed_controls": 0,
                "pending_controls": 0,
            },
            "compliance": {
                "overall_status": "No data",
                "frameworks": [],
                "gaps": 0,
                "recommendation": "Create a company to begin reporting.",
            },
            "risks": {
                "critical": 0,
                "high": 0,
                "medium": 0,
                "low": 0,
                "highest_risk": {
                    "title": "No risks recorded",
                    "score": 0,
                    "owner": "Unassigned",
                },
            },
            "audits": {
                "active": 0,
                "scheduled": 0,
                "completed": 0,
                "last_audit": "N/A",
                "next_audit": "N/A",
            },
            "recent_activity": [],
        }


def generate_company_report(
    db: Session,
    current_user,
    company_id: int,
):
    company = (
        db.query(Company)
        .filter(
            Company.id == company_id,
            Company.owner_id == current_user.id,
        )
        .first()
    )

    if company is None:
        raise HTTPException(
            status_code=404,
            detail="Company not found",
        )

    score = calculate_company_score(
        db=db,
        company_id=company.id,
    )

    documents = score["documents"]

    recommendations = []

    for document in documents:
        if not document.compliance_analysis:
            continue

        try:
            analysis = json.loads(document.compliance_analysis)
            recommendations.extend(
                analysis.get("recommendations", [])
            )
        except Exception:
            pass

    recommendations = list(dict.fromkeys(recommendations))

    if not recommendations:
        recommendations = [
            "Verify pending evidence.",
            "Resolve all High Risk findings.",
            "Upload additional compliance documents.",
            "Complete missing framework controls.",
        ]

    try:
        executive_summary = generate_executive_summary(
            company_name=company.name,
            overall_score=score["overall_score"],
            total_documents=score["total_documents"],
            verified_evidence=score["verified_evidence"],
            pending_evidence=score["pending_evidence"],
            high_risk=score["high_risk"],
            medium_risk=score["medium_risk"],
            low_risk=score["low_risk"],
        )
    except Exception:
        executive_summary = (
            f"{company.name} currently has an overall compliance "
            f"score of {score['overall_score']}% "
            f"(Grade {score['grade']}). "
            f"The organization has "
            f"{score['verified_evidence']} verified evidence items "
            f"and {score['pending_evidence']} pending evidence items. "
            f"There are {score['high_risk']} High, "
            f"{score['medium_risk']} Medium and "
            f"{score['low_risk']} Low risks. "
            "Priority should be resolving High Risks and "
            "verifying pending evidence."
        )

    return {
        "company": company.name,
        "overall_score": score["overall_score"],
        "grade": score["grade"],
        "total_documents": score["total_documents"],
        "total_controls": score["total_controls"],
        "verified_evidence": score["verified_evidence"],
        "pending_evidence": score["pending_evidence"],
        "risks": {
            "high": score["high_risk"],
            "medium": score["medium_risk"],
            "low": score["low_risk"],
        },
        "score_breakdown": {
            "documents": score["documents_score"],
            "controls": score["controls_score"],
            "evidence": score["evidence_score"],
            "risk": score["risk_score"],
            "framework": score["framework_score"],
        },
        "recommendations": recommendations,
        "executive_summary": executive_summary,
    }
