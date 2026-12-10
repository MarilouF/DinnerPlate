"""
Ingredient normalization and text formatting, shared by staple memory,
payload validation, seeds, and the Google Keep integration.

An ingredient is a dict `{name, quantity, unit}`:
- `name`: required, non-empty.
- `quantity`: a positive number or None (bare-name ingredient, e.g. "crème fraîche").
- `unit`: free text, normalized (trimmed + lowercased); only meaningful with a quantity.
"""

import unicodedata
from typing import Any, Dict, Optional


def normalize_ingredient(name: str) -> str:
    """'  Crème Fraîche ' -> 'creme fraiche': case- and accent-insensitive key."""
    decomposed = unicodedata.normalize("NFKD", name.strip().lower())
    return "".join(char for char in decomposed if not unicodedata.combining(char))


def normalize_unit(unit: Optional[str]) -> str:
    """' Cup ' -> 'cup': units are free text, only case and padding are normalized."""
    return (unit or "").strip().lower()


def format_quantity(quantity: Any) -> str:
    """
    Shortest plain representation: 1.5 -> '1.5', 2.0 -> '2'.
    Sums of floats (e.g. 0.1 + 0.2) are rounded to 3 decimals to stay sane.
    """
    if quantity is None:
        return ""
    rounded = round(float(quantity), 3)
    text = f"{rounded:.3f}".rstrip("0").rstrip(".")
    return text or "0"


def ingredient_object(name: str, quantity: Any = None, unit: Optional[str] = None) -> Dict[str, Any]:
    """Canonical storage shape: name trimmed, quantity number|None, unit normalized."""
    return {
        "name": (name or "").strip(),
        "quantity": quantity,
        "unit": normalize_unit(unit),
    }


def format_ingredient(ingredient: Any) -> str:
    """
    Display text: '1.5 cup sugar', '2 eggs', 'crème fraîche'.
    Quantity first, then unit (when present), then name. Plain strings (legacy)
    are returned as-is.
    """
    if isinstance(ingredient, str):
        return ingredient.strip()
    name = (ingredient.get("name") or "").strip()
    quantity = ingredient.get("quantity")
    unit = normalize_unit(ingredient.get("unit"))
    parts = []
    if quantity is not None:
        parts.append(format_quantity(quantity))
        if unit:
            parts.append(unit)
    parts.append(name)
    return " ".join(parts)