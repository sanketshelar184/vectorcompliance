from sqlalchemy import Column, DateTime, Enum, ForeignKey, Integer, String
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.database import Base


class TeamInvite(Base):
    __tablename__ = "team_invites"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, nullable=False, index=True)
    role = Column(
        Enum(
            "ADMIN",
            "SUPPORT",
            "DEVELOPER",
            "VIEWER",
            name="team_invite_role",
        ),
        nullable=False,
        default="SUPPORT",
    )
    token = Column(String, nullable=False, unique=True, index=True)
    status = Column(
        Enum(
            "PENDING",
            "ACCEPTED",
            "REVOKED",
            name="team_invite_status",
        ),
        nullable=False,
        default="PENDING",
    )
    invited_by = Column(
        Integer,
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )
    accepted_by = Column(
        Integer,
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )
    expires_at = Column(DateTime(timezone=True), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    accepted_at = Column(DateTime(timezone=True), nullable=True)

    inviter = relationship("User", foreign_keys=[invited_by])
    accepter = relationship("User", foreign_keys=[accepted_by])
