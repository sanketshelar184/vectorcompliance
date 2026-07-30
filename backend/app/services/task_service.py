from sqlalchemy.orm import Session
from app.core.responses import success
from app.models.task import Task
from app.models.company import Company
from app.core.constants import TaskStatus, TaskPriority
from app.schemas.task import (
    TaskCreate,
    TaskUpdate,
)


def create_task(
    db: Session,
    current_user,
    company_id: int,
    data: TaskCreate,
):
    company = (
        db.query(Company)
        .filter(
            Company.id == company_id,
            Company.owner_id == current_user.id,
        )
        .first()
    )

    if company is None:
        raise ValueError("Company not found")

    task = Task(
        company_id=company.id,
        title=data.title,
        description=data.description,
        priority=data.priority,
        assignee=data.assignee,
        due_date=data.due_date,
    )

    db.add(task)
    db.commit()
    db.refresh(task)

    return task


def get_tasks(
    db: Session,
    current_user,
    company_id: int,
):
    company = (
        db.query(Company)
        .filter(
            Company.id == company_id,
            Company.owner_id == current_user.id,
        )
        .first()
    )

    if company is None:
        raise ValueError("Company not found")

    return (
        db.query(Task)
        .filter(Task.company_id == company.id)
        .order_by(Task.created_at.desc())
        .all()
    )


def update_task(
    db: Session,
    current_user,
    task_id: int,
    data: TaskUpdate,
):
    task = (
        db.query(Task)
        .join(Company)
        .filter(
            Task.id == task_id,
            Company.owner_id == current_user.id,
        )
        .first()
    )

    if task is None:
        raise ValueError("Task not found")

    updates = data.model_dump(exclude_unset=True)

    for key, value in updates.items():
        setattr(task, key, value)

    db.commit()
    db.refresh(task)

    return task


def delete_task(
    db: Session,
    current_user,
    task_id: int,
):
    task = (
        db.query(Task)
        .join(Company)
        .filter(
            Task.id == task_id,
            Company.owner_id == current_user.id,
        )
        .first()
    )

    if task is None:
        raise ValueError("Task not found")

    db.delete(task)
    db.commit()

    return success(
        message="Task deleted successfully"
    )