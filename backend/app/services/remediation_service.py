from sqlalchemy.orm import Session

from app.models.company import Company
from app.models.document import Document

from app.schemas.task import TaskCreate
from app.services.notification_service import create_notification
from app.services.task_service import create_task
from app.services.ai_service import generate_tasks_from_analysis


def generate_remediation_tasks(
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

    documents = (
        db.query(Document)
        .filter(Document.company_id == company.id)
        .all()
    )

    created = []

    for document in documents:

        if not document.compliance_analysis:
            continue

        tasks = generate_tasks_from_analysis(
            document.compliance_analysis
        )

        for task in tasks:

            created.append(
                create_task(
                    db=db,
                    current_user=current_user,
                    company_id=company.id,
                    data=TaskCreate(
                        title=task["title"],
                        description=task["description"],
                        priority=task["priority"],
                        assignee=None,
                        due_date=None,
                    ),
                )
            )
    create_notification(
        db=db,
        company_id=company.id,
        title="AI Tasks Generated",
        message=f"{len(created)} remediation tasks were created by AI.",
        type="AI",
    )
    return created