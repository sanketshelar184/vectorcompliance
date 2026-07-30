from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.company import Company
from app.models.risk import Risk

from app.schemas.risk import (
    RiskCreate,
    RiskUpdate,
)


def create_risk(
    db: Session,
    current_user,
    company_id: int,
    data: RiskCreate,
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
        raise HTTPException(
            status_code=404,
            detail="Company not found",
        )

    risk = Risk(
        company_id=company.id,
        title=data.title,
        description=data.description,
        severity=data.severity,
        likelihood=data.likelihood,
        owner_id=data.owner_id,
    )

    db.add(risk)
    db.commit()
    db.refresh(risk)

    return risk


def get_risks(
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
        raise HTTPException(
            status_code=404,
            detail="Company not found",
        )

    return (
        db.query(Risk)
        .filter(Risk.company_id == company.id)
        .order_by(Risk.created_at.desc())
        .all()
    )


def update_risk(
    db: Session,
    current_user,
    risk_id: int,
    data: RiskUpdate,
):
    risk = (
        db.query(Risk)
        .join(Company)
        .filter(
            Risk.id == risk_id,
            Company.owner_id == current_user.id,
        )
        .first()
    )

    if risk is None:
        raise HTTPException(
            status_code=404,
            detail="Risk not found",
        )

    updates = data.model_dump(exclude_unset=True)

    for key, value in updates.items():
        setattr(risk, key, value)

    db.commit()
    db.refresh(risk)

    return risk


def delete_risk(
    db: Session,
    current_user,
    risk_id: int,
):
    risk = (
        db.query(Risk)
        .join(Company)
        .filter(
            Risk.id == risk_id,
            Company.owner_id == current_user.id,
        )
        .first()
    )

    if risk is None:
        raise HTTPException(
            status_code=404,
            detail="Risk not found",
        )

    db.delete(risk)
    db.commit()

    return {
        "message": "Risk deleted successfully"
    }