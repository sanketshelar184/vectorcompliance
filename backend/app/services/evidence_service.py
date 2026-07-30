from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.company_control import CompanyControl
from app.models.evidence import Evidence
from app.models.document import Document
from app.models.company import Company
from app.schemas.evidence import (
    EvidenceCreate,
    EvidenceUpdate,
)
from app.services.ai_service import verify_evidence
from app.models.control import Control


def create_evidence(
    db: Session,
    current_user,
    company_control_id: int,
    data: EvidenceCreate,
):
    company_control = (
        db.query(CompanyControl)
        .filter(
            CompanyControl.id == company_control_id,
        )
        .first()
    )

    if company_control is None:
        raise HTTPException(
            status_code=404,
            detail="Company control not found",
        )

    if data.document_id is not None:

        document = (
            db.query(Document)
            .join(
                Company,
                Company.id == Document.company_id,
            )
            .filter(
                Document.id == data.document_id,
                Company.owner_id == current_user.id,
            )
            .first()
        )

        if document is None:
            raise HTTPException(
                status_code=404,
                detail="Document not found",
            )

    evidence = Evidence(
        company_control_id=company_control_id,
        document_id=data.document_id,
        title=data.title,
        description=data.description,
        evidence_type=data.evidence_type,
        uploaded_by=current_user.id,
        status="PENDING",
    )

    db.add(evidence)
    db.commit()
    db.refresh(evidence)

    # Run AI verification if linked to a document
    if data.document_id is not None:

        document = (
            db.query(Document)
            .filter(Document.id == data.document_id)
            .first()
        )

        control = (
            db.query(Control)
            .join(
                CompanyControl,
                CompanyControl.control_id == Control.id,
            )
            .filter(
                CompanyControl.id == company_control_id,
            )
            .first()
        )

        if document and control:

            result = verify_evidence(
                control_name=control.title,
                document_text=document.text_content,
            )

            evidence.ai_summary = result.get("summary")

            evidence.ai_confidence = result.get("confidence")

            evidence.ai_recommendations = "\n".join(
                result.get("recommendations", [])
            )

            if result.get("verified"):
                evidence.status = "VERIFIED"

            db.commit()
            db.refresh(evidence)
    return evidence

def update_evidence(
    db: Session,
    evidence_id: int,
    data: EvidenceUpdate,
):
    evidence = (
        db.query(Evidence)
        .filter(Evidence.id == evidence_id)
        .first()
    )

    if evidence is None:
        raise HTTPException(
            status_code=404,
            detail="Evidence not found",
        )

    if data.title is not None:
        evidence.title = data.title

    if data.description is not None:
        evidence.description = data.description

    if data.status is not None:
        evidence.status = data.status

    db.commit()
    db.refresh(evidence)

    return evidence

def get_company_control_evidence(
    db: Session,
    company_control_id: int,
):
    return (
        db.query(Evidence)
        .filter(
            Evidence.company_control_id == company_control_id,
        )
        .order_by(Evidence.created_at.desc())
        .all()
    )


def get_evidence(
    db: Session,
    evidence_id: int,
):
    evidence = (
        db.query(Evidence)
        .filter(
            Evidence.id == evidence_id,
        )
        .first()
    )

    if evidence is None:
        raise HTTPException(
            status_code=404,
            detail="Evidence not found",
        )

    return evidence


def delete_evidence(
    db: Session,
    evidence_id: int,
):
    evidence = (
        db.query(Evidence)
        .filter(
            Evidence.id == evidence_id,
        )
        .first()
    )

    if evidence is None:
        raise HTTPException(
            status_code=404,
            detail="Evidence not found",
        )

    db.delete(evidence)
    db.commit()

    return {
        "message": "Evidence deleted successfully",
    }