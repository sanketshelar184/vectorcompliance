from sqlalchemy.orm import Session
import threading

from app.models.notification import Notification
from app.models.company import Company
from app.services.brevo_email_service import send_brevo_email


def get_notifications(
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
        db.query(Notification)
        .filter(
            Notification.company_id == company.id
        )
        .order_by(Notification.created_at.desc())
        .all()
    )

def create_notification(
    db: Session,
    company_id: int,
    title: str,
    message: str,
    type: str,
):
    company = (
        db.query(Company)
        .filter(Company.id == company_id)
        .first()
    )

    if company is None:
        raise ValueError("Company not found")

    notification = Notification(
        company_id=company_id,
        title=title,
        message=message,
        type=type,
    )

    db.add(notification)
    db.commit()

    db.refresh(notification)

    if company.email_notifications_enabled and company.email:
        def _send_alert() -> None:
            try:
                send_brevo_email(
                    to_email=company.email,
                    to_name=company.name,
                    subject=title,
                    html_content=f"""
                    <html>
                      <body>
                        <h2>{title}</h2>
                        <p>{message}</p>
                        <p style="color:#666;font-size:12px">
                          Sent by VectorCompliance AI
                        </p>
                      </body>
                    </html>
                    """,
                    text_content=f"{title}\n\n{message}",
                )
            except Exception as exc:
                print(f"Email alert failed: {exc}")

        threading.Thread(target=_send_alert, daemon=True).start()

    return notification

def mark_as_read(
    db: Session,
    current_user,
    notification_id: int,
):
    notification = (
        db.query(Notification)
        .join(Company)
        .filter(
            Notification.id == notification_id,
            Company.owner_id == current_user.id,
        )
        .first()
    )

    if notification is None:
        raise ValueError("Notification not found")

    notification.is_read = 1

    db.commit()

    return notification
