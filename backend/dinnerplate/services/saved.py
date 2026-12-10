"""Saved-list use cases: list, save, unsave and clear-all over the `saved` flag on recipes."""

from datetime import datetime, timezone
from typing import List

from ..errors import ApiError
from ..extensions import db
from ..models.recipe import Recipe


def list_saved() -> List[Recipe]:
    """Saved recipes, least recently saved first (`saved_at` ascending)."""
    return (
        Recipe.query.filter(Recipe.saved.is_(True))
        .order_by(Recipe.saved_at.asc(), Recipe.name)
        .all()
    )


def save_recipe(recipe_id: str) -> Recipe:
    """Mark a recipe saved, stamping `saved_at` with the current UTC time. Idempotent:
    re-saving keeps the original save time and creates no duplicate state."""
    recipe = _get_recipe(recipe_id)
    if not recipe.saved:
        recipe.saved = True
        recipe.saved_at = datetime.now(timezone.utc)
        db.session.commit()
    return recipe


def unsave_recipe(recipe_id: str) -> Recipe:
    """Clear a recipe's saved state. Idempotent: unsaving an unsaved recipe is a no-op success."""
    recipe = _get_recipe(recipe_id)
    if recipe.saved or recipe.saved_at is not None:
        recipe.saved = False
        recipe.saved_at = None
        db.session.commit()
    return recipe


def clear_saved() -> None:
    """Unsave every recipe; recipes themselves are never deleted."""
    Recipe.query.filter(Recipe.saved.is_(True)).update(
        {Recipe.saved: False, Recipe.saved_at: None}, synchronize_session=False
    )
    db.session.commit()


def _get_recipe(recipe_id: str) -> Recipe:
    recipe = db.session.get(Recipe, recipe_id)
    if not recipe:
        raise ApiError.not_found("Recipe")
    return recipe