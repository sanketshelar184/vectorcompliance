import json
from typing import Any

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.chat_conversation import (
    ChatConversation,
)
from app.models.chat_message import ChatMessage
from app.models.company import Company
from app.models.document import Document

from app.services.ai_service import ask_llm
from app.services.search_service import (
    search_chunks,
    search_document_chunks,
)
from app.services.plan_service import (
    enforce_ai_message_limit,
    get_history_cutoff,
)


ACTIONS = [
    {
        "id": "generate_tasks",
        "label": "Generate Tasks",
    },
    {
        "id": "executive_report",
        "label": "Executive Report",
    },
    {
        "id": "gap_analysis",
        "label": "Gap Analysis",
    },
    {
        "id": "export_pdf",
        "label": "Export PDF",
    },
]


def verify_company_access(
    db: Session,
    current_user,
    company_id: int,
) -> Company:
    company = (
        db.query(Company)
        .filter(
            Company.id == company_id,
            Company.owner_id == current_user.id,
        )
        .first()
    )

    if company is None:
        raise HTTPException(
            status_code=404,
            detail="Company not found",
        )

    return company


def get_or_create_conversation(
    db: Session,
    current_user,
    company_id: int,
) -> ChatConversation:
    verify_company_access(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )

    conversation = (
        db.query(ChatConversation)
        .filter(
            ChatConversation.company_id
            == company_id,
            ChatConversation.user_id
            == current_user.id,
        )
        .first()
    )

    if conversation is not None:
        return conversation

    conversation = ChatConversation(
        company_id=company_id,
        user_id=current_user.id,
    )

    db.add(conversation)
    db.commit()
    db.refresh(conversation)

    return conversation


def save_message(
    db: Session,
    conversation_id: int,
    role: str,
    content: str,
    document_id: int | None = None,
    sources: list[dict[str, Any]]
    | None = None,
) -> ChatMessage:
    message = ChatMessage(
        conversation_id=conversation_id,
        document_id=document_id,
        role=role,
        content=content,
        sources=(
            json.dumps(sources)
            if sources
            else None
        ),
    )

    db.add(message)
    db.commit()
    db.refresh(message)

    return message


def ask_question(
    db: Session,
    current_user,
    company_id: int,
    question: str,
):
    question = question.strip()

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Question is required",
        )

    enforce_ai_message_limit(
        db=db,
        current_user=current_user,
    )

    conversation = get_or_create_conversation(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )

    save_message(
        db=db,
        conversation_id=conversation.id,
        role="user",
        content=question,
    )

    results = search_chunks(
        question,
        company_id,
    )

    context_parts: list[str] = []
    sources: list[dict[str, Any]] = []

    for result in results:
        payload = result.payload or {}

        document_id = payload.get(
            "document_id"
        )

        chunk_text = str(
            payload.get("text", "")
        ).strip()

        if not document_id or not chunk_text:
            continue

        document = (
            db.query(Document)
            .filter(
                Document.id == document_id,
                Document.company_id
                == company_id,
            )
            .first()
        )

        if document is None:
            continue

        context_parts.append(chunk_text)

        sources.append(
            {
                "document_id": document.id,
                "filename": document.filename,
                "page": payload.get(
                    "page_number"
                ),
                "chunk_index": payload.get(
                    "chunk_index"
                ),
                "score": round(
                    float(result.score),
                    3,
                ),
                "preview": (
                    chunk_text[:250] + "..."
                    if len(chunk_text) > 250
                    else chunk_text
                ),
            }
        )

    context = "\n\n".join(
        context_parts
    )

    if not context:
        answer = (
            "I could not find valid document "
            "content for this company. Please "
            "upload a relevant document and try "
            "again."
        )

        save_message(
            db=db,
            conversation_id=conversation.id,
            role="assistant",
            content=answer,
        )

        return {
            "answer": answer,
            "sources": [],
            "actions": [],
        }

    try:
        answer = ask_llm(
            context=context,
            question=question,
        )

    except Exception as error:
        answer = (
            "The AI service is temporarily "
            "unavailable. Please try again later."
        )

    save_message(
        db=db,
        conversation_id=conversation.id,
        role="assistant",
        content=answer,
        sources=sources,
    )

    return {
        "answer": answer,
        "sources": sources,
        "actions": ACTIONS,
    }


def ask_document_question(
    db: Session,
    current_user,
    company_id: int,
    document_id: int,
    question: str,
):
    verify_company_access(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )

    document = (
        db.query(Document)
        .filter(
            Document.id == document_id,
            Document.company_id
            == company_id,
        )
        .first()
    )

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Document not found",
        )

    enforce_ai_message_limit(
        db=db,
        current_user=current_user,
    )

    conversation = get_or_create_conversation(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )

    save_message(
        db=db,
        conversation_id=conversation.id,
        role="user",
        content=question,
        document_id=document.id,
    )

    results = search_document_chunks(
        question,
        document_id,
    )

    context_parts: list[str] = []
    sources: list[dict[str, Any]] = []

    for result in results:
        payload = result.payload or {}

        payload_document_id = payload.get(
            "document_id"
        )

        chunk_text = str(
            payload.get("text", "")
        ).strip()

        if (
            payload_document_id
            != document_id
            or not chunk_text
        ):
            continue

        context_parts.append(chunk_text)

        sources.append(
            {
                "document_id": document.id,
                "filename": document.filename,
                "page": payload.get(
                    "page_number"
                ),
                "chunk_index": payload.get(
                    "chunk_index"
                ),
                "score": round(
                    float(result.score),
                    3,
                ),
                "preview": (
                    chunk_text[:250] + "..."
                    if len(chunk_text) > 250
                    else chunk_text
                ),
            }
        )

    context = "\n\n".join(
        context_parts
    )

    if not context:
        answer = (
            "I could not find valid content "
            "for this document."
        )

        save_message(
            db=db,
            conversation_id=conversation.id,
            role="assistant",
            content=answer,
            document_id=document.id,
        )

        return {
            "answer": answer,
            "sources": [],
            "actions": [],
        }

    try:
        answer = ask_llm(
            context=context,
            question=question,
        )

    except Exception as error:
        answer = (
            "The AI service is temporarily "
            "unavailable. Please try again later."
        )

    save_message(
        db=db,
        conversation_id=conversation.id,
        role="assistant",
        content=answer,
        document_id=document.id,
        sources=sources,
    )

    return {
        "answer": answer,
        "sources": sources,
        "actions": ACTIONS,
    }


def get_chat_history(
    db: Session,
    current_user,
    company_id: int,
):
    verify_company_access(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )

    conversation = (
        db.query(ChatConversation)
        .filter(
            ChatConversation.company_id
            == company_id,
            ChatConversation.user_id
            == current_user.id,
        )
        .first()
    )

    if conversation is None:
        return {
            "conversation_id": None,
            "messages": [],
        }

    messages = (
        db.query(ChatMessage)
        .filter(
            ChatMessage.conversation_id
            == conversation.id,
            ChatMessage.created_at
            >= get_history_cutoff(current_user),
        )
        .order_by(
            ChatMessage.created_at.asc(),
            ChatMessage.id.asc(),
        )
        .all()
    )

    history = []

    for message in messages:
        parsed_sources = []

        if message.sources:
            try:
                parsed_sources = json.loads(
                    message.sources
                )
            except json.JSONDecodeError:
                parsed_sources = []

        history.append(
            {
                "id": message.id,
                "role": message.role,
                "content": message.content,
                "document_id": (
                    message.document_id
                ),
                "sources": parsed_sources,
                "created_at": (
                    message.created_at
                ),
            }
        )

    return {
        "conversation_id": conversation.id,
        "messages": history,
    }


def clear_chat_history(
    db: Session,
    current_user,
    company_id: int,
):
    verify_company_access(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )

    conversation = (
        db.query(ChatConversation)
        .filter(
            ChatConversation.company_id
            == company_id,
            ChatConversation.user_id
            == current_user.id,
        )
        .first()
    )

    if conversation is None:
        return {
            "message": (
                "Conversation is already empty"
            )
        }

    (
        db.query(ChatMessage)
        .filter(
            ChatMessage.conversation_id
            == conversation.id
        )
        .delete(
            synchronize_session=False
        )
    )

    db.commit()

    return {
        "message": (
            "Conversation cleared successfully"
        )
    }
