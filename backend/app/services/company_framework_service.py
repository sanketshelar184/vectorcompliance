from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models.company import Company
from app.models.framework import Framework
from app.models.control import Control
from app.models.company_framework import CompanyFramework
from app.models.company_control import CompanyControl

def get_company_frameworks(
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

    frameworks = (
        db.query(CompanyFramework)
        .filter(
            CompanyFramework.company_id == company_id,
        )
        .all()
    )

    result = []

    for framework in frameworks:

        total = len(framework.company_controls)

        completed = len(
            [
                c
                for c in framework.company_controls
                if c.status == "COMPLIANT"
            ]
        )

        progress = 0

        if total > 0:
            progress = int((completed / total) * 100)

        result.append(
            {
                "id": framework.id,
                "framework_id": framework.framework_id,
                "framework_name": framework.framework.name,
                "status": framework.status,
                "is_primary": framework.is_primary,
                "created_at": framework.created_at,
                "progress": progress,
            }
        )

    return result
    
def get_company_controls(
    db: Session,
    current_user,
    company_id: int,
    company_framework_id: int,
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

    company_framework = (
        db.query(CompanyFramework)
        .filter(
            CompanyFramework.id == company_framework_id,
            CompanyFramework.company_id == company_id,
        )
        .first()
    )

    if company_framework is None:
        raise HTTPException(
            status_code=404,
            detail="Framework not adopted",
        )

    return (
        db.query(CompanyControl)
        .filter(
            CompanyControl.company_framework_id == company_framework_id,
        )
        .all()
    )    
def adopt_framework(
    db: Session,
    current_user,
    company_id: int,
    framework_id: int,
):
    # Verify company ownership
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

    # Verify framework exists
    framework = (
        db.query(Framework)
        .filter(
            Framework.id == framework_id,
            Framework.is_active == True,
        )
        .first()
    )

    if framework is None:
        raise HTTPException(
            status_code=404,
            detail="Framework not found",
        )

    # Prevent duplicate adoption
    existing = (
        db.query(CompanyFramework)
        .filter(
            CompanyFramework.company_id == company_id,
            CompanyFramework.framework_id == framework_id,
        )
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Framework already adopted",
        )

    # Create company framework
    company_framework = CompanyFramework(
        company_id=company_id,
        framework_id=framework_id,
        status="ACTIVE",
    )

    db.add(company_framework)
    db.commit()
    db.refresh(company_framework)

    # Load framework controls
    controls = (
        db.query(Control)
        .filter(
            Control.framework_id == framework_id,
            Control.is_active == True,
        )
        .all()
    )

    # Create company controls
    for control in controls:
        db.add(
            CompanyControl(
                company_framework_id=company_framework.id,
                control_id=control.id,
                status="NOT_ASSESSED",
                score=0,
            )
        )

    db.commit()

    return {
        "message": "Framework adopted successfully",
        "company_framework_id": company_framework.id,
        "controls_created": len(controls),
    }
 

