from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.company import Company
from app.models.company_member import CompanyMember
from app.models.user import User

from app.services.company_access_service import (
    require_company_access,
    require_company_permission,
)
from app.services.plan_service import enforce_seat_limit


ALLOWED_ROLES = {
    "ADMIN",
    "COMPLIANCE_MANAGER",
    "AUDITOR",
    "VIEWER",
}


def list_company_members(
    db: Session,
    current_user: User,
    company_id: int,
):
    require_company_access(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )

    members = (
        db.query(
            CompanyMember,
            User,
        )
        .join(
            User,
            User.id == CompanyMember.user_id,
        )
        .filter(
            CompanyMember.company_id
            == company_id,
            CompanyMember.status
            == "ACTIVE",
        )
        .order_by(
            CompanyMember.joined_at.asc()
        )
        .all()
    )

    return [
        {
            "id": membership.id,
            "user_id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": membership.role,
            "status": membership.status,
            "joined_at": membership.joined_at,
        }
        for membership, user in members
    ]


def add_company_member(
    db: Session,
    current_user: User,
    company_id: int,
    email: str,
    role: str,
):
    require_company_permission(
        db=db,
        current_user=current_user,
        company_id=company_id,
        permission="members.manage",
    )

    role = role.upper()

    if role not in ALLOWED_ROLES:
        raise HTTPException(
            status_code=400,
            detail="Invalid member role",
        )

    company = (
        db.query(Company)
        .filter(
            Company.id == company_id
        )
        .first()
    )

    if company is None:
        raise HTTPException(
            status_code=404,
            detail="Company not found",
        )

    user = (
        db.query(User)
        .filter(
            User.email == email.lower()
        )
        .first()
    )

    if user is None:
        raise HTTPException(
            status_code=404,
            detail=(
                "No registered user was found "
                "with this email"
            ),
        )

    if company.owner_id == user.id:
        raise HTTPException(
            status_code=400,
            detail="The company owner is already a member",
        )

    membership = (
        db.query(CompanyMember)
        .filter(
            CompanyMember.company_id
            == company_id,
            CompanyMember.user_id
            == user.id,
        )
        .first()
    )

    if membership is not None:
        if membership.status == "ACTIVE":
            raise HTTPException(
                status_code=409,
                detail="User is already a company member",
            )

        enforce_seat_limit(
            db=db,
            current_user=current_user,
            company_id=company_id,
        )

        membership.status = "ACTIVE"
        membership.role = role

    else:
        enforce_seat_limit(
            db=db,
            current_user=current_user,
            company_id=company_id,
        )

        membership = CompanyMember(
            company_id=company_id,
            user_id=user.id,
            role=role,
            status="ACTIVE",
        )

        db.add(membership)

    db.commit()
    db.refresh(membership)

    return {
        "id": membership.id,
        "user_id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "role": membership.role,
        "status": membership.status,
        "joined_at": membership.joined_at,
    }


def update_company_member_role(
    db: Session,
    current_user: User,
    company_id: int,
    membership_id: int,
    role: str,
):
    require_company_permission(
        db=db,
        current_user=current_user,
        company_id=company_id,
        permission="members.manage",
    )

    role = role.upper()

    if role not in ALLOWED_ROLES:
        raise HTTPException(
            status_code=400,
            detail="Invalid member role",
        )

    membership = (
        db.query(CompanyMember)
        .filter(
            CompanyMember.id
            == membership_id,
            CompanyMember.company_id
            == company_id,
            CompanyMember.status
            == "ACTIVE",
        )
        .first()
    )

    if membership is None:
        raise HTTPException(
            status_code=404,
            detail="Company member not found",
        )

    if membership.role == "OWNER":
        raise HTTPException(
            status_code=400,
            detail="The owner role cannot be changed",
        )

    membership.role = role

    db.commit()
    db.refresh(membership)

    user = (
        db.query(User)
        .filter(
            User.id == membership.user_id
        )
        .first()
    )

    return {
        "id": membership.id,
        "user_id": membership.user_id,
        "full_name": (
            user.full_name
            if user
            else "Unknown"
        ),
        "email": (
            user.email
            if user
            else "Unknown"
        ),
        "role": membership.role,
        "status": membership.status,
        "joined_at": membership.joined_at,
    }


def remove_company_member(
    db: Session,
    current_user: User,
    company_id: int,
    membership_id: int,
):
    require_company_permission(
        db=db,
        current_user=current_user,
        company_id=company_id,
        permission="members.manage",
    )

    membership = (
        db.query(CompanyMember)
        .filter(
            CompanyMember.id
            == membership_id,
            CompanyMember.company_id
            == company_id,
            CompanyMember.status
            == "ACTIVE",
        )
        .first()
    )

    if membership is None:
        raise HTTPException(
            status_code=404,
            detail="Company member not found",
        )

    if membership.role == "OWNER":
        raise HTTPException(
            status_code=400,
            detail="The company owner cannot be removed",
        )

    if membership.user_id == current_user.id:
        raise HTTPException(
            status_code=400,
            detail="You cannot remove yourself",
        )

    membership.status = "INACTIVE"

    db.commit()

    return {
        "message": "Company member removed successfully"
    }
