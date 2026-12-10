"""Payload validation tests for structured ingredients (validation/recipe_payload.py)."""

from dinnerplate.validation.recipe_payload import validate_recipe_payload

BASE = {
    "name": "Test Recipe",
    "instructions": "Do the thing.",
    "type": "Main Meal",
    "effort": "Easy",
    "duration": "Quick",
    "prepTimeMinutes": 10,
    "cookTimeMinutes": 20,
}


def payload(**overrides):
    return {**BASE, **overrides}


def test_valid_structured_ingredients_round_trip():
    values, errors = validate_recipe_payload(
        payload(
            stapleIngredients=[{"name": "sugar", "quantity": 1.5, "unit": "cup"}],
            requiredIngredients=[{"name": "eggs", "quantity": 2}, {"name": "crème fraîche"}],
        )
    )
    assert errors == {}
    assert values["staple_ingredients"] == [
        {"name": "sugar", "quantity": 1.5, "unit": "cup"}
    ]
    assert values["required_ingredients"] == [
        {"name": "eggs", "quantity": 2, "unit": ""},
        {"name": "crème fraîche", "quantity": None, "unit": ""},
    ]


def test_unit_is_trimmed_and_lowercased():
    values, errors = validate_recipe_payload(
        payload(requiredIngredients=[{"name": "sugar", "quantity": 1.5, "unit": " Cup "}])
    )
    assert errors == {}
    assert values["required_ingredients"] == [
        {"name": "sugar", "quantity": 1.5, "unit": "cup"}
    ]


def test_unknown_unit_is_accepted():
    values, errors = validate_recipe_payload(
        payload(requiredIngredients=[{"name": "sugar", "quantity": 1, "unit": "pinch of a thing"}])
    )
    assert errors == {}
    assert values["required_ingredients"][0]["unit"] == "pinch of a thing"


def test_nameless_ingredient_rejected():
    _, errors = validate_recipe_payload(payload(requiredIngredients=[{"quantity": 2}]))
    assert "requiredIngredients" in errors


def test_non_string_ingredient_rejected():
    _, errors = validate_recipe_payload(payload(requiredIngredients=["sugar"]))
    assert "requiredIngredients" in errors


def test_non_positive_quantity_rejected():
    for quantity in (0, -1, -0.5):
        _, errors = validate_recipe_payload(
            payload(requiredIngredients=[{"name": "sugar", "quantity": quantity}])
        )
        assert "requiredIngredients" in errors, quantity


def test_non_numeric_quantity_rejected():
    for quantity in ("2", True, [], {}):
        _, errors = validate_recipe_payload(
            payload(requiredIngredients=[{"name": "sugar", "quantity": quantity}])
        )
        assert "requiredIngredients" in errors, quantity


def test_unit_without_quantity_rejected():
    _, errors = validate_recipe_payload(
        payload(requiredIngredients=[{"name": "sugar", "unit": "cup"}])
    )
    assert "requiredIngredients" in errors


def test_staple_ingredients_validated_too():
    _, errors = validate_recipe_payload(
        payload(stapleIngredients=[{"name": "sugar", "quantity": -2}])
    )
    assert "stapleIngredients" in errors


def test_empty_lists_still_valid():
    values, errors = validate_recipe_payload(payload())
    assert errors == {}
    assert values["staple_ingredients"] == []
    assert values["required_ingredients"] == []