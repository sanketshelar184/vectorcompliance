from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.services.remediation_service import (
    generate_remediation_tasks,
)

router = APIRouter(
    prefix="/remediation",
    tags=["AI Remediation"],
)


@router.post("/generate/{company_id}")
def generate_tasks(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        tasks = generate_remediation_tasks(
            db=db,
            current_user=current_user,
            company_id=company_id,
        )

        return {
            "message": f"{len(tasks)} tasks generated successfully.",
            "tasks": tasks,
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=404,
            detail=str(exc),
        )