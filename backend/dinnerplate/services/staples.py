"""
Staple memory: every ingredient saved as a staple is remembered, so the recipe form
can pre-check it next time. The memory only grows (marking it required in one recipe
is treated as an exception, not a change of mind).
"""

from typing import Iterable, List

from ..domain.ingredients import normalize_ingredient
from ..extensions import db
from ..models.known_staple import KnownStaple


def remember_staples(names: Iterable[str]) -> None:
    """Add names to the memory. Doesn't commit: runs inside the caller's transaction."""
    for key in {normalize_ingredient(name) for name in names} - {""}:
        db.session.merge(KnownStaple(name=key))


def list_known_staples() -> List[str]:
    """Normalized names, sorted."""
    return [staple.name for staple in KnownStaple.query.order_by(KnownStaple.name)]
