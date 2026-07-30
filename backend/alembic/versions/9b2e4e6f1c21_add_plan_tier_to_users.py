"""add plan_tier to users

Revision ID: 9b2e4e6f1c21
Revises: 330a61f5d817
Create Date: 2026-07-25 00:00:00.000000
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "9b2e4e6f1c21"
down_revision: Union[str, Sequence[str], None] = "330a61f5d817"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "users",
        sa.Column(
            "plan_tier",
            sa.String(),
            nullable=False,
            server_default="free",
        ),
    )


def downgrade() -> None:
    op.drop_column("users", "plan_tier")
