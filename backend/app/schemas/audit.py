from datetime import date, datetime
from pydantic import BaseModel


class AuditCreate(BaseModel):
    company_id: int
    framework_id: int | None = None

    title: str
    description: str | None = None

    audit_type: str = "INTERNAL"

    scheduled_date: date | None = None

    auditor_id: int | None = None


class AuditUpdate(BaseModel):
    title: str | None = None
    description: str | None = None

    audit_type: str | None = None
    status: str | None = None

    scheduled_date: date | None = None
    completed_date: date | None = None

    auditor_id: int | None = None


class AuditResponse(BaseModel):
    id: int

    company_id: int
    framework_id: int | None

    title: str
    description: str | None

    audit_type: str
    status: str

    scheduled_date: date | None
    completed_date: date | None

    auditor_id: int | None

    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True