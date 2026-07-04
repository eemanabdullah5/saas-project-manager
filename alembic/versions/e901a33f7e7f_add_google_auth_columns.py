"""add_google_auth_columns

Revision ID: e901a33f7e7f
Revises: 31a62c8d5e09
Create Date: 2026-07-02 00:00:00.000000

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision: str = "e901a33f7e7f"
down_revision: Union[str, None] = "31a62c8d5e09"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Google-provisioned accounts have no local password.
    op.alter_column("users", "hashed_password", existing_type=sa.String(255), nullable=True)

    op.add_column("users", sa.Column("google_id", sa.String(255), nullable=True))
    op.create_unique_constraint("uq_users_google_id", "users", ["google_id"])
    op.create_index("ix_users_google_id", "users", ["google_id"], unique=True)


def downgrade() -> None:
    op.drop_index("ix_users_google_id", table_name="users")
    op.drop_constraint("uq_users_google_id", "users", type_="unique")
    op.drop_column("users", "google_id")

    op.alter_column("users", "hashed_password", existing_type=sa.String(255), nullable=False)
