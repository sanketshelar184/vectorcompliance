from sqlalchemy.orm import Session

from app.models.company_control import CompanyControl
from app.models.control import Control

def assess_company_control(
    db: Session,
    company_control_id: int,
):
    """
    Assess one company control using AI.
    """

    company_control = (
        db.query(CompanyControl)
        .filter(
            CompanyControl.id == company_control_id,
        )
        .first()
    )

    if company_control is None:
        return None

    control = (
        db.query(Control)
        .filter(
            Control.id == company_control.control_id,
        )
        .first()
    )

    if control is None:
        return None

    return {
        "company_control_id": company_control.id,
        "control_id": control.id,
        "control_code": control.control_code,
        "title": control.title,
        "description": control.description,
        "category": control.category,
    }