from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.document import Document
from app.models.company_framework import CompanyFramework
from app.models.company_control import CompanyControl
from app.models.evidence import Evidence
from app.models.risk import Risk


def calculate_company_score(
    db: Session,
    company_id: int,
):
    """
    Enterprise Compliance Intelligence Engine.

    Every module in the application should use this service.

    Dashboard
    Reports
    Analytics
    AI
    PDF
    """

    # --------------------------------------------------
    # DOCUMENTS
    # --------------------------------------------------

    documents = (
        db.query(Document)
        .filter(Document.company_id == company_id)
        .all()
    )

    total_documents = len(documents)

    average_document_score = (
        db.query(func.avg(Document.compliance_score))
        .filter(Document.company_id == company_id)
        .scalar()
    )

    documents_score = round(average_document_score or 0)

    # --------------------------------------------------
    # CONTROLS
    # --------------------------------------------------

    total_controls = (
        db.query(CompanyControl)
        .join(
            CompanyFramework,
            CompanyFramework.id == CompanyControl.company_framework_id,
        )
        .filter(
            CompanyFramework.company_id == company_id
        )
        .count()
    )

    implemented_controls = (
        db.query(CompanyControl)
        .join(
            CompanyFramework,
            CompanyFramework.id == CompanyControl.company_framework_id,
        )
        .filter(
            CompanyFramework.company_id == company_id,
            CompanyControl.status == "IMPLEMENTED",
        )
        .count()
    )

    controls_score = (
        round((implemented_controls / total_controls) * 100)
        if total_controls
        else 0
    )

    # --------------------------------------------------
    # EVIDENCE
    # --------------------------------------------------

    total_evidence = (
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
            CompanyFramework.company_id == company_id
        )
        .count()
    )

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
            CompanyFramework.company_id == company_id,
            Evidence.status == "VERIFIED",
        )
        .count()
    )

    pending_evidence = (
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
            CompanyFramework.company_id == company_id,
            Evidence.status == "PENDING",
        )
        .count()
    )

    evidence_score = (
        round((verified_evidence / total_evidence) * 100)
        if total_evidence
        else 0
    )

    # --------------------------------------------------
    # RISKS
    # --------------------------------------------------

    high_risk = (
        db.query(Risk)
        .filter(
            Risk.company_id == company_id,
            Risk.severity == "HIGH",
        )
        .count()
    )

    medium_risk = (
        db.query(Risk)
        .filter(
            Risk.company_id == company_id,
            Risk.severity == "MEDIUM",
        )
        .count()
    )

    low_risk = (
        db.query(Risk)
        .filter(
            Risk.company_id == company_id,
            Risk.severity == "LOW",
        )
        .count()
    )

    total_risks = high_risk + medium_risk + low_risk

    if total_risks == 0:
        risk_score = 100
    else:
        penalty = (
            (high_risk * 15)
            + (medium_risk * 7)
            + (low_risk * 2)
        )

        risk_score = max(0, 100 - penalty)

    # --------------------------------------------------
    # FRAMEWORKS
    # --------------------------------------------------

    framework_count = (
        db.query(CompanyFramework)
        .filter(
            CompanyFramework.company_id == company_id
        )
        .count()
    )

    framework_score = min(framework_count * 25, 100)

    # --------------------------------------------------
    # OVERALL SCORE
    # --------------------------------------------------

    overall_score = round(

        documents_score * 0.30 +

        controls_score * 0.25 +

        evidence_score * 0.20 +

        risk_score * 0.15 +

        framework_score * 0.10

    )

    # --------------------------------------------------
    # GRADE
    # --------------------------------------------------

    if overall_score >= 95:
        grade = "A+"

    elif overall_score >= 90:
        grade = "A"

    elif overall_score >= 80:
        grade = "B"

    elif overall_score >= 70:
        grade = "C"

    elif overall_score >= 60:
        grade = "D"

    else:
        grade = "F"

    return {

        "overall_score": overall_score,

        "grade": grade,

        "documents": documents,

        "total_documents": total_documents,

        "documents_score": documents_score,

        "implemented_controls": implemented_controls,

        "total_controls": total_controls,

        "controls_score": controls_score,

        "verified_evidence": verified_evidence,

        "pending_evidence": pending_evidence,

        "total_evidence": total_evidence,

        "evidence_score": evidence_score,

        "high_risk": high_risk,

        "medium_risk": medium_risk,

        "low_risk": low_risk,

        "risk_score": risk_score,

        "framework_count": framework_count,

        "framework_score": framework_score,
    }