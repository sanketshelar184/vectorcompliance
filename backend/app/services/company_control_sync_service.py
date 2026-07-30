from sqlalchemy.orm import Session

from app.models.control import Control
from app.models.company_control import CompanyControl


def sync_company_controls(
    db: Session,
    company_framework_id: int,
    compliance_result: dict,
):
    """
    Update CompanyControl statuses using Gemini compliance analysis.
    """

    passed = {
        item.strip().lower()
        for item in compliance_result.get("passed_controls", [])
    }

    missing = {
        item.strip().lower()
        for item in compliance_result.get("missing_controls", [])
    }

    company_controls = (
        db.query(CompanyControl)
        .filter(
            CompanyControl.company_framework_id == company_framework_id
        )
        .all()
    )

    updated = 0

    for company_control in company_controls:

        control = (
            db.query(Control)
            .filter(Control.id == company_control.control_id)
            .first()
        )

        if control is None:
            continue

        title = control.title.lower().strip()

        if title in passed:

            company_control.status = "COMPLIANT"
            company_control.score = 100
            company_control.notes = "Verified by AI"

            updated += 1

        elif title in missing:

            company_control.status = "NON_COMPLIANT"
            company_control.score = 0
            company_control.notes = "Missing according to AI"

            updated += 1

    db.commit()

    return {
        "updated_controls": updated
    }