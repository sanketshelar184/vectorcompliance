from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.database import Base
from sqlalchemy import Float


class Evidence(Base):
    __tablename__ = "evidences"

    id = Column(Integer, primary_key=True, index=True)

    company_control_id = Column(
        Integer,
        ForeignKey("company_controls.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    document_id = Column(
        Integer,
        ForeignKey("documents.id", ondelete="SET NULL"),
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

    evidence_type = Column(
        String(50),
        nullable=False,
        default="DOCUMENT",
        # DOCUMENT
        # SCREENSHOT
        # POLICY
        # CERTIFICATE
        # LOG
        # OTHER
    )

    status = Column(
        String(30),
        nullable=False,
        default="PENDING",
        # PENDING
        # VERIFIED
        # REJECTED
    )

    uploaded_by = Column(
        Integer,
        ForeignKey("users.id"),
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

    company_control = relationship(
        "CompanyControl",
        back_populates="evidences",
    )
    document = relationship(
        "Document",
        back_populates="evidences",
    )
    user = relationship("User")
    
stored_filename = Column(
    String(255),
    nullable=True,
)

original_filename = Column(
    String(255),
    nullable=True,
)

verified_by = Column(
    Integer,
    ForeignKey("users.id"),
    nullable=True,
)

verified_at = Column(
    DateTime(timezone=True),
    nullable=True,
)

expires_at = Column(
    DateTime(timezone=True),
    nullable=True,
)

ai_summary = Column(
    Text,
    nullable=True,
)

ai_recommendations = Column(
    Text,
    nullable=True,
)




ai_confidence = Column(
    Float,
    nullable=True,
)    