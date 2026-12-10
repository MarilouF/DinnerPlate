"""
Google Keep integration.

Uses the unofficial gkeepapi library (the official Keep API is Workspace-only).
It authenticates with a Google master token, which grants broad account access:
keep it in the backend env only, never commit it or send it to the frontend.

List items are plain text, and the item text is the source of truth (lists are
often edited by hand in the Keep app). An item's text encodes an ingredient as:

    "1.5 cup sugar"          quantity + unit + name
    "2 eggs"                 quantity without unit
    "1 cup + 100 g sugar"    several quantity/unit groups, name once
    "sugar (2)" / "sugar"    legacy pure-count form (kept for bare-name items)
"""

import os
import re
import threading
from typing import Any, Dict, List, Optional, Tuple

import gkeepapi

from ..domain.ingredients import format_ingredient, format_quantity, normalize_unit

_COUNT_PATTERN = re.compile(r"^(.*?) \((\d+)\)$")
_NUMBER_PATTERN = re.compile(r"^\d+(?:[.,]\d+)?$")

_keep: Optional[gkeepapi.Keep] = None
_lock = threading.Lock()


class KeepNotConfiguredError(Exception):
    """Raised when the Google Keep env vars are missing."""


class ParsedItem:
    """A Keep list item's text parsed into a name and (unit, quantity) groups.

    `counted` marks the legacy pure-count form ("sugar" / "sugar (2)"): adding a
    bare-name ingredient to such an item increments its "(n)" count instead of
    building up a quantity.
    """

    def __init__(
        self,
        name: str,
        groups: Optional[List[Tuple[str, float]]] = None,
        counted: bool = False,
    ) -> None:
        self.name = name
        self.groups: List[Tuple[str, float]] = groups or []
        self.counted = counted


def _to_number(token: str) -> float:
    return float(token.replace(",", "."))


def parse_item(text: str) -> ParsedItem:
    """
    Parse item text into a ParsedItem.

    Understands "1.5 cup sugar", "2 eggs", "1 cup + 100 g sugar", "2 + 1 cup sugar"
    and the legacy "sugar (2)" / "sugar" forms. A token after a number is taken as
    the unit only when more tokens follow it, so "2 eggs" keeps "eggs" as the name.
    """
    stripped = text.strip()

    count_match = _COUNT_PATTERN.match(stripped)
    if count_match:
        name = count_match.group(1).strip()
        return ParsedItem(name, [("", float(count_match.group(2)))], counted=True)

    tokens = stripped.split()
    groups: List[Tuple[str, float]] = []
    index = 0
    while index < len(tokens) and _NUMBER_PATTERN.match(tokens[index]):
        quantity = _to_number(tokens[index])
        index += 1
        # The unit is the next token only if a name (or another group) follows it.
        unit = ""
        if (
            index + 1 < len(tokens)
            and tokens[index] != "+"
            and not _NUMBER_PATTERN.match(tokens[index])
        ):
            unit = tokens[index]
            index += 1
        groups.append((normalize_unit(unit), quantity))
        if index < len(tokens) and tokens[index] == "+":
            index += 1
            continue
        break

    name = " ".join(tokens[index:]).strip()
    if not name or index == 0:
        # No leading quantity: a bare-name item, which keeps the legacy "(n)" count.
        return ParsedItem(stripped, counted=True)
    return ParsedItem(name, groups)


def format_item(item: ParsedItem) -> str:
    """Render a ParsedItem back to its list text (see the module docstring)."""
    if not item.groups:
        return item.name

    def group_text(unit: str, quantity: float) -> str:
        amount = format_quantity(quantity)
        return f"{amount} {unit}".strip()

    if len(item.groups) == 1:
        unit, quantity = item.groups[0]
        if not unit:
            if item.counted:
                return f"{item.name} ({format_quantity(quantity)})"
            return f"{format_quantity(quantity)} {item.name}"
        return f"{format_quantity(quantity)} {unit} {item.name}"

    return " + ".join(group_text(unit, quantity) for unit, quantity in item.groups) + f" {item.name}"


def merge_item(parsed: ParsedItem, ingredient: Dict[str, Any]) -> ParsedItem:
    """
    Merge an incoming ingredient into a parsed item (the quantity-aware rules):

    - Bare-name ingredient into a legacy counted item: increment its "(n)" count.
    - Same unit already present: add the quantities.
    - Otherwise: append a new (unit, quantity) group.

    Returns a new ParsedItem; `parsed` is not modified.
    """
    groups = list(parsed.groups)
    quantity = ingredient.get("quantity")
    unit = normalize_unit(ingredient.get("unit"))
    # The incoming ingredient's name wins (spec: "1 egg" + "2 eggs" reads "3 eggs");
    # fall back to the existing item's name when the ingredient has none.
    name = (ingredient.get("name") or "").strip() or parsed.name

    if quantity is None:
        if parsed.counted:
            # Legacy counted item: "sugar"/"sugar (2)" -> bump its "(n)" count.
            count = groups[0][1] if groups else 1
            return ParsedItem(name, [("", count + 1)], counted=True)
        if any(group_unit == "" for group_unit, _ in groups):
            unit_group = next(index for index, (group_unit, _) in enumerate(groups) if group_unit == "")
            group_unit, group_quantity = groups[unit_group]
            groups[unit_group] = (group_unit, group_quantity + 1)
        else:
            groups.append(("", 1))
        return ParsedItem(name, groups, counted=parsed.counted)

    for index, (group_unit, group_quantity) in enumerate(groups):
        if group_unit == unit:
            groups[index] = (unit, group_quantity + float(quantity))
            return ParsedItem(name, groups)
    groups.append((unit, float(quantity)))
    return ParsedItem(name, groups)


def format_ingredient_item(ingredient: Dict[str, Any]) -> str:
    """Text for a freshly added ingredient (no merging), e.g. '1.5 cup sugar'."""
    return format_ingredient(ingredient)


def _config() -> Tuple[str, str, str]:
    email = os.getenv("GOOGLE_KEEP_EMAIL")
    master_token = os.getenv("GOOGLE_KEEP_MASTER_TOKEN")
    list_id = os.getenv("GOOGLE_KEEP_LIST_ID")
    if not (email and master_token and list_id):
        raise KeepNotConfiguredError()
    return email, master_token, list_id


def is_configured() -> bool:
    try:
        _config()
        return True
    except KeepNotConfiguredError:
        return False


def _get_keep(email: str, master_token: str) -> gkeepapi.Keep:
    """Authenticate once and reuse the client; later calls just sync."""
    global _keep
    if _keep is None:
        keep = gkeepapi.Keep()
        # gkeepapi >= 0.16 renamed resume() to authenticate().
        authenticate = getattr(keep, "authenticate", None) or keep.resume
        authenticate(email, master_token)
        _keep = keep
    else:
        _keep.sync()
    return _keep


def _match_key(name: str) -> str:
    """
    Key list items and incoming ingredients by name: case-insensitive, plus a
    naive plural fold so "1 egg" and "2 eggs" merge into one item (spec scenario
    "Unitless quantities add up"). No other synonym folding happens.
    """
    key = name.strip().casefold()
    if len(key) > 1 and key.endswith("s") and not key.endswith("ss"):
        return key[:-1]
    return key


def add_items_to_list(glist: Any, ingredients: List[Dict[str, Any]]) -> Dict[str, List[str]]:
    """
    Add ingredients to a Keep list object (gkeepapi list or test fake).

    - New name: add the formatted ingredient ("1.5 cup sugar") at the bottom.
    - Checked item with the same name: already bought, so uncheck it and replace
      its text with the newly added ingredient.
    - Otherwise merge into the existing item: same unit adds up ("1.5 cup" +
      "1 cup" -> "2.5 cup sugar"), different units combine ("1 cup + 100 g sugar"),
      and bare-name ingredients keep the legacy "(n)" count among themselves.
    """
    existing: Dict[str, Any] = {}
    for item in glist.items:
        existing.setdefault(_match_key(parse_item(item.text).name), item)

    result: Dict[str, List[str]] = {"added": [], "incremented": []}
    for ingredient in ingredients:
        if not isinstance(ingredient, dict):
            continue
        name = (ingredient.get("name") or "").strip()
        if not name:
            continue
        item = existing.get(_match_key(name))
        if item is None:
            item = glist.add(
                format_ingredient_item(ingredient), False, gkeepapi.node.NewListItemPlacementValue.Bottom
            )
            existing[_match_key(name)] = item
            result["added"].append(name)
        elif item.checked:
            item.checked = False
            item.text = format_ingredient_item(ingredient)
            result["added"].append(name)
        else:
            merged = merge_item(parse_item(item.text), ingredient)
            item.text = format_item(merged)
            result["incremented"].append(name)

    return result


def add_items(ingredients: List[Dict[str, Any]]) -> Dict[str, List[str]]:
    """Append the ingredients to the configured Keep list (see add_items_to_list)."""
    email, master_token, list_id = _config()

    with _lock:
        keep = _get_keep(email, master_token)
        glist = keep.get(list_id)
        if glist is None or not isinstance(glist, gkeepapi.node.List):
            raise LookupError(f"Keep list {list_id!r} not found")

        result = add_items_to_list(glist, ingredients)

        keep.sync()
        return result