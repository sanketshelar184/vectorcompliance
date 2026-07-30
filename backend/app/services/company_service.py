from fastapi import HTTPException
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models.company import Company
from app.models.company_member import CompanyMember
from app.models.user import User

from app.schemas.company import (
    CompanyCreate,
    CompanyUpdate,
)
from app.services.plan_service import enforce_workspace_limit
from app.services.plan_service import require_plan_feature

from app.services.company_access_service import (
    require_company_permission,
)


def create_company(
    db: Session,
    current_user: User,
    company_data: CompanyCreate,
):
    if company_data.weekly_reports_enabled:
        require_plan_feature(
            plan_tier=current_user.plan_tier,
            feature_name="scheduled_reports",
            friendly_name="scheduled reports",
        )

    enforce_workspace_limit(
        db=db,
        current_user=current_user,
    )

    company = Company(
        name=company_data.name,
        industry=company_data.industry,
        country=company_data.country,
        company_size=company_data.company_size,
        ai_analysis_enabled=(
            company_data.ai_analysis_enabled
            if company_data.ai_analysis_enabled is not None
            else True
        ),
        auto_analysis_enabled=(
            company_data.auto_analysis_enabled
            if company_data.auto_analysis_enabled is not None
            else True
        ),
        email_notifications_enabled=(
            company_data.email_notifications_enabled
            if company_data.email_notifications_enabled is not None
            else True
        ),
        weekly_reports_enabled=(
            company_data.weekly_reports_enabled
            if company_data.weekly_reports_enabled is not None
            else False
        ),
        website=company_data.website,
        email=company_data.email,
        phone=company_data.phone,
        address=company_data.address,
        city=company_data.city,
        state=company_data.state,
        postal_code=company_data.postal_code,
        logo_url=company_data.logo_url,
        owner_id=current_user.id,
    )

    try:
        db.add(company)
        db.flush()

        owner_membership = CompanyMember(
            company_id=company.id,
            user_id=current_user.id,
            role="OWNER",
            status="ACTIVE",
        )

        db.add(owner_membership)

        db.commit()
        db.refresh(company)

        return company

    except Exception as error:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Company creation failed",
        ) from error


def get_my_companies(
    db: Session,
    current_user: User,
):
    return get_companies(
        db=db,
        current_user=current_user,
    )


def get_company(
    db: Session,
    current_user: User,
    company_id: int,
):
    company = (
        db.query(Company)
        .outerjoin(
            CompanyMember,
            CompanyMember.company_id
            == Company.id,
        )
        .filter(
            Company.id == company_id,
            or_(
                Company.owner_id
                == current_user.id,
                (
                    CompanyMember.user_id
                    == current_user.id
                )
                & (
                    CompanyMember.status
                    == "ACTIVE"
                ),
            ),
        )
        .first()
    )

    if company is None:
        raise HTTPException(
            status_code=404,
            detail="Company not found",
        )

    return company


def get_companies(
    db: Session,
    current_user: User,
):
    return (
        db.query(Company)
        .outerjoin(
            CompanyMember,
            CompanyMember.company_id
            == Company.id,
        )
        .filter(
            or_(
                Company.owner_id
                == current_user.id,
                (
                    CompanyMember.user_id
                    == current_user.id
                )
                & (
                    CompanyMember.status
                    == "ACTIVE"
                ),
            )
        )
        .distinct()
        .order_by(Company.name)
        .all()
    )


def update_company(
    db: Session,
    current_user: User,
    company_id: int,
    company_data: CompanyUpdate,
):
    require_company_permission(
        db=db,
        current_user=current_user,
        company_id=company_id,
        permission="company.manage",
    )

    company = get_company(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )

    update_data = company_data.model_dump(
        exclude_unset=True
    )

    if (
        "weekly_reports_enabled" in update_data
        and update_data["weekly_reports_enabled"]
    ):
        require_plan_feature(
            plan_tier=current_user.plan_tier,
            feature_name="scheduled_reports",
            friendly_name="scheduled reports",
        )

    for key, value in update_data.items():
        setattr(
            company,
            key,
            value,
        )

    try:
        db.commit()
        db.refresh(company)

        return company

    except Exception as error:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Company update failed",
        ) from error


def delete_company(
    db: Session,
    current_user: User,
    company_id: int,
):
    require_company_permission(
        db=db,
        current_user=current_user,
        company_id=company_id,
        permission="company.delete",
    )

    company = get_company(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )

    try:
        db.delete(company)
        db.commit()

        return {
            "message": (
                "Company deleted successfully"
            )
        }

    except Exception as error:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Company deletion failed",
        ) from error
