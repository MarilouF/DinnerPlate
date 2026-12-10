"""Unit tests for the ingredient domain helpers (domain/ingredients.py)."""

from dinnerplate.domain.ingredients import (
    format_ingredient,
    format_quantity,
    ingredient_object,
    normalize_unit,
)


def test_format_ingredient_quantity_and_unit():
    assert format_ingredient({"name": "sugar", "quantity": 1.5, "unit": "cup"}) == "1.5 cup sugar"


def test_format_ingredient_quantity_without_unit():
    assert format_ingredient({"name": "eggs", "quantity": 2, "unit": ""}) == "2 eggs"
    assert format_ingredient({"name": "eggs", "quantity": 2}) == "2 eggs"


def test_format_ingredient_bare_name():
    assert format_ingredient({"name": "crème fraîche", "quantity": None, "unit": ""}) == "crème fraîche"
    assert format_ingredient({"name": "crème fraîche"}) == "crème fraîche"


def test_format_ingredient_tolerates_legacy_strings():
    assert format_ingredient("sugar") == "sugar"


def test_normalize_unit():
    assert normalize_unit(" Cup ") == "cup"
    assert normalize_unit("TSP") == "tsp"
    assert normalize_unit(None) == ""
    assert normalize_unit("") == ""


def test_format_quantity_trims_trailing_zeros():
    assert format_quantity(1.5) == "1.5"
    assert format_quantity(2.0) == "2"
    assert format_quantity(2) == "2"
    assert format_quantity(100) == "100"
    assert format_quantity(0.5) == "0.5"


def test_format_quantity_rounds_float_sums():
    assert format_quantity(0.1 + 0.2) == "0.3"
    assert format_quantity(1.5 + 1.0) == "2.5"


def test_ingredient_object_normalizes():
    assert ingredient_object(" Sugar ", 1.5, " Cup ") == {
        "name": "Sugar",
        "quantity": 1.5,
        "unit": "cup",
    }
    assert ingredient_object("eggs", 2) == {"name": "eggs", "quantity": 2, "unit": ""}
    assert ingredient_object("crème fraîche") == {"name": "crème fraîche", "quantity": None, "unit": ""}