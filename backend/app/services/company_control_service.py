from datetime import datetime, timezone

from fastapi import HTTPException
from sqlalchemy.orm import Session, joinedload

from app.models.company_control import CompanyControl
from app.models.company_framework import CompanyFramework
from app.schemas.company_control import CompanyControlUpdate


def get_company_controls(
    db: Session,
    company_framework_id: int,
):
    return (
        db.query(CompanyControl)
        .filter(
            CompanyControl.company_framework_id == company_framework_id,
        )
        .all()
    )


def get_company_control(
    db: Session,
    company_control_id: int,
):
    company_control = (
        db.query(CompanyControl)
        .options(
            joinedload(CompanyControl.control),
            joinedload(
                CompanyControl.company_framework
            ).joinedload(
                CompanyFramework.framework
            ),
            joinedload(CompanyControl.evidences),
        )
        .filter(
            CompanyControl.id == company_control_id
        )
        .first()
    )

    if company_control is None:
        raise HTTPException(
            status_code=404,
            detail="Company Control not found",
        )

    # Extra frontend fields
    company_control.control_name = (
        company_control.control.title
        if company_control.control
        else ""
    )

    company_control.description = (
        company_control.control.description
        if company_control.control
        else ""
    )

    company_control.framework_name = (
        company_control.company_framework.framework.name
        if company_control.company_framework
        and company_control.company_framework.framework
        else ""
    )

    company_control.evidence_count = len(
        company_control.evidences
    )

    company_control.compliance_score = (
        company_control.score
    )

    # Temporary AI values
    company_control.ai_summary = (
        "AI analysis will appear after evidence verification."
    )

    company_control.ai_confidence = 0

    return company_control


def update_company_control(
    db: Session,
    company_control_id: int,
    data: CompanyControlUpdate,
):
    company_control = (
        db.query(CompanyControl)
        .filter(
            CompanyControl.id == company_control_id
        )
        .first()
    )

    if company_control is None:
        raise HTTPException(
            status_code=404,
            detail="Company Control not found",
        )

    if data.status is not None:
        company_control.status = data.status

    if data.score is not None:
        company_control.score = data.score

    if data.notes is not None:
        company_control.notes = data.notes

    company_control.last_assessed_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(company_control)

    return company_control
