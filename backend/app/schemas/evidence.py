from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class EvidenceBase(BaseModel):
    title: str
    description: Optional[str] = None
    evidence_type: str = "DOCUMENT"


class EvidenceCreate(EvidenceBase):
    document_id: Optional[int] = None


class EvidenceUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None


class EvidenceResponse(EvidenceBase):
    id: int

    company_control_id: int
    document_id: Optional[int]

    status: str
    uploaded_by: int

    created_at: datetime
    updated_at: datetime
    storage_path: str | None = None
    original_filename: str | None = None

    verified_by: int | None = None
    verified_at: datetime | None = None

    expires_at: datetime | None = None
    model_config = ConfigDict(from_attributes=True)
    
    ai_summary: str | None = None
    ai_recommendations: str | None = None
    ai_confidence: float | None = None