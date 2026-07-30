from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.database import Base


class CompanyFramework(Base):
    __tablename__ = "company_frameworks"

    id = Column(Integer, primary_key=True, index=True)

    company_id = Column(
        Integer,
        ForeignKey("companies.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    framework_id = Column(
        Integer,
        ForeignKey("frameworks.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    status = Column(
        String(20),
        nullable=False,
        default="ACTIVE",   # ACTIVE, ARCHIVED
    )

    is_primary = Column(
        Boolean,
        default=False,
        nullable=False,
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
        back_populates="frameworks",
    )
    company_controls = relationship(
        "CompanyControl",
        back_populates="company_framework",
        cascade="all, delete-orphan",
    )

    framework = relationship(
        "Framework",
        back_populates="company_frameworks",
    )

    __table_args__ = (
        UniqueConstraint(
            "company_id",
            "framework_id",
            name="uq_company_framework",
        ),
    )