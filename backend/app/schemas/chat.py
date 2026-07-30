from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    company_id: int
    question: str = Field(
        min_length=1,
        max_length=2000,
    )


class ChatSource(BaseModel):
    document_id: int
    filename: str
    page: int | None = None
    chunk_index: int | None = None
    score: float
    preview: str


class ChatAction(BaseModel):
    id: str
    label: str


class ChatResponse(BaseModel):
    answer: str
    sources: list[ChatSource] = []
    actions: list[ChatAction] = []


class ChatHistoryMessage(BaseModel):
    id: int
    role: str
    content: str
    document_id: int | None = None
    sources: list[dict[str, Any]] = []
    created_at: datetime


class ChatHistoryResponse(BaseModel):
    conversation_id: int | None = None
    messages: list[ChatHistoryMessage] = []


class ClearChatResponse(BaseModel):
    message: str