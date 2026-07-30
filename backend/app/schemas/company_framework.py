from datetime import datetime
from pydantic import BaseModel

class CompanyFrameworkResponse(BaseModel):
    id: int

    framework_id: int

    framework_name: str

    status: str

    is_primary: bool

    progress: int

    created_at: datetime

    class Config:
        from_attributes = True