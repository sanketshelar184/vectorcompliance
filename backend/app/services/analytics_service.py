from datetime import datetime, timedelta, timezone
from sqlalchemy import case, func
from sqlalchemy.orm import Session

from app.models.company import Company
from app.models.company_framework import CompanyFramework
from app.models.company_control import CompanyControl
from app.models.framework import Framework
from app.models.document import Document
from app.models.evidence import Evidence
from app.models.risk import Risk
from app.core.constants import EvidenceStatus


def get_company_analytics(
    db: Session,
    current_user,
    company_id: int,
):
    """
    Returns analytics data for the dashboard.
    """

    company = (
        db.query(Company)
        .filter(
            Company.id == company_id,
            Company.owner_id == current_user.id,
        )
        .first()
    )

    if company is None:
        raise ValueError("Company not found")

    # -----------------------------
    # Documents
    # -----------------------------
    total_documents = (
        db.query(Document)
        .filter(
            Document.company_id == company.id
        )
        .count()
    )

    average_score = (
        db.query(
            func.avg(Document.compliance_score)
        )
        .filter(
            Document.company_id == company.id
        )
        .scalar()
    )

    overall_score = round(average_score or 0)

    now = datetime.now(timezone.utc).replace(
        day=1,
        hour=0,
        minute=0,
        second=0,
        microsecond=0,
    )
    trend_points = []
    for offset in range(4, -1, -1):
        month_index = now.month - offset
        year = now.year
        while month_index <= 0:
            month_index += 12
            year -= 1

        period_start = now.replace(year=year, month=month_index)
        if month_index == 12:
            period_end = period_start.replace(year=year + 1, month=1)
        else:
            period_end = period_start.replace(month=month_index + 1)

        monthly_average = (
            db.query(func.avg(Document.compliance_score))
            .filter(
                Document.company_id == company.id,
                Document.uploaded_at >= period_start,
                Document.uploaded_at < period_end,
            )
            .scalar()
        )

        trend_points.append(
            {
                "month": period_start.strftime("%b"),
                "score": round(float(monthly_average or 0)),
            }
        )

    # -----------------------------
    # Controls
    # -----------------------------
    total_controls = (
        db.query(CompanyControl)
        .join(
            CompanyFramework,
            CompanyFramework.id == CompanyControl.company_framework_id,
        )
        .filter(
            CompanyFramework.company_id == company.id,
        )
        .count()
    )

    # -----------------------------
    # Verified Evidence
    # -----------------------------
    verified_evidence = (
        db.query(Evidence)
        .join(
            CompanyControl,
            CompanyControl.id == Evidence.company_control_id,
        )
        .join(
            CompanyFramework,
            CompanyFramework.id == CompanyControl.company_framework_id,
        )
        .filter(
            CompanyFramework.company_id == company.id,
            Evidence.status == EvidenceStatus.VERIFIED.value
        )
        .count()
    )

    # -----------------------------
    # Risks
    # -----------------------------
    high = (
        db.query(Risk)
        .filter(
            Risk.company_id == company.id,
            Risk.severity.in_(["HIGH", "CRITICAL"]),
        )
        .count()
    )

    medium = (
        db.query(Risk)
        .filter(
            Risk.company_id == company.id,
            Risk.severity == "MEDIUM",
        )
        .count()
    )

    low = (
        db.query(Risk)
        .filter(
            Risk.company_id == company.id,
            Risk.severity == "LOW",
        )
        .count()
    )

    assessed_controls = (
        db.query(CompanyControl)
        .join(
            CompanyFramework,
            CompanyFramework.id == CompanyControl.company_framework_id,
        )
        .filter(
            CompanyFramework.company_id == company.id,
            CompanyControl.status != "NOT_ASSESSED",
        )
        .count()
    )

    compliant_controls = (
        db.query(CompanyControl)
        .join(
            CompanyFramework,
            CompanyFramework.id == CompanyControl.company_framework_id,
        )
        .filter(
            CompanyFramework.company_id == company.id,
            CompanyControl.status == "COMPLIANT",
        )
        .count()
    )

    partially_compliant_controls = (
        db.query(CompanyControl)
        .join(
            CompanyFramework,
            CompanyFramework.id == CompanyControl.company_framework_id,
        )
        .filter(
            CompanyFramework.company_id == company.id,
            CompanyControl.status == "PARTIALLY_COMPLIANT",
        )
        .count()
    )

    not_assessed_controls = max(total_controls - assessed_controls, 0)

    framework_coverage = []
    framework_name_query = (
        db.query(
            CompanyFramework.framework_id,
            func.count(CompanyControl.id).label("total_controls"),
            func.sum(
                case(
                    (CompanyControl.status != "NOT_ASSESSED", 1),
                    else_=0,
                )
            ).label("assessed_controls"),
        )
        .join(
            CompanyControl,
            CompanyControl.company_framework_id == CompanyFramework.id,
            isouter=True,
        )
        .filter(
            CompanyFramework.company_id == company.id,
        )
        .group_by(CompanyFramework.framework_id)
        .all()
    )

    framework_title_map = {
        framework.id: framework.name
        for framework in db.query(Framework).join(
            CompanyFramework,
            CompanyFramework.framework_id == Framework.id,
        ).filter(
            CompanyFramework.company_id == company.id
        ).all()
    }

    for row in framework_name_query:
        total = int(row.total_controls or 0)
        assessed = int(row.assessed_controls or 0)
        coverage = round((assessed / total) * 100) if total > 0 else 0
        framework_coverage.append(
            {
                "framework": framework_title_map.get(row.framework_id, "Framework"),
                "coverage": coverage,
            }
        )

    pending_evidence_count = (
        db.query(Evidence)
        .join(
            CompanyControl,
            CompanyControl.id == Evidence.company_control_id,
        )
        .join(
            CompanyFramework,
            CompanyFramework.id == CompanyControl.company_framework_id,
        )
        .filter(
            CompanyFramework.company_id == company.id,
            Evidence.status == EvidenceStatus.PENDING.value,
        )
        .count()
    )

    rejected_evidence_count = (
        db.query(Evidence)
        .join(
            CompanyControl,
            CompanyControl.id == Evidence.company_control_id,
        )
        .join(
            CompanyFramework,
            CompanyFramework.id == CompanyControl.company_framework_id,
        )
        .filter(
            CompanyFramework.company_id == company.id,
            Evidence.status == EvidenceStatus.REJECTED.value,
        )
        .count()
    )

    health_breakdown = {
        "documents": min(round((total_documents / 25) * 100) if total_documents else 0, 100),
        "controls": round((compliant_controls / total_controls) * 100) if total_controls else 0,
        "evidence": round((verified_evidence / max(verified_evidence + pending_evidence_count + rejected_evidence_count, 1)) * 100),
        "risk": max(100 - (high * 20), 0),
        "framework": round((len(framework_coverage) / 3) * 100) if framework_coverage else 0,
    }

    return {
        "company": company.name,

        # KPI Cards
        "overall_score": overall_score,
        "total_documents": total_documents,
        "total_controls": total_controls,
        "verified_evidence": verified_evidence,

        # Evidence
        "pending_evidence": (
            db.query(Evidence)
            .join(
                CompanyControl,
                CompanyControl.id == Evidence.company_control_id,
            )
            .join(
                CompanyFramework,
                CompanyFramework.id == CompanyControl.company_framework_id,
            )
            .filter(
                CompanyFramework.company_id == company.id,
                Evidence.status == EvidenceStatus.PENDING.value,
            )
            .count()
        ),

        # Risks
        "risk_distribution": {
            "high": high,
            "medium": medium,
            "low": low,
        },

        # Health Breakdown
        "health_breakdown": health_breakdown,

        # Framework Coverage
        "framework_coverage": framework_coverage,

        # Trend
        "compliance_trend": trend_points,

        # AI Prediction
        "prediction": {
            "current": overall_score,
            "potential": min(overall_score + 10, 100),
            "trend": "UP",
        },
    }
