"""add_saved_columns

Revision ID: a1b2c3d4e5f6
Revises: d2e565593db4
Create Date: 2026-12-09 22:55:00.000000

Adds the saved-recipes state to recipes: `saved` (bookmarked, defaults to false)
and `saved_at` (when it was saved, cleared on unsave). See
openspec/changes/add-saved-recipes/design.md (decision 1).

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision: str = "a1b2c3d4e5f6"
down_revision: Union[str, Sequence[str], None] = "d2e565593db4"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column(
        "recipes",
        sa.Column("saved", sa.Boolean(), server_default=sa.text("false"), nullable=False),
    )
    op.add_column("recipes", sa.Column("saved_at", sa.DateTime(timezone=True), nullable=True))


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_column("recipes", "saved_at")
    op.drop_column("recipes", "saved")