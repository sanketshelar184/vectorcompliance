from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.schemas.company_member import (
    CompanyMemberAdd,
    CompanyMemberResponse,
    CompanyMemberRoleUpdate,
)

from app.services.company_member_service import (
    add_company_member,
    list_company_members,
    remove_company_member,
    update_company_member_role,
)


router = APIRouter(
    prefix="/companies",
    tags=["Company Members"],
)


@router.get(
    "/{company_id}/members",
    response_model=list[
        CompanyMemberResponse
    ],
)
def get_members(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    ),
):
    return list_company_members(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )


@router.post(
    "/{company_id}/members",
    response_model=CompanyMemberResponse,
)
def add_member(
    company_id: int,
    request: CompanyMemberAdd,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    ),
):
    return add_company_member(
        db=db,
        current_user=current_user,
        company_id=company_id,
        email=request.email,
        role=request.role,
    )


@router.put(
    "/{company_id}/members/{membership_id}",
    response_model=CompanyMemberResponse,
)
def update_member_role(
    company_id: int,
    membership_id: int,
    request: CompanyMemberRoleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    ),
):
    return update_company_member_role(
        db=db,
        current_user=current_user,
        company_id=company_id,
        membership_id=membership_id,
        role=request.role,
    )


@router.delete(
    "/{company_id}/members/{membership_id}",
)
def remove_member(
    company_id: int,
    membership_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    ),
):
    return remove_company_member(
        db=db,
        current_user=current_user,
        company_id=company_id,
        membership_id=membership_id,
    )