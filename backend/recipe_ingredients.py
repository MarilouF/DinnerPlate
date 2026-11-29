"""Lookup of a recipe's required ingredients."""

from typing import List, Optional

# Mocked until recipes are served from the database.
_MOCK_REQUIRED_INGREDIENTS = ["apple", "flour", "butter"]


def get_required_ingredients(recipe_id: str) -> Optional[List[str]]:
    """Return the recipe's required ingredients, or None if the recipe doesn't exist."""
    # TODO: look up Recipe.query.get(recipe_id).required_ingredients in the DB
    # and return None when the recipe is not found.
    return list(_MOCK_REQUIRED_INGREDIENTS)
