from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.dependencies.auth import get_current_user

from app.models.user import User

from app.schemas.audit import (
    AuditCreate,
    AuditUpdate,
    AuditResponse,
)

from app.schemas.audit_finding import (
    AuditFindingCreate,
    AuditFindingUpdate,
    AuditFindingResponse,
)

from app.services.audit_service import (
    create_audit,
    get_company_audits,
    get_audit,
    update_audit,
    delete_audit,
    create_finding,
    get_findings,
    update_finding,
    delete_finding,
)

router = APIRouter(
    prefix="/audits",
    tags=["Audits"],
)


# -------------------------
# Audit CRUD
# -------------------------

@router.post(
    "",
    response_model=AuditResponse,
)
def create_new_audit(
    request: AuditCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return create_audit(
        db=db,
        current_user=current_user,
        company_id=request.company_id,
        framework_id=request.framework_id,
        title=request.title,
        description=request.description,
        audit_type=request.audit_type,
        scheduled_date=request.scheduled_date,
        auditor_id=request.auditor_id,
    )


@router.get(
    "/company/{company_id}",
    response_model=list[AuditResponse],
)
def list_company_audits(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_company_audits(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )


@router.get(
    "/{audit_id}",
    response_model=AuditResponse,
)
def get_single_audit(
    audit_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    audit = get_audit(
        db=db,
        current_user=current_user,
        audit_id=audit_id,
    )

    if not audit:
        raise HTTPException(
            status_code=404,
            detail="Audit not found",
        )

    return audit


@router.put(
    "/{audit_id}",
    response_model=AuditResponse,
)
def edit_audit(
    audit_id: int,
    request: AuditUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    audit = update_audit(
        db=db,
        current_user=current_user,
        audit_id=audit_id,
        data=request,
    )

    if not audit:
        raise HTTPException(
            status_code=404,
            detail="Audit not found",
        )

    return audit


@router.delete("/{audit_id}")
def remove_audit(
    audit_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    success = delete_audit(
        db=db,
        current_user=current_user,
        audit_id=audit_id,
    )

    if not success:
        raise HTTPException(
            status_code=404,
            detail="Audit not found",
        )

    return {"message": "Audit deleted successfully"}


# -------------------------
# Findings
# -------------------------

@router.post(
    "/findings",
    response_model=AuditFindingResponse,
)
def create_new_finding(
    request: AuditFindingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return create_finding(
        db=db,
        audit_id=request.audit_id,
        control_id=request.control_id,
        risk_id=request.risk_id,
        title=request.title,
        description=request.description,
        severity=request.severity,
        recommendation=request.recommendation,
    )


@router.get(
    "/{audit_id}/findings",
    response_model=list[AuditFindingResponse],
)
def list_findings(
    audit_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_findings(
        db=db,
        audit_id=audit_id,
    )


@router.put(
    "/findings/{finding_id}",
    response_model=AuditFindingResponse,
)
def edit_finding(
    finding_id: int,
    request: AuditFindingUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    finding = update_finding(
        db=db,
        finding_id=finding_id,
        data=request,
    )

    if not finding:
        raise HTTPException(
            status_code=404,
            detail="Finding not found",
        )

    return finding


@router.delete("/findings/{finding_id}")
def remove_finding(
    finding_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    success = delete_finding(
        db=db,
        finding_id=finding_id,
    )

    if not success:
        raise HTTPException(
            status_code=404,
            detail="Finding not found",
        )

    return {"message": "Finding deleted successfully"}