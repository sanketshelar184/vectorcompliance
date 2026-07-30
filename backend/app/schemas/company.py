from typing import Optional

from pydantic import BaseModel


class CompanyCreate(BaseModel):
    name: str
    industry: Optional[str] = None
    country: Optional[str] = None

    company_size: Optional[str] = None

    ai_analysis_enabled: Optional[bool] = None
    auto_analysis_enabled: Optional[bool] = None
    email_notifications_enabled: Optional[bool] = None
    weekly_reports_enabled: Optional[bool] = None

    website: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None

    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    postal_code: Optional[str] = None

    logo_url: Optional[str] = None


class CompanyUpdate(BaseModel):
    name: Optional[str] = None
    industry: Optional[str] = None
    country: Optional[str] = None

    company_size: Optional[str] = None

    ai_analysis_enabled: Optional[bool] = None
    auto_analysis_enabled: Optional[bool] = None
    email_notifications_enabled: Optional[bool] = None
    weekly_reports_enabled: Optional[bool] = None

    website: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None

    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    postal_code: Optional[str] = None

    logo_url: Optional[str] = None

    status: Optional[str] = None


class CompanyResponse(BaseModel):
    id: int
    name: str

    industry: Optional[str] = None
    country: Optional[str] = None
    company_size: Optional[str] = None

    ai_analysis_enabled: bool = True
    auto_analysis_enabled: bool = True
    email_notifications_enabled: bool = True
    weekly_reports_enabled: bool = False

    website: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None

    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    postal_code: Optional[str] = None

    logo_url: Optional[str] = None

    status: str
    owner_id: int

    class Config:
        from_attributes = True
