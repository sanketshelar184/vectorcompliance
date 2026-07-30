from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.services.compliance_officer import (
    generate_compliance_assessment,
)

router = APIRouter(
    prefix="/compliance-officer",
    tags=["Compliance Officer"],
)


@router.get("/{company_id}")
def compliance_officer(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return {
        "assessment": generate_compliance_assessment(
            db=db,
            company_id=company_id,
        )
    }