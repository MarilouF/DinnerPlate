"""Validation and id generation for recipe create requests."""

import re
import unicodedata
from typing import Any, Callable, Dict, Tuple

from ..domain.options import DURATION_OPTIONS, EFFORT_OPTIONS, RECIPE_TYPE_OPTIONS


def slugify(value: str) -> str:
    """'Crème Brûlée!' -> 'creme-brulee'."""
    ascii_value = unicodedata.normalize('NFKD', value).encode('ascii', 'ignore').decode('ascii')
    return re.sub(r'[^a-z0-9]+', '-', ascii_value.lower()).strip('-')


def _is_minutes(value: Any) -> bool:
    return isinstance(value, int) and not isinstance(value, bool) and value >= 0


def _is_string_list(value: Any) -> bool:
    return isinstance(value, list) and all(isinstance(item, str) for item in value)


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

    for field in ('stapleIngredients', 'requiredIngredients'):
        if not _is_string_list(data.get(field, [])):
            errors[field] = 'Ingredients must be a list of names.'

    image_id = data.get('imageId')
    if image_id is not None and not (isinstance(image_id, str) and image_exists(image_id)):
        errors['imageId'] = 'Image not found.'

    if errors:
        return {}, errors

    clean_list = lambda items: [item.strip() for item in items if item.strip()]  # noqa: E731
    return {
        'id': slugify(name),
        'name': name,
        'instructions': instructions.strip(),
        'type': data['type'],
        'effort': data['effort'],
        'duration': data['duration'],
        'prep_time_minutes': data['prepTimeMinutes'],
        'cook_time_minutes': data['cookTimeMinutes'],
        'staple_ingredients': clean_list(data.get('stapleIngredients', [])),
        'required_ingredients': clean_list(data.get('requiredIngredients', [])),
        'image_id': image_id,
    }, {}
