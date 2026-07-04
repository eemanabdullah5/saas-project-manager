"""add_task_deadline_notifications

Revision ID: 9f3a2b6c1d44
Revises: e901a33f7e7f
Create Date: 2026-07-05 00:00:00.000000

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = "9f3a2b6c1d44"
down_revision: Union[str, None] = "e901a33f7e7f"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute(
        "CREATE TYPE notificationpreference AS ENUM "
        "('none', 'at_deadline', 'one_day_before', 'daily')"
    )

    # due_date was DATE (midnight-only); widen to TIMESTAMPTZ so deadlines can
    # carry a time-of-day for the "at_deadline" notification to fire against.
    op.alter_column(
        "tasks",
        "due_date",
        existing_type=sa.Date(),
        type_=sa.DateTime(timezone=True),
        postgresql_using="due_date::timestamptz",
    )

    op.add_column(
        "tasks",
        sa.Column(
            "notification_preference",
            postgresql.ENUM(
                "none", "at_deadline", "one_day_before", "daily",
                name="notificationpreference", create_type=False,
            ),
            nullable=False,
            server_default="none",
        ),
    )


def downgrade() -> None:
    op.drop_column("tasks", "notification_preference")

    op.alter_column(
        "tasks",
        "due_date",
        existing_type=sa.DateTime(timezone=True),
        type_=sa.Date(),
        postgresql_using="due_date::date",
    )

    op.execute("DROP TYPE notificationpreference")
