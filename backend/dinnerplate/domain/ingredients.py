"""Ingredient name normalization, shared by staple memory and lookups."""

import unicodedata


def normalize_ingredient(name: str) -> str:
    """'  Crème Fraîche ' -> 'creme fraiche': case- and accent-insensitive key."""
    decomposed = unicodedata.normalize("NFKD", name.strip().lower())
    return "".join(char for char in decomposed if not unicodedata.combining(char))
