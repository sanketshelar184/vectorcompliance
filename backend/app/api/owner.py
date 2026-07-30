from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.dependencies.auth import (
    get_current_owner_user,
    get_current_user,
)
from app.models.user import User
from app.models.company import Company
from app.models.company_member import CompanyMember
from app.models.document import Document
from app.models.user import User
from app.schemas.team import (
    OwnerDashboardSummaryResponse,
    OwnerDashboardInsightsResponse,
    OwnerProfileResponse,
    OwnerUsersResponse,
    OwnerUserSummary,
    TeamInviteCreate,
    TeamInviteResponse,
    OwnerCompanySummary,
)
from app.services.auth_service import (
    create_team_invite,
    list_team_invites,
)
from app.services.owner_dashboard_service import get_owner_dashboard_insights


router = APIRouter(prefix="/owner", tags=["Owner"])


@router.get("/me", response_model=OwnerProfileResponse)
def owner_me(
    current_user: User = Depends(get_current_owner_user),
):
    return {
        "id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "plan_tier": current_user.plan_tier,
        "account_role": current_user.account_role,
        "is_owner": current_user.is_owner,
    }


@router.get("/dashboard/summary", response_model=OwnerDashboardSummaryResponse)
def owner_dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_owner_user),
):
    company_rows = (
        db.query(
            Company.id.label("id"),
            Company.name.label("name"),
            func.count(func.distinct(Document.id)).label("document_count"),
            func.count(func.distinct(CompanyMember.user_id)).label("member_count"),
        )
        .outerjoin(
            Document,
            Document.company_id == Company.id,
        )
        .outerjoin(
            CompanyMember,
            CompanyMember.company_id == Company.id,
        )
        .filter(Company.owner_id == current_user.id)
        .group_by(Company.id, Company.name)
        .order_by(Company.name)
        .all()
    )

    companies = [
        OwnerCompanySummary(
            id=row.id,
            name=row.name,
            document_count=int(row.document_count or 0),
            member_count=int(row.member_count or 0),
        )
        for row in company_rows
    ]

    return {
        "total_companies": len(companies),
        "total_documents": sum(company.document_count for company in companies),
        "total_members": sum(company.member_count for company in companies),
        "companies": companies,
    }


@router.get("/dashboard/insights", response_model=OwnerDashboardInsightsResponse)
def owner_dashboard_insights(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_owner_user),
):
    return get_owner_dashboard_insights(
        db=db,
        owner_id=current_user.id,
    )


@router.get("/users", response_model=OwnerUsersResponse)
def owner_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_owner_user),
):
    user_rows = (
        db.query(
            User.id.label("id"),
            User.full_name.label("full_name"),
            User.email.label("email"),
            func.count(func.distinct(Company.id)).label("company_count"),
            func.count(func.distinct(Document.id)).label("document_count"),
        )
        .outerjoin(
            Company,
            Company.owner_id == User.id,
        )
        .outerjoin(
            Document,
            Document.company_id == Company.id,
        )
        .group_by(User.id, User.full_name, User.email)
        .order_by(User.full_name, User.email)
        .all()
    )

    users = [
        OwnerUserSummary(
            id=row.id,
            full_name=row.full_name,
            email=row.email,
            company_count=int(row.company_count or 0),
            document_count=int(row.document_count or 0),
        )
        for row in user_rows
    ]

    return {
        "total_users": len(users),
        "users": users,
    }


@router.get("/team/invites", response_model=list[TeamInviteResponse])
def get_team_invites(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_owner_user),
):
    invites = list_team_invites(db)
    return invites


@router.post("/team/invites", response_model=TeamInviteResponse)
def create_invite(
    payload: TeamInviteCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_owner_user),
):
    try:
        return create_team_invite(
            db=db,
            inviter=current_user,
            email=payload.email,
            role=payload.role,
        )
    except PermissionError:
        raise HTTPException(
            status_code=403,
            detail="Owner access required",
        )
