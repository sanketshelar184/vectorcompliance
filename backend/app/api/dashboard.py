from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.dependencies.auth import get_current_user

from app.models.user import User

from app.services.dashboard_service import (
    get_dashboard_stats,
    get_company_dashboard,
)

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


@router.get("")
def dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_dashboard_stats(
        db,
        current_user,
    )


@router.get("/company/{company_id}")
def company_dashboard(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    data = get_company_dashboard(
        db,
        current_user,
        company_id,
    )

    if data is None:
        raise HTTPException(
            status_code=404,
            detail="Company not found",
        )

    return data