"""Validation and id generation for recipe create requests."""

import math
import re
import unicodedata
from typing import Any, Callable, Dict, List, Optional, Tuple

from ..domain.ingredients import ingredient_object
from ..domain.options import DURATION_OPTIONS, EFFORT_OPTIONS, RECIPE_TYPE_OPTIONS


def slugify(value: str) -> str:
    """'Crème Brûlée!' -> 'creme-brulee'."""
    ascii_value = unicodedata.normalize('NFKD', value).encode('ascii', 'ignore').decode('ascii')
    return re.sub(r'[^a-z0-9]+', '-', ascii_value.lower()).strip('-')


def _is_minutes(value: Any) -> bool:
    return isinstance(value, int) and not isinstance(value, bool) and value >= 0


def _is_positive_number(value: Any) -> bool:
    """A real, finite, strictly positive number (ints and floats, not bools)."""
    return (
        isinstance(value, (int, float))
        and not isinstance(value, bool)
        and math.isfinite(value)
        and value > 0
    )


def _clean_ingredients(
    value: Any,
) -> Tuple[Optional[List[Dict[str, Any]]], Optional[str]]:
    """
    Validate an ingredient list ({name, quantity?, unit?} objects).
    Returns (cleaned, error): a name is required, quantity must be a positive
    number when given, and a unit is only allowed with a quantity. Any unit
    string is accepted; it is trimmed and lowercased.
    """
    if not isinstance(value, list):
        return None, "Ingredients must be a list of ingredients."
    cleaned: List[Dict[str, Any]] = []
    for item in value:
        if not isinstance(item, dict):
            return None, "Each ingredient must be an object with a name."
        name = item.get("name")
        name = name.strip() if isinstance(name, str) else ""
        if not name:
            return None, "Each ingredient needs a name."
        quantity = item.get("quantity")
        if quantity is not None and not _is_positive_number(quantity):
            return None, "Each ingredient quantity must be a positive number."
        unit = item.get("unit", "")
        if unit is None:
            unit = ""
        if not isinstance(unit, str):
            return None, "Each ingredient unit must be text."
        if unit.strip() and quantity is None:
            return None, "An ingredient unit requires a quantity."
        cleaned.append(ingredient_object(name, quantity, unit))
    return cleaned, None


def validate_recipe_payload(
    data: Any,
    image_exists: Callable[[str], bool] = lambda _image_id: False,
) -> Tuple[Dict[str, Any], Dict[str, str]]:
    """
    Validate a create/update recipe body (camelCase, no id).
    `image_exists` checks an optional `imageId` against the stored images.
    Returns (clean_values, field_errors); field_errors is empty when valid.
    """
    if not isinstance(data, dict):
        return {}, {'body': 'Expected a JSON object.'}

    errors: Dict[str, str] = {}

    name = data.get('name')
    name = name.strip() if isinstance(name, str) else ''
    if not name:
        errors['name'] = 'Title is required.'
    elif not slugify(name):
        errors['name'] = 'Title must contain letters or numbers.'

    instructions = data.get('instructions', '')
    if not isinstance(instructions, str):
        errors['instructions'] = 'Instructions must be text.'

    for field, options, label in (
        ('type', RECIPE_TYPE_OPTIONS, 'Type'),
        ('effort', EFFORT_OPTIONS, 'Effort'),
        ('duration', DURATION_OPTIONS, 'Duration'),
    ):
        if data.get(field) not in options:
            errors[field] = f'{label} is required.'

    for field, label in (('prepTimeMinutes', 'Prep time'), ('cookTimeMinutes', 'Cook time')):
        if not _is_minutes(data.get(field)):
            errors[field] = f'{label} is required.'

    cleaned_ingredients: Dict[str, List[Dict[str, Any]]] = {}
    for field, label in (
        ('stapleIngredients', 'Staple ingredients'),
        ('requiredIngredients', 'Required ingredients'),
    ):
        cleaned, error = _clean_ingredients(data.get(field, []))
        if error:
            errors[field] = f'{label}: {error}'
        else:
            cleaned_ingredients[field] = cleaned

    image_id = data.get('imageId')
    if image_id is not None and not (isinstance(image_id, str) and image_exists(image_id)):
        errors['imageId'] = 'Image not found.'

    if errors:
        return {}, errors

    return {
        'id': slugify(name),
        'name': name,
        'instructions': instructions.strip(),
        'type': data['type'],
        'effort': data['effort'],
        'duration': data['duration'],
        'prep_time_minutes': data['prepTimeMinutes'],
        'cook_time_minutes': data['cookTimeMinutes'],
        'staple_ingredients': cleaned_ingredients['stapleIngredients'],
        'required_ingredients': cleaned_ingredients['requiredIngredients'],
        'image_id': image_id,
    }, {}
