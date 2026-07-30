from datetime import datetime
from typing import Optional
from app.core.constants import TaskStatus, TaskPriority
priority: TaskPriority = TaskPriority.MEDIUM
from pydantic import BaseModel


class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    priority: str = "MEDIUM"
    assignee: Optional[str] = None
    due_date: Optional[datetime] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[str] = None
    status: TaskStatus = TaskStatus.OPEN
    assignee: Optional[str] = None
    due_date: Optional[datetime] = None


class TaskResponse(BaseModel):
    id: int
    company_id: int
    title: str
    description: Optional[str]
    priority: str
    priority: TaskPriority = TaskPriority.MEDIUM
    
    assignee: Optional[str]
    due_date: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True