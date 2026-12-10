"""Parsing, formatting and merge-rule tests for the Google Keep integration."""

import pytest

from dinnerplate.services import keep
from dinnerplate.services.keep import (
    ParsedItem,
    add_items_to_list,
    format_item,
    merge_item,
    parse_item,
)


# --- parsing (task 3.1) ---


def test_parse_legacy_bare_name():
    parsed = parse_item("sugar")
    assert parsed.name == "sugar"
    assert parsed.counted is True


def test_parse_legacy_count():
    parsed = parse_item("sugar (2)")
    assert parsed.name == "sugar"
    assert parsed.counted is True
    assert parsed.groups == [("", 2.0)]


def test_parse_quantity_unit_name():
    parsed = parse_item("1.5 cup sugar")
    assert parsed.name == "sugar"
    assert parsed.counted is False
    assert parsed.groups == [("cup", 1.5)]


def test_parse_quantity_without_unit():
    parsed = parse_item("2 eggs")
    assert parsed.name == "eggs"
    assert parsed.groups == [("", 2.0)]


def test_parse_combined_units():
    parsed = parse_item("1 cup + 100 g sugar")
    assert parsed.name == "sugar"
    assert parsed.groups == [("cup", 1.0), ("g", 100.0)]


def test_parse_count_mixed_with_unit():
    parsed = parse_item("2 + 1 cup sugar")
    assert parsed.name == "sugar"
    assert parsed.groups == [("", 2.0), ("cup", 1.0)]


# --- formatting (task 3.1) ---


def test_format_legacy_shapes():
    assert format_item(ParsedItem("sugar", counted=True)) == "sugar"
    assert format_item(ParsedItem("sugar", [("", 2.0)], counted=True)) == "sugar (2)"
    assert format_item(ParsedItem("sugar", [("", 1.0)], counted=True)) == "sugar (1)"


def test_format_quantity_shapes():
    assert format_item(ParsedItem("sugar", [("cup", 1.5)])) == "1.5 cup sugar"
    assert format_item(ParsedItem("eggs", [("", 2.0)])) == "2 eggs"
    assert format_item(ParsedItem("sugar", [("cup", 1.0), ("g", 100.0)])) == "1 cup + 100 g sugar"
    assert format_item(ParsedItem("sugar", [("", 2.0), ("cup", 1.0)])) == "2 + 1 cup sugar"


def test_parse_format_round_trip_is_stable():
    for text in (
        "sugar",
        "sugar (2)",
        "1.5 cup sugar",
        "2 eggs",
        "1 cup + 100 g sugar",
        "2 + 1 cup sugar",
    ):
        assert format_item(parse_item(text)) == text


# --- merge rules (task 3.2) ---


def _ing(name, quantity=None, unit=""):
    return {"name": name, "quantity": quantity, "unit": unit}


def test_same_unit_adds_up():
    merged = merge_item(parse_item("1.5 cup sugar"), _ing("sugar", 1.0, "cup"))
    assert format_item(merged) == "2.5 cup sugar"


def test_different_units_combine():
    merged = merge_item(parse_item("1 cup sugar"), _ing("sugar", 100, "g"))
    assert format_item(merged) == "1 cup + 100 g sugar"


def test_third_unit_joins_combined_item():
    merged = merge_item(parse_item("1 cup + 100 g sugar"), _ing("sugar", 2, "tbsp"))
    assert format_item(merged) == "1 cup + 100 g + 2 tbsp sugar"


def test_unitless_quantities_add_up():
    merged = merge_item(parse_item("2 eggs"), _ing("eggs", 1))
    assert format_item(merged) == "3 eggs"


def test_unitless_plus_unit_shows_both_groups():
    merged = merge_item(parse_item("2 sugar"), _ing("sugar", 1, "cup"))
    assert format_item(merged) == "2 + 1 cup sugar"


def test_bare_name_keeps_count_behavior():
    merged = merge_item(parse_item("sugar"), _ing("sugar"))
    assert format_item(merged) == "sugar (2)"
    merged = merge_item(parse_item("sugar (2)"), _ing("sugar"))
    assert format_item(merged) == "sugar (3)"


def test_counted_item_gaining_a_quantity_group():
    merged = merge_item(parse_item("sugar (2)"), _ing("sugar", 1, "cup"))
    assert format_item(merged) == "2 + 1 cup sugar"


# --- add_items against a fake keep list (task 3.2) ---


class FakeItem:
    def __init__(self, text, checked=False):
        self.text = text
        self.checked = checked


class FakeList:
    def __init__(self, items=()):
        self.items = list(items)

    def add(self, text, checked, placement):
        item = FakeItem(text, checked)
        self.items.append(item)
        return item


def _texts(glist):
    return [item.text for item in glist.items]


def test_add_new_ingredient():
    glist = FakeList()
    result = add_items_to_list(glist, [_ing("sugar", 1.5, "cup"), _ing("crème fraîche")])
    assert _texts(glist) == ["1.5 cup sugar", "crème fraîche"]
    assert result == {"added": ["sugar", "crème fraîche"], "incremented": []}


def test_add_same_unit_adds_up_end_to_end():
    glist = FakeList([FakeItem("1.5 cup sugar")])
    result = add_items_to_list(glist, [_ing("sugar", 1, "cup")])
    assert _texts(glist) == ["2.5 cup sugar"]
    assert result == {"added": [], "incremented": ["sugar"]}


def test_add_different_units_combines_end_to_end():
    glist = FakeList([FakeItem("1 cup sugar")])
    add_items_to_list(glist, [_ing("sugar", 100, "g")])
    assert _texts(glist) == ["1 cup + 100 g sugar"]


def test_add_unitless_quantities_end_to_end():
    glist = FakeList([FakeItem("1 egg")])
    add_items_to_list(glist, [_ing("eggs", 2)])
    assert _texts(glist) == ["3 eggs"]


def test_add_bare_name_increments_count_end_to_end():
    glist = FakeList([FakeItem("sugar")])
    result = add_items_to_list(glist, [_ing("sugar")])
    assert _texts(glist) == ["sugar (2)"]
    assert result == {"added": [], "incremented": ["sugar"]}


def test_checked_item_is_reset_end_to_end():
    glist = FakeList([FakeItem("sugar (3)", checked=True)])
    result = add_items_to_list(glist, [_ing("sugar", 1, "cup")])
    assert glist.items[0].checked is False
    assert _texts(glist) == ["1 cup sugar"]
    assert result == {"added": ["sugar"], "incremented": []}


def test_match_is_case_insensitive():
    glist = FakeList([FakeItem("1 cup Sugar")])
    add_items_to_list(glist, [_ing("sugar", 1, "cup")])
    assert len(glist.items) == 1
    assert glist.items[0].text == "2 cup sugar"


def test_nameless_and_non_dict_ingredients_are_skipped():
    glist = FakeList()
    result = add_items_to_list(glist, [_ing(""), "sugar", None])
    assert result == {"added": [], "incremented": []}
    assert glist.items == []


if __name__ == "__main__":  # pragma: no cover
    raise SystemExit(pytest.main([__file__, "-q"]))