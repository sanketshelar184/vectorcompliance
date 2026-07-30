from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.database import Base


class CompanyControl(Base):
    __tablename__ = "company_controls"

    id = Column(Integer, primary_key=True, index=True)

    company_framework_id = Column(
        Integer,
        ForeignKey("company_frameworks.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    control_id = Column(
        Integer,
        ForeignKey("controls.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    status = Column(
        String(30),
        nullable=False,
        default="NOT_ASSESSED",
        # NOT_ASSESSED
        # COMPLIANT
        # PARTIALLY_COMPLIANT
        # NON_COMPLIANT
        # NOT_APPLICABLE
    )

    score = Column(
        Integer,
        nullable=False,
        default=0,
    )

    notes = Column(
        Text,
        nullable=True,
    )

    last_assessed_at = Column(
        DateTime(timezone=True),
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

    company_framework = relationship(
        "CompanyFramework",
        back_populates="company_controls",
    )
    evidences = relationship(
        "Evidence",
        back_populates="company_control",
        cascade="all, delete-orphan",
    ) 
    control = relationship(
        "Control",
        back_populates="company_controls",
    )
    __table_args__ = (
        UniqueConstraint(
            "company_framework_id",
            "control_id",
            name="uq_company_control",
        ),
    )