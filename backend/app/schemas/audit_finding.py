from datetime import datetime
from pydantic import BaseModel


class AuditFindingCreate(BaseModel):
    audit_id: int

    control_id: int | None = None
    risk_id: int | None = None

    title: str
    description: str | None = None

    severity: str = "MEDIUM"

    recommendation: str | None = None


class AuditFindingUpdate(BaseModel):
    title: str | None = None
    description: str | None = None

    severity: str | None = None
    status: str | None = None

    recommendation: str | None = None


class AuditFindingResponse(BaseModel):
    id: int

    audit_id: int
    control_id: int | None
    risk_id: int | None

    title: str
    description: str | None

    severity: str
    status: str

    recommendation: str |None

    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True