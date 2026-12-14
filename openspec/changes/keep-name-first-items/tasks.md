# Tasks

## 1. Item format, parsing and merging

- [ ] 1.1 In `backend/dinnerplate/domain/ingredients.py`, make `format_ingredient` name-first (`name` or `name (amount)`), with a multi-group helper (`name (1 cup + 100 g)`) that `services/keep.py` reuses. Keep its single-group output identical to the frontend `formatIngredient` (the shared fixture cases from `ingredient-line-items` must still pass). Add a backend test for the multi-group format, and verify that pytest and `node --experimental-strip-types frontend/scripts/check-ingredients.ts` pass.
- [ ] 1.2 In `backend/dinnerplate/services/keep.py`, replace `ParsedItem`, `parse_item`, `merge_item`, `format_item`, `_match_key` and the counted mode with:
  - `KeepItem`;
  - `read_item`, following design.md §2;
  - `merge`, following §4;
  - `format_item`.

  Update the module docstring with the new format. Verify with the unit tests in 1.4.
- [ ] 1.3 Rewrite `add_items_to_list`. For each ingredient:
  - scan the list's items plus the ones added during this call, and prefer the first unchecked match by `ingredient_key`, then the first checked one;
  - a new ingredient becomes a new item at the bottom;
  - a checked match is unchecked and replaced;
  - an unchecked match is merged.

  Keep the result shape `{added, incremented}`. Verify with the unit tests in 1.4.
- [ ] 1.4 Rewrite `backend/tests/test_keep.py` with one test per scenario in `specs/keep-shopping-list/spec.md`, plus the bugs reproduced against `main`:
  - `large eggs` (2) + `large eggs` (1) → `large eggs (3)`;
  - `olive oil` (2) + (1) → `olive oil (3)`;
  - two ingredients added in the same call that share a name merge into one item.

  Verify that `docker compose exec backend sh -c "pip install -r requirements-dev.txt && python -m pytest -q"` passes.

## 2. Docs

- [ ] 2.1 In `backend/README.md`, document the Keep item format and the merge rules (same unit adds up, different units are joined with ` + `, bare counts as 1, different names never merge, old quantity-first items are left alone), using examples from the tests. Verify that every example matches a test case.

## 3. Integration check

- [ ] 3.1 With Keep configured (`backend/.env`):
  1. Create a recipe with `large eggs` (2), `tomatoes` (1 15 oz can) and `sugar` (1.5 cup).
  2. Add a bare `sugar` by hand to the Keep list.
  3. Click "Add ingredients" twice.

  The list then shows:
  - `large eggs (4)` and `tomatoes (2 15 oz can)`, each once;
  - `sugar (1 + 3 cup)`.

  If Keep isn't available, run the same sequence against the fake list in a pytest test and record it.
