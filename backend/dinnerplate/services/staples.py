"""
Staple memory: every ingredient saved as a staple is remembered, so the recipe form
can pre-check it next time. The memory only grows (marking it required in one recipe
is treated as an exception, not a change of mind). It stays keyed by ingredient
NAME only: quantities would fragment the memory ("1 cup sugar" != "500 g sugar").
"""

from typing import Any, Iterable, List

from ..domain.ingredients import normalize_ingredient
from ..extensions import db
from ..models.known_staple import KnownStaple


def _name_of(ingredient: Any) -> str:
    """Ingredient objects carry the name; plain strings are tolerated for legacy callers."""
    if isinstance(ingredient, dict):
        return ingredient.get("name") or ""
    return str(ingredient)


def remember_staples(ingredients: Iterable[Any]) -> None:
    """Add the names of the ingredient objects to the memory. Doesn't commit:
    runs inside the caller's transaction."""
    for key in {normalize_ingredient(_name_of(ingredient)) for ingredient in ingredients} - {""}:
        db.session.merge(KnownStaple(name=key))


def list_known_staples() -> List[str]:
    """Normalized names, sorted."""
    return [staple.name for staple in KnownStaple.query.order_by(KnownStaple.name)]
