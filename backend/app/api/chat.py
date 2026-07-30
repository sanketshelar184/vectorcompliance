from fastapi import (
    APIRouter,
    Depends,
)
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.dependencies.auth import (
    get_current_user,
)
from app.models.user import User
from app.schemas.chat import ChatRequest
from app.services.chat_service import (
    ask_document_question,
    ask_question,
    clear_chat_history,
    get_chat_history,
)


router = APIRouter(
    prefix="/chat",
    tags=["Chat"],
)


@router.post("/ask")
def chat(
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    ),
):
    return ask_question(
        db=db,
        current_user=current_user,
        company_id=request.company_id,
        question=request.question,
    )


@router.post(
    "/document/{document_id}"
)
def chat_document(
    document_id: int,
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    ),
):
    return ask_document_question(
        db=db,
        current_user=current_user,
        company_id=request.company_id,
        document_id=document_id,
        question=request.question,
    )


@router.get(
    "/history/{company_id}"
)
def chat_history(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    ),
):
    return get_chat_history(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )


@router.delete(
    "/history/{company_id}"
)
def clear_history(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    ),
):
    return clear_chat_history(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )