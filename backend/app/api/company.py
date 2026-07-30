from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.dependencies.auth import get_current_user

from app.models.user import User
from app.services.company_framework_service import adopt_framework

from app.services.company_service import (
    create_company,
    get_company,
    get_companies,
    update_company,
    delete_company,
)

from app.schemas.company import (
    CompanyCreate,
    CompanyUpdate,
    CompanyResponse,
)
from app.schemas.company_framework import CompanyFrameworkResponse

from app.services.company_framework_service import (
    get_company_frameworks,
)
from app.schemas.company_control import CompanyControlResponse

from app.services.company_framework_service import (
    get_company_controls,
)

router = APIRouter(
    prefix="/companies",
    tags=["Companies"],
)


@router.post(
    "",
    response_model=CompanyResponse,
)
def create(
    request: CompanyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return create_company(
        db=db,
        current_user=current_user,
        company_data=request,
    )


@router.get(
    "",
    response_model=list[CompanyResponse],
)
def list_companies(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_companies(
        db,
        current_user,
    )

    
# FIX 1: Separated GET and PUT into two different functions
@router.get(
    "/{company_id}",
    response_model=CompanyResponse,
)
def get_company_by_id(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_company(
        db,
        current_user,
        company_id,
    )


@router.put(
    "/{company_id}",
    response_model=CompanyResponse,
)
def update_company_endpoint(
    company_id: int,
    request: CompanyUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return update_company(
        db=db,
        current_user=current_user,
        company_id=company_id,
        company_data=request,
    )
    
    
@router.delete(
    "/{company_id}",
)
def delete_company_endpoint(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return delete_company(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )
        

@router.post(
    "/{company_id}/frameworks/{framework_id}",
)
def adopt_company_framework(
    company_id: int,
    framework_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return adopt_framework(
        db=db,
        current_user=current_user,
        company_id=company_id,
        framework_id=framework_id,
    )   


@router.get(
    "/{company_id}/frameworks",
    response_model=list[CompanyFrameworkResponse],
)
def list_company_frameworks(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_company_frameworks(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )
    

@router.get(
    "/{company_id}/frameworks/{company_framework_id}/controls",
    response_model=list[CompanyControlResponse],
)
def list_company_controls(
    company_id: int,
    company_framework_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_company_controls(
        db=db,
        current_user=current_user,
        company_id=company_id,
        company_framework_id=company_framework_id,
    )
