from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.dependencies.auth import get_current_user

from app.models.user import User

from app.schemas.risk import (
    RiskCreate,
    RiskUpdate,
    RiskResponse,
)

from app.services.risk_service import (
    create_risk,
    get_risks,
    update_risk,
    delete_risk,
)

router = APIRouter(
    prefix="/risks",
    tags=["Risks"],
)


@router.post(
    "/company/{company_id}",
    response_model=RiskResponse,
)
def create_company_risk(
    company_id: int,
    request: RiskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return create_risk(
        db=db,
        current_user=current_user,
        company_id=company_id,
        data=request,
    )


@router.get(
    "/company/{company_id}",
    response_model=list[RiskResponse],
)
def list_company_risks(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_risks(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )


@router.put(
    "/{risk_id}",
    response_model=RiskResponse,
)
def edit_risk(
    risk_id: int,
    request: RiskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return update_risk(
        db=db,
        current_user=current_user,
        risk_id=risk_id,
        data=request,
    )


@router.delete("/{risk_id}")
def remove_risk(
    risk_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return delete_risk(
        db=db,
        current_user=current_user,
        risk_id=risk_id,
    )   