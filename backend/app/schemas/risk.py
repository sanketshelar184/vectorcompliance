from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class RiskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    severity: str = "MEDIUM"
    likelihood: str = "MEDIUM"
    owner_id: Optional[int] = None


class RiskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    severity: Optional[str] = None
    likelihood: Optional[str] = None
    status: Optional[str] = None
    owner_id: Optional[int] = None


class RiskResponse(BaseModel):
    id: int
    company_id: int

    title: str
    description: Optional[str]

    severity: str
    likelihood: str
    status: str

    owner_id: Optional[int]

    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True