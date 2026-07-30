from datetime import datetime
from typing import Literal

from pydantic import BaseModel, EmailStr


CompanyRole = Literal[
    "OWNER",
    "ADMIN",
    "COMPLIANCE_MANAGER",
    "AUDITOR",
    "VIEWER",
]


class CompanyMemberAdd(BaseModel):
    email: EmailStr
    role: CompanyRole = "VIEWER"


class CompanyMemberRoleUpdate(BaseModel):
    role: CompanyRole


class CompanyMemberResponse(BaseModel):
    id: int
    user_id: int
    full_name: str
    email: str
    role: str
    status: str
    joined_at: datetime

    class Config:
        from_attributes = True