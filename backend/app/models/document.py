from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    DateTime,
    Text,
)
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.db.database import Base


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    
    compliance_score = Column(Integer, nullable=True)

    compliance_analysis = Column(Text, nullable=True)
    
    company_id = Column(
        Integer,
        ForeignKey("companies.id"),
        nullable=False,
    )

    filename = Column(
        String,
        nullable=False,
    )

    stored_filename = Column(
        String,
        nullable=False,
    )

    text_content = Column(Text)

    summary = Column(
        Text,
        nullable=True,
    )

    keywords = Column(
        Text,
        nullable=True,
    )
    document_type = Column(
        String,
        nullable=True,
    )

    file_type = Column(String)

    file_size = Column(Integer)

    storage_path = Column(
        String,
        nullable=False,
    )

    status = Column(
        String,
        nullable=False,
        default="UPLOADED",
    )

    uploaded_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    company = relationship("Company")   
    evidences = relationship(
        "Evidence",
        back_populates="document",
    )