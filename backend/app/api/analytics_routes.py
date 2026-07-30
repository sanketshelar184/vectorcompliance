from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.services.analytics_service import (
    get_company_analytics,
)
from app.schemas.analytics_schema import CompanyAnalyticsResponse

router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"],
)


@router.get("/company/{company_id}", response_model=CompanyAnalyticsResponse)
def company_analytics(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return get_company_analytics(
            db=db,
            current_user=current_user,
            company_id=company_id,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=404,
            detail=str(exc),
        )
        
@router.get("/company/{company_id}/trend")
def compliance_trend(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_compliance_trend(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )


@router.get("/company/{company_id}/frameworks")
def framework_coverage(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_framework_coverage(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )


@router.get("/company/{company_id}/prediction")
def ai_prediction(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_ai_prediction(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )        
