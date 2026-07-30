from datetime import datetime

from pydantic import BaseModel


class NotificationResponse(BaseModel):
    id: int
    title: str
    message: str
    type: str
    is_read: int
    created_at: datetime

    model_config = {
        "from_attributes": True
    }