"""Convert ingredient arrays from strings to {name, quantity, unit} objects.

Both `staple_ingredients` and `required_ingredients` on `recipes` are rewritten
in place. The upgrade is idempotent (elements already in object shape are left
untouched) and the downgrade restores the plain ingredient names.

Revision ID: b3c4d5e6f7a8
Revises: a1b2c3d4e5f6
Create Date: 2026-12-10 04:30:00.000000

"""
import json
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
# revision identifiers, used by Alembic.
revision: str = 'b3c4d5e6f7a8'
down_revision: Union[str, Sequence[str], None] = 'a1b2c3d4e5f6'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

INGREDIENT_COLUMNS = ('staple_ingredients', 'required_ingredients')


def _fetch_rows(conn, column):
    return conn.execute(sa.text(f'SELECT id, {column} FROM recipes')).fetchall()


def _update_row(conn, column, row_id, value):
    # Pass the Python list directly: the JSON column type serializes it exactly once.
    table = sa.table('recipes', sa.column('id', sa.String), sa.column(column, sa.JSON))
    conn.execute(
        table.update().where(table.c.id == row_id).values({column: value})
    )


def _decoded(value):
    """psycopg2 decodes json columns to Python values; tolerate a JSON-encoded
    string (defensive: keeps the migration safe against oddly stored rows)."""
    if isinstance(value, str):
        try:
            return json.loads(value)
        except ValueError:
            return value
    return value


def _to_objects(value):
    """['sugar'] -> [{'name': 'sugar', 'quantity': None, 'unit': ''}]; objects pass through."""
    if not isinstance(value, list):
        return value
    converted = []
    for element in value:
        if isinstance(element, dict):
            converted.append(element)
        else:
            converted.append({'name': str(element).strip(), 'quantity': None, 'unit': ''})
    return converted


def _to_names(value):
    """[{'name': 'sugar', ...}] -> ['sugar']."""
    if not isinstance(value, list):
        return value
    names = []
    for element in value:
        if isinstance(element, dict):
            names.append(str(element.get('name', '')).strip())
        else:
            names.append(str(element))
    return names


def upgrade() -> None:
    conn = op.get_bind()
    for column in INGREDIENT_COLUMNS:
        for row_id, value in _fetch_rows(conn, column):
            decoded = _decoded(value)
            converted = _to_objects(decoded)
            if converted != decoded:
                _update_row(conn, column, row_id, converted)


def downgrade() -> None:
    conn = op.get_bind()
    for column in INGREDIENT_COLUMNS:
        for row_id, value in _fetch_rows(conn, column):
            decoded = _decoded(value)
            converted = _to_names(decoded)
            if converted != decoded:
                _update_row(conn, column, row_id, converted)