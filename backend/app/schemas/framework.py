from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class FrameworkBase(BaseModel):
    name: str
    code: str
    version: str
    description: Optional[str] = None
    category: Optional[str] = None


class FrameworkCreate(FrameworkBase):
    pass


class FrameworkUpdate(BaseModel):
    name: Optional[str] = None
    version: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    is_active: Optional[bool] = None


class FrameworkResponse(FrameworkBase):
    id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)