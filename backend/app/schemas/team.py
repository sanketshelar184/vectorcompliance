from pydantic import BaseModel, EmailStr
from datetime import datetime


class TeamInviteCreate(BaseModel):
    email: EmailStr
    role: str


class TeamInviteResponse(BaseModel):
    id: int
    email: EmailStr
    role: str
    token: str
    status: str
    invited_by: int | None
    accepted_by: int | None
    expires_at: datetime
    created_at: datetime
    accepted_at: datetime | None


class OwnerProfileResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    plan_tier: str
    account_role: str
    is_owner: bool


class OwnerCompanySummary(BaseModel):
    id: int
    name: str
    document_count: int
    member_count: int


class OwnerDashboardSummaryResponse(BaseModel):
    total_companies: int
    total_documents: int
    total_members: int
    companies: list[OwnerCompanySummary]


class OwnerUserSummary(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    company_count: int
    document_count: int


class OwnerUsersResponse(BaseModel):
    total_users: int
    users: list[OwnerUserSummary]


class OwnerMetricCard(BaseModel):
    label: str
    value: str
    detail: str | None = None


class OwnerTopCompanySummary(BaseModel):
    id: int
    name: str
    company_size: str | None
    industry: str
    documents: int
    risks: int
    audits: int
    average_score: int


class OwnerStatusSummary(BaseModel):
    total: int
    open: int
    in_progress: int
    completed: int


class OwnerEvidenceStatusSummary(BaseModel):
    total: int
    pending: int
    verified: int
    rejected: int


class OwnerTaskStatusSummary(BaseModel):
    total: int
    open: int
    in_progress: int
    completed: int


class OwnerDashboardInsightsResponse(BaseModel):
    metrics: list[OwnerMetricCard]
    companies: list[OwnerTopCompanySummary]
    status: dict[
        str,
        OwnerStatusSummary
        | OwnerEvidenceStatusSummary
        | OwnerTaskStatusSummary
    ]
    recent_activity: list[dict[str, str]]
    health: list[dict[str, str | int]]
