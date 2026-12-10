"""
Recipe list filtering.

- Search (`q`): case- and accent-insensitive substring match on name and ingredients.
- Filters (`effort`, `duration`, `type`): repeatable params. Values within one
  category are OR'ed, categories are AND'ed:
  ?duration=Quick&duration=Slow Cooker&effort=Easy
  -> duration IN ('Quick', 'Slow Cooker') AND effort IN ('Easy')
"""

from sqlalchemy import func, literal, or_, select

from ..domain.options import DURATION_OPTIONS, EFFORT_OPTIONS, RECIPE_TYPE_OPTIONS

# Query param -> (model attribute, allowed values). Add a category here to expose a new filter.
RECIPE_FILTERS = {
    'effort': ('effort', EFFORT_OPTIONS),
    'duration': ('duration', DURATION_OPTIONS),
    'type': ('type', RECIPE_TYPE_OPTIONS),
}


def _escape_like(text: str) -> str:
    """Make user input literal inside a LIKE pattern."""
    return text.replace('\\', '\\\\').replace('%', '\\%').replace('_', '\\_')


def _matches(expression, pattern):
    """unaccent(expression) ILIKE unaccent(pattern): 'pate' matches 'Pâté'."""
    return func.unaccent(expression).ilike(func.unaccent(pattern), escape='\\')


def _any_element_matches(json_array_column, pattern):
    """EXISTS (SELECT 1 FROM json_array_elements(column) WHERE value->>'name' matches pattern).

    Ingredients are objects ({name, quantity, unit}); only the name is searched,
    so quantity/unit values never leak into search results.
    """
    elements = func.json_array_elements(json_array_column).table_valued('value').alias()
    names = elements.c.value.op('->>')('name')
    return select(literal(1)).select_from(elements).where(_matches(names, pattern)).exists()


def search_filter(recipe_model, query: str):
    """SQL filter matching recipes whose name or any ingredient contains `query`."""
    pattern = f'%{_escape_like(query)}%'
    return or_(
        _matches(recipe_model.name, pattern),
        _any_element_matches(recipe_model.required_ingredients, pattern),
        _any_element_matches(recipe_model.staple_ingredients, pattern),
    )


def filter_conditions(recipe_model, args):
    """
    One `column IN (...)` condition per filter category present in `args`
    (a werkzeug MultiDict). Unknown values are ignored rather than rejected.
    """
    conditions = []
    for param, (attribute, options) in RECIPE_FILTERS.items():
        values = [value for value in args.getlist(param) if value in options]
        if values:
            conditions.append(getattr(recipe_model, attribute).in_(values))
    return conditions
