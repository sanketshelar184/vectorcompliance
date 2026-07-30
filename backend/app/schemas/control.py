from typing import Optional

from pydantic import BaseModel


class ControlCreate(BaseModel):
    control_code: str
    title: str
    description: Optional[str] = None
    category: Optional[str] = None
    priority: str = "MEDIUM"


class ControlUpdate(BaseModel):
    control_code: Optional[str] = None
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    priority: Optional[str] = None
    is_active: Optional[bool] = None


class ControlResponse(BaseModel):
    id: int
    framework_id: int
    control_code: str
    title: str
    description: Optional[str]
    category: Optional[str]
    priority: str
    is_active: bool

    class Config:
        from_attributes = True