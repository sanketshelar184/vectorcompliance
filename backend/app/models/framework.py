from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Integer,
    String,
    Text,
    Index,
)
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.db.database import Base


class Framework(Base):
    """
    Global compliance framework template.

    Examples:
        - ISO 27001
        - SOC 2
        - HIPAA
        - PCI DSS
        - GDPR
        - NIST CSF

    Frameworks are shared across all companies.
    Companies adopt them through the CompanyFramework table.
    """

    __tablename__ = "frameworks"

    id = Column(Integer, primary_key=True, index=True)

    # Display name
    name = Column(
        String(150),
        nullable=False,
    )
    controls = relationship(
        "Control",
        back_populates="framework",
        cascade="all, delete-orphan",
    )

    company_frameworks = relationship(
        "CompanyFramework",
        back_populates="framework",
        cascade="all, delete-orphan",
    )

    audits = relationship(
        "Audit",
        back_populates="framework",
    )
    # Unique internal code
    # ISO27001, SOC2, HIPAA...
    code = Column(
        String(50),
        nullable=False,
        unique=True,
        index=True,
    )

    # Framework version
    # Example:
    # 2022
    # v4.0
    version = Column(
        String(50),
        nullable=False,
    )

    description = Column(
        Text,
        nullable=True,
    )

    category = Column(
        String(100),
        nullable=True,
    )

    is_active = Column(
        Boolean,
        nullable=False,
        default=True,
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


Index(
    "ix_framework_code_version",
    Framework.code,
    Framework.version,
    unique=True,
)