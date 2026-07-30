from sqlalchemy import (
    Column,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.database import Base


class Audit(Base):
    __tablename__ = "audits"

    id = Column(Integer, primary_key=True, index=True)

    company_id = Column(
        Integer,
        ForeignKey("companies.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    framework_id = Column(
        Integer,
        ForeignKey("frameworks.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    title = Column(
        String(255),
        nullable=False,
    )

    description = Column(
        Text,
        nullable=True,
    )

    audit_type = Column(
        String(30),
        nullable=False,
        default="INTERNAL",
        # INTERNAL | EXTERNAL
    )

    status = Column(
        String(30),
        nullable=False,
        default="PLANNED",
        # PLANNED | IN_PROGRESS | COMPLETED | CANCELLED
    )

    scheduled_date = Column(
        Date,
        nullable=True,
    )

    completed_date = Column(
        Date,
        nullable=True,
    )

    auditor_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    company = relationship(
        "Company",
        back_populates="audits",
    )

    framework = relationship(
        "Framework",
        back_populates="audits",
    )

    auditor = relationship("User")
    findings = relationship(
        "AuditFinding",
        back_populates="audit",
        cascade="all, delete-orphan",
    )