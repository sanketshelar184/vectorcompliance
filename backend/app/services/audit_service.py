from sqlalchemy.orm import Session

from app.models.audit import Audit
from app.models.audit_finding import AuditFinding
from app.models.company import Company
from app.models.user import User


# -----------------------------
# Audit CRUD
# -----------------------------

def create_audit(
    db: Session,
    current_user: User,
    company_id: int,
    framework_id: int | None,
    title: str,
    description: str | None,
    audit_type: str,
    scheduled_date,
    auditor_id: int | None,
):
    company = (
        db.query(Company)
        .filter(
            Company.id == company_id,
            Company.owner_id == current_user.id,
        )
        .first()
    )

    if not company:
        raise Exception("Company not found")

    audit = Audit(
        company_id=company_id,
        framework_id=framework_id,
        title=title,
        description=description,
        audit_type=audit_type,
        scheduled_date=scheduled_date,
        auditor_id=auditor_id,
    )

    db.add(audit)
    db.commit()
    db.refresh(audit)

    return audit


def get_company_audits(
    db: Session,
    current_user: User,
    company_id: int,
):
    return (
        db.query(Audit)
        .join(Company)
        .filter(
            Company.owner_id == current_user.id,
            Audit.company_id == company_id,
        )
        .order_by(Audit.created_at.desc())
        .all()
    )


def get_audit(
    db: Session,
    current_user: User,
    audit_id: int,
):
    return (
        db.query(Audit)
        .join(Company)
        .filter(
            Audit.id == audit_id,
            Company.owner_id == current_user.id,
        )
        .first()
    )


def update_audit(
    db: Session,
    current_user: User,
    audit_id: int,
    data,
):
    audit = get_audit(
        db,
        current_user,
        audit_id,
    )

    if not audit:
        return None

    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(audit, key, value)

    db.commit()
    db.refresh(audit)

    return audit


def delete_audit(
    db: Session,
    current_user: User,
    audit_id: int,
):
    audit = get_audit(
        db,
        current_user,
        audit_id,
    )

    if not audit:
        return False

    db.delete(audit)
    db.commit()

    return True


# -----------------------------
# Findings
# -----------------------------

def create_finding(
    db: Session,
    audit_id: int,
    control_id,
    risk_id,
    title,
    description,
    severity,
    recommendation,
):
    finding = AuditFinding(
        audit_id=audit_id,
        control_id=control_id,
        risk_id=risk_id,
        title=title,
        description=description,
        severity=severity,
        recommendation=recommendation,
    )

    db.add(finding)
    db.commit()
    db.refresh(finding)

    return finding


def get_findings(
    db: Session,
    audit_id: int,
):
    return (
        db.query(AuditFinding)
        .filter(
            AuditFinding.audit_id == audit_id
        )
        .all()
    )


def update_finding(
    db: Session,
    finding_id: int,
    data,
):
    finding = (
        db.query(AuditFinding)
        .filter(
            AuditFinding.id == finding_id
        )
        .first()
    )

    if not finding:
        return None

    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(finding, key, value)

    db.commit()
    db.refresh(finding)

    return finding


def delete_finding(
    db: Session,
    finding_id: int,
):
    finding = (
        db.query(AuditFinding)
        .filter(
            AuditFinding.id == finding_id
        )
        .first()
    )

    if not finding:
        return False

    db.delete(finding)
    db.commit()

    return True