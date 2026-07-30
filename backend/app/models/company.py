from sqlalchemy import (
    Column,
    Boolean,
    Enum,
    ForeignKey,
    Integer,
    String,
)
from sqlalchemy.orm import relationship

from app.db.database import Base


class Company(Base):
    __tablename__ = "companies"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    name = Column(
        String,
        nullable=False,
    )

    industry = Column(
        String,
        nullable=False,
    )

    country = Column(
        String,
        nullable=False,
    )

    owner_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True,
    )

    company_size = Column(
        String,
        nullable=True,
    )

    website = Column(
        String,
        nullable=True,
    )
    members = relationship(
        "CompanyMember",
        back_populates="company",
        cascade="all, delete-orphan",
    )
    email = Column(
        String,
        nullable=True,
    )

    phone = Column(
        String,
        nullable=True,
    )

    address = Column(
        String,
        nullable=True,
    )

    city = Column(
        String,
        nullable=True,
    )

    state = Column(
        String,
        nullable=True,
    )

    postal_code = Column(
        String,
        nullable=True,
    )

    logo_url = Column(
        String,
        nullable=True,
    )

    ai_analysis_enabled = Column(
        Boolean,
        nullable=False,
        default=True,
    )

    auto_analysis_enabled = Column(
        Boolean,
        nullable=False,
        default=True,
    )

    email_notifications_enabled = Column(
        Boolean,
        nullable=False,
        default=True,
    )

    weekly_reports_enabled = Column(
        Boolean,
        nullable=False,
        default=False,
    )

    status = Column(
        Enum(
            "ACTIVE",
            "INACTIVE",
            "ARCHIVED",
            name="company_status",
        ),
        default="ACTIVE",
        nullable=False,
    )

    owner = relationship(
        "User",
        back_populates="companies",
    )

    frameworks = relationship(
        "CompanyFramework",
        back_populates="company",
        cascade="all, delete-orphan",
    )

    risks = relationship(
        "Risk",
        back_populates="company",
        cascade="all, delete-orphan",
    )

    audits = relationship(
        "Audit",
        back_populates="company",
        cascade="all, delete-orphan",
    )
