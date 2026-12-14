# Proposal

## Why

Keep list items are written quantity-first (`2 green onions`, `1.5 cup sugar`). `services/keep.py` has to guess which words are the unit and which are the name, and with free-text units that guess is often wrong. These bugs were reproduced against `main`:
- `2 large eggs` + `1 large eggs` → two separate lines.
- `1 15 oz can tomatoes` twice → two separate lines.
- `2 green onions` + `1 onions` → `2 green + 1 onions`, which corrupts another ingredient's item.
- A bare `sugar` + `1 cup sugar` → `1 cup sugar`: the existing count is lost.

`ingredient-line-items` makes the name its own field and sets the display format to `{name} ({quantity} {unit})`. Using the same format on the Keep list removes the ambiguity: the name is everything before the final parenthesised amount.

## What Changes

- **New and merged Keep items use the name-first format:** `sugar (1.5 cup)`, `eggs (2)`, `sugar (1 cup + 100 g)`. A bare ingredient is just `sugar`.
- **Reading an item:** when the text ends with `(...)` and every `+`-separated part inside is a valid amount, the name is the text before it. Otherwise the whole text is the name and the item has no amount (so `tomatoes (canned)` is a name).
- **Matching:** the incoming ingredient matches an item when their names are equal, ignoring case, accents and repeated spaces. Different names never merge, so `green onions` ≠ `onions` and `egg` ≠ `eggs`. The naive plural fold is removed.
- **Merging:**
  - Quantities are added only when the units match (ignoring case). Otherwise a new group is added inside the parentheses, joined with ` + `.
  - A bare ingredient or item counts as a quantity of 1 with no unit:
    - `sugar` + `sugar` → `sugar (2)`;
    - `sugar` + `sugar (1 cup)` → `sugar (1 + 1 cup)`;
    - `sugar (1 cup)` + `sugar` → `sugar (1 cup + 1)`.
- **Checked items** are still unchecked, and their text is replaced by the incoming ingredient. Among several items with the same name, the first unchecked one is preferred.
- **Old quantity-first items** already on a list (`1.5 cup sugar`) are no longer recognised. They are left alone, and a new name-first item is added next to them. This happens once per item.
- The `parse_item` guessing logic and the "counted" mode are removed. Keep tests are rewritten around the new format.
- `backend/README.md` documents the Keep item format and merge rules.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `keep-shopping-list`: the item text format becomes name-first, matching uses only the normalized name, bare ingredients count as 1 inside the unified merge rule, and similar-but-different names stay separate.

## Impact

- `backend/dinnerplate/services/keep.py` (parsing, matching, merging, formatting), `backend/dinnerplate/domain/ingredients.py` (`format_ingredient` becomes name-first).
- `backend/tests/test_keep.py` (rewritten), `backend/README.md`.
- Depends on `ingredient-line-items` (`parse_amount`, `format_amount`, `ingredient_key`, and the frontend clipboard already being name-first).
- No API or DB change.
