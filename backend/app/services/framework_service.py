from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models.framework import Framework
from app.schemas.framework import (
    FrameworkCreate,
    FrameworkUpdate,
)
from fastapi import HTTPException

from app.models.control import Control
from app.schemas.control import (
    ControlCreate,
    ControlUpdate,
)


def get_frameworks(db: Session):
    return (
        db.query(Framework)
        .order_by(Framework.name)
        .all()
    )


def get_framework(db: Session, framework_id: int):
    framework = (
        db.query(Framework)
        .filter(Framework.id == framework_id)
        .first()
    )

    if framework is None:
        raise HTTPException(
            status_code=404,
            detail="Framework not found",
        )

    return framework


def create_framework(
    db: Session,
    framework: FrameworkCreate,
):
    existing = (
        db.query(Framework)
        .filter(
            Framework.code == framework.code,
            Framework.version == framework.version,
        )
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Framework version already exists",
        )

    db_framework = Framework(
        **framework.model_dump()
    )

    db.add(db_framework)
    db.commit()
    db.refresh(db_framework)

    return db_framework


def update_framework(
    db: Session,
    framework_id: int,
    data: FrameworkUpdate,
):
    framework = get_framework(
        db,
        framework_id,
    )

    update_data = data.model_dump(
        exclude_unset=True
    )

    for key, value in update_data.items():
        setattr(
            framework,
            key,
            value,
        )

    db.commit()
    db.refresh(framework)

    return framework


def deactivate_framework(
    db: Session,
    framework_id: int,
):
    framework = get_framework(
        db,
        framework_id,
    )

    framework.is_active = False

    db.commit()
    db.refresh(framework)

    return framework

def get_framework_controls(
    db: Session,
    framework_id: int,
):
    framework = (
        db.query(Framework)
        .filter(Framework.id == framework_id)
        .first()
    )

    if framework is None:
        raise HTTPException(
            status_code=404,
            detail="Framework not found",
        )

    return (
        db.query(Control)
        .filter(Control.framework_id == framework_id)
        .order_by(Control.control_code)
        .all()
    )


def create_control(
    db: Session,
    framework_id: int,
    control: ControlCreate,
):
    framework = (
        db.query(Framework)
        .filter(Framework.id == framework_id)
        .first()
    )

    if framework is None:
        raise HTTPException(
            status_code=404,
            detail="Framework not found",
        )

    existing = (
        db.query(Control)
        .filter(
            Control.framework_id == framework_id,
            Control.control_code == control.control_code,
        )
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Control already exists",
        )

    db_control = Control(
        framework_id=framework_id,
        control_code=control.control_code,
        title=control.title,
        description=control.description,
        category=control.category,
        priority=control.priority,
    )

    db.add(db_control)
    db.commit()
    db.refresh(db_control)

    return db_control