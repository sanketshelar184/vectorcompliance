from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.dependencies.auth import get_current_user

from app.models.user import User

from app.schemas.evidence import (
    EvidenceCreate,
    EvidenceUpdate,
    EvidenceResponse,
)

from app.services.evidence_service import (
    create_evidence,
    get_company_control_evidence,
    get_evidence,
    update_evidence,
    delete_evidence,
)

router = APIRouter(
    prefix="/evidence",
    tags=["Evidence"],
)

@router.post(
    "/company-controls/{company_control_id}/evidence",
    response_model=EvidenceResponse,
    status_code=201,
)
def upload_evidence(
    company_control_id: int,
    evidence: EvidenceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return create_evidence(
        db=db,
        current_user=current_user,
        company_control_id=company_control_id,
        data=evidence,
    )


@router.get(
    "/company-controls/{company_control_id}/evidence",
    response_model=list[EvidenceResponse],
)
def list_evidence(
    company_control_id: int,
    db: Session = Depends(get_db),
):
    return get_company_control_evidence(
        db,
        company_control_id,
    )


@router.get(
    "/evidence/{evidence_id}",
    response_model=EvidenceResponse,
)
def evidence_details(
    evidence_id: int,
    db: Session = Depends(get_db),
):
    return get_evidence(
        db,
        evidence_id,
    )


@router.delete(
    "/evidence/{evidence_id}",
)
def remove_evidence(
    evidence_id: int,
    db: Session = Depends(get_db),
):
    return delete_evidence(
        db,
        evidence_id,
    )
    
@router.patch(
    "/evidence/{evidence_id}",
    response_model=EvidenceResponse,
)
def edit_evidence(
    evidence_id: int,
    evidence: EvidenceUpdate,
    db: Session = Depends(get_db),
):
    return update_evidence(
        db,
        evidence_id,
        evidence,
    )    