from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Integer,
    String,
)
from sqlalchemy.orm import relationship

from app.db.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    full_name = Column(
        String,
        nullable=False,
    )

    email = Column(
        String,
        unique=True,
        index=True,
        nullable=False,
    )

    hashed_password = Column(
        String,
        nullable=False,
    )

    plan_tier = Column(
        String,
        nullable=False,
        default="free",
        server_default="free",
    )

    account_role = Column(
        String,
        nullable=False,
        default="USER",
        server_default="USER",
    )

    is_owner = Column(
        Boolean,
        nullable=False,
        default=False,
        server_default="false",
    )

    email_verified = Column(
        Boolean,
        nullable=False,
        default=False,
        server_default="false",
    )

    email_verification_token = Column(
        String,
        nullable=True,
        index=True,
    )

    email_verification_token_expires_at = Column(
        DateTime(timezone=True),
        nullable=True,
    )

    password_reset_token = Column(
        String,
        nullable=True,
        index=True,
    )

    password_reset_token_expires_at = Column(
        DateTime(timezone=True),
        nullable=True,
    )

    companies = relationship(
        "Company",
        back_populates="owner",
    )

    company_memberships = relationship(
        "CompanyMember",
        back_populates="user",
        cascade="all, delete-orphan",
    )
