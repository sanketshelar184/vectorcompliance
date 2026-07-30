from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.schemas.company_control import (
    CompanyControlUpdate,
    CompanyControlResponse,
)

from app.services.company_control_service import (
    update_company_control,
    get_company_controls,
    get_company_control,
)

router = APIRouter(
    prefix="/company-controls",
    tags=["Company Controls"],
)

@router.get(
    "/company-framework/{company_framework_id}",
    response_model=list[CompanyControlResponse],
)
def list_company_controls(
    company_framework_id: int,
    db: Session = Depends(get_db),
):
    return get_company_controls(
        db,
        company_framework_id,
    )
    
@router.get(
    "/{company_control_id}",
    response_model=CompanyControlResponse,
)
def company_control_details(
    company_control_id: int,
    db: Session = Depends(get_db),
):
    return get_company_control(
        db,
        company_control_id,
    )
        
@router.patch(
    "/{company_control_id}",
    response_model=CompanyControlResponse,
)
def assess_company_control(
    company_control_id: int,
    data: CompanyControlUpdate,
    db: Session = Depends(get_db),
):
    return update_company_control(
        db,
        company_control_id,
        data,
    )