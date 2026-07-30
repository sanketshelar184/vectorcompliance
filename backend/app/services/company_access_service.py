from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.company import Company
from app.models.company_member import CompanyMember
from app.models.user import User


ROLE_PERMISSIONS = {
    "OWNER": {
        "company.manage",
        "company.delete",
        "members.manage",
        "documents.manage",
        "controls.manage",
        "evidence.manage",
        "risks.manage",
        "audits.manage",
        "reports.manage",
        "company.view",
    },
    "ADMIN": {
        "company.manage",
        "members.manage",
        "documents.manage",
        "controls.manage",
        "evidence.manage",
        "risks.manage",
        "audits.manage",
        "reports.manage",
        "company.view",
    },
    "COMPLIANCE_MANAGER": {
        "documents.manage",
        "controls.manage",
        "evidence.manage",
        "risks.manage",
        "reports.manage",
        "company.view",
    },
    "AUDITOR": {
        "audits.manage",
        "company.view",
    },
    "VIEWER": {
        "company.view",
    },
}


def get_company_role(
    db: Session,
    current_user: User,
    company_id: int,
) -> str:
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

    if company.owner_id == current_user.id:
        return "OWNER"

    membership = (
        db.query(CompanyMember)
        .filter(
            CompanyMember.company_id
            == company_id,
            CompanyMember.user_id
            == current_user.id,
            CompanyMember.status
            == "ACTIVE",
        )
        .first()
    )

    if membership is None:
        raise HTTPException(
            status_code=403,
            detail=(
                "You do not have access "
                "to this company"
            ),
        )

    return membership.role


def require_company_access(
    db: Session,
    current_user: User,
    company_id: int,
) -> str:
    return get_company_role(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )


def require_company_permission(
    db: Session,
    current_user: User,
    company_id: int,
    permission: str,
) -> str:
    role = get_company_role(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )

    permissions = ROLE_PERMISSIONS.get(
        role,
        set(),
    )

    if permission not in permissions:
        raise HTTPException(
            status_code=403,
            detail=(
                "You do not have permission "
                "to perform this action"
            ),
        )

    return role