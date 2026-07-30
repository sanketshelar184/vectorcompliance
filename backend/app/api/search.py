from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.services.search_service import global_search

router = APIRouter(
    prefix="/search",
    tags=["Search"],
)


@router.get("/")
def search(
    q: str,
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return global_search(
        db=db,
        company_id=company_id,
        query=q,
    )