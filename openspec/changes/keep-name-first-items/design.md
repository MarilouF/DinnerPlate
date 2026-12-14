# Design

## Context

- `services/keep.py` contains:
  - `parse_item`, which guesses the unit and the name from quantity-first text;
  - `format_item`, `merge_item`, a "counted" mode for legacy `sugar (n)` items, and `_match_key` (a naive plural fold);
  - `add_items_to_list(glist, ingredients)`, which indexes existing items by parsed name (the first item per key wins);
  - `add_items`, which wraps the gkeepapi sync.
- `backend/tests/test_keep.py` tests these functions against a fake list.
- After `ingredient-line-items`, `domain/ingredients.py` provides `parse_amount`, `format_amount`, `normalize_name` and `ingredient_key`. The service passes `[{name, quantity: float|None, unit}]` for required ingredients only.

## Goals / Non-Goals

**Goals:**
- Item text that can be parsed without ambiguity, and one merge rule covering bare and quantity items.
- Reuse the ingredient amount grammar, so that hand-edited items (`sugar (1/2 cup)`) are understood.

**Non-Goals:**
- Converting old quantity-first items already on users' lists (see Risks).
- Synonyms or plural folding.
- Converting between units (`1 cup` + `250 ml`).

## Decisions

1. **The item model is `KeepItem(name: str, groups: list[(unit, Decimal)])`.** `groups == []` means a bare item. The counted mode goes away: `sugar (2)` is simply the group `("", 2)`.

2. **Parsing (`read_item(text)`):**
   - Match `^(?P<name>.*?)\s*\((?P<inner>[^()]*)\)\s*$`. The last group has no nested parentheses, and the lazy name keeps earlier parentheses in the name.
   - Split `inner` on `+` and run `parse_amount` on each trimmed part. Every part must give a quantity, so an empty part or one without a number means it is not an amount. If all parts parse and `name` is non-empty, return the name and the groups.
   - Otherwise return `KeepItem(text.strip(), [])`.

   *Alternative:* keeping a fallback for quantity-first text. Rejected, because that is exactly the ambiguity we are removing.

3. **Matching:** `ingredient_key(item.name) == ingredient_key(ingredient.name)`.
   - The candidates are `glist.items` in list order, plus the items created earlier in the same call.
   - The first unchecked match wins. If there is none, the first checked match is used.
   - Matching is computed per ingredient (not as a dict built up front), so items added during the call are visible to later ingredients.

4. **Merging** (`merge(item, ingredient) -> KeepItem`):
   1. `existing = item.groups or [("", 1)]`.
   2. `incoming = (unit, quantity)` when the ingredient has a quantity, else `("", 1)`.
   3. If a group has the same unit (case-insensitive, spaces collapsed), add the quantity to it. Otherwise append the incoming group.
   4. The existing item's name text is kept, so the user's capitalization stays as it is.

   A checked match is replaced with `format_ingredient(ingredient)` and unchecked, as today.

5. **Formatting:** `format_ingredient` in `domain/ingredients.py` becomes name-first, `name` or `name (g1 + g2 …)`, using `format_amount` for each group. Keep is its only backend user. `format_item(KeepItem)` uses the same helper. The result is identical to the frontend's `formatIngredient` and is covered by the shared fixture cases from `ingredient-line-items`, extended with a multi-group case.

6. **Arithmetic** uses `Decimal`, so sums like `0.1 + 0.2` stay exact. Display goes through `format_amount` (3 decimals at most, no trailing zeros).

## Risks / Trade-offs

- **Old quantity-first items on existing lists aren't merged, and a duplicate line appears once** → Accepted, because Keep lists are short-lived. The README notes this. The user can tick off or delete the old line.
- **A hand-written item like `notes (2 + 3)` is read as an amount** → This is harmless: it only merges when an ingredient named `notes` is added.
- **An item name the user typed differently (`Sugar` vs `sugar`) keeps the user's version** → This is intended.

## Migration Plan

Deploy after `ingredient-line-items`. Nothing needs migrating, and rollback is a redeploy of the previous image.
