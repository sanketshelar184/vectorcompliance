from sqlalchemy import (
    Column,
    DateTime,
    Enum,
    ForeignKey,
    Integer,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.database import Base


class CompanyMember(Base):
    __tablename__ = "company_members"

    __table_args__ = (
        UniqueConstraint(
            "company_id",
            "user_id",
            name="uq_company_member_company_user",
        ),
    )

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    company_id = Column(
        Integer,
        ForeignKey(
            "companies.id",
            ondelete="CASCADE",
        ),
        nullable=False,
        index=True,
    )

    user_id = Column(
        Integer,
        ForeignKey(
            "users.id",
            ondelete="CASCADE",
        ),
        nullable=False,
        index=True,
    )

    role = Column(
        Enum(
            "OWNER",
            "ADMIN",
            "COMPLIANCE_MANAGER",
            "AUDITOR",
            "VIEWER",
            name="company_member_role",
        ),
        nullable=False,
        default="VIEWER",
    )

    status = Column(
        Enum(
            "ACTIVE",
            "INACTIVE",
            name="company_member_status",
        ),
        nullable=False,
        default="ACTIVE",
    )

    joined_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    company = relationship(
        "Company",
        back_populates="members",
    )

    user = relationship(
        "User",
        back_populates="company_memberships",
    )