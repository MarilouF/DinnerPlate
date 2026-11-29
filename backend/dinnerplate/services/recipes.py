"""Recipe use cases: listing, CRUD, name uniqueness and image cleanup."""

from typing import Any, List, Mapping, Optional

from sqlalchemy import func

from ..errors import ApiError
from ..extensions import db
from ..models.recipe import Recipe
from ..validation.recipe_payload import validate_recipe_payload
from . import keep
from .images import delete_image_file, image_exists
from .recipe_search import filter_conditions, search_filter
from .staples import remember_staples

NAME_TAKEN = "A recipe with this name already exists."


def list_recipes(query: str, filter_args) -> List[Recipe]:
    """`query` searches name and ingredients; `filter_args` (a MultiDict) holds the category filters."""
    return _matching(query, filter_args).order_by(Recipe.name).all()


def random_recipe(query: str, filter_args, exclude_id: Optional[str] = None) -> Recipe:
    """
    A random recipe among those `list_recipes` would return. `exclude_id` (the one
    currently shown) is skipped unless it's the only match, so "another one" changes.
    """
    candidates = _matching(query, filter_args)
    pick = None
    if exclude_id:
        pick = candidates.filter(Recipe.id != exclude_id).order_by(func.random()).first()
    pick = pick or candidates.order_by(func.random()).first()
    if not pick:
        raise ApiError.not_found("Recipe")
    return pick


def get_recipe(recipe_id: str) -> Recipe:
    recipe = db.session.get(Recipe, recipe_id)
    if not recipe:
        raise ApiError.not_found("Recipe")
    return recipe


def create_recipe(payload: Any) -> Recipe:
    """The id is generated from the name; the payload must not provide one."""
    values = _validated(payload)
    if db.session.get(Recipe, values["id"]):
        raise _name_taken()
    _ensure_unique_name(values["name"])

    recipe = Recipe(**values)
    db.session.add(recipe)
    remember_staples(recipe.staple_ingredients)
    db.session.commit()
    return recipe


def update_recipe(recipe_id: str, payload: Any) -> Recipe:
    """Replace every field except the id, which never changes, even when the name does."""
    recipe = get_recipe(recipe_id)
    values = _validated(payload)
    _ensure_unique_name(values["name"], exclude_id=recipe_id)

    values.pop("id")
    previous_image_id = recipe.image_id
    for column, value in values.items():
        setattr(recipe, column, value)
    remember_staples(recipe.staple_ingredients)
    db.session.commit()

    if previous_image_id != recipe.image_id:
        delete_image_file(previous_image_id)
    return recipe


def delete_recipe(recipe_id: str) -> None:
    recipe = get_recipe(recipe_id)
    image_id = recipe.image_id
    db.session.delete(recipe)
    db.session.commit()
    delete_image_file(image_id)


def add_ingredients_to_keep(recipe_id: str) -> Mapping[str, List[str]]:
    """Append the recipe's required ingredients to the configured Google Keep list."""
    if not keep.is_configured():
        raise ApiError(503, "Google Keep is not configured")
    recipe = get_recipe(recipe_id)
    try:
        return keep.add_items(recipe.required_ingredients or [])
    except Exception as error:
        raise ApiError(502, "Failed to update Google Keep") from error


def _matching(query: str, filter_args):
    """Recipes matching the search `query` and the category filters (OR within, AND across)."""
    recipes = Recipe.query
    if query:
        recipes = recipes.filter(search_filter(Recipe, query))
    return recipes.filter(*filter_conditions(Recipe, filter_args))


def _validated(payload: Any) -> dict:
    values, errors = validate_recipe_payload(payload, image_exists=image_exists)
    if errors:
        raise ApiError(400, "Invalid recipe", fields=errors)
    return values


def _ensure_unique_name(name: str, exclude_id: Optional[str] = None) -> None:
    """Names are unique regardless of case."""
    clashes = Recipe.query.filter(func.lower(Recipe.name) == name.lower())
    if exclude_id is not None:
        clashes = clashes.filter(Recipe.id != exclude_id)
    if clashes.first():
        raise _name_taken()


def _name_taken() -> ApiError:
    return ApiError(409, NAME_TAKEN, fields={"name": NAME_TAKEN})
