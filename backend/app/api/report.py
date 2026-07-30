from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.dependencies.auth import get_current_user
from app.services.report_service import generate_company_report

router = APIRouter(
    prefix="/reports",
    tags=["Reports"],
)

@router.get("/company/{company_id}")
def get_company_report(
    company_id: int,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return generate_company_report(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )