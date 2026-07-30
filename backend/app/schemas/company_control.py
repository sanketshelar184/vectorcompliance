from typing import Optional
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class CompanyControlUpdate(BaseModel):
    status: str
    score: int
    notes: Optional[str] = None


class CompanyControlResponse(BaseModel):
    id: int
    company_framework_id: int
    control_id: int

    status: str
    score: int
    notes: Optional[str]

    last_assessed_at: Optional[datetime]

    created_at: datetime
    updated_at: datetime

    # NEW FIELDS
    control_name: Optional[str] = None
    description: Optional[str] = None
    framework_name: Optional[str] = None

    evidence_count: int = 0

    compliance_score: int = 0

    ai_summary: Optional[str] = None
    ai_confidence: float = 0

    model_config = ConfigDict(from_attributes=True)