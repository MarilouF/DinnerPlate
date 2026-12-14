# Tasks

## 1. Amount parsing and formatting (backend)

- [ ] 1.1 Create `backend/tests/fixtures/amount_cases.json`, covering:
  - `parse` cases: `""`, `"2"`, `"1.5 cup"`, `"1,5 kg"`, `"1/2"`, `"1/3"` → 0.333, `"1 1/2 cup"`, `"100g"`, `" 1  Bag "` → `bag`, `"1 15 oz can"`;
  - errors: `"0"`, `"-1"`, `"1/0"`, `"a pinch"`, `"2 (cups)"`, `"1 cup + 2 tbsp"`, `"0x10"`, `"1e3"`;
  - `format` cases: `(1.5, "cup")` → `"1.5 cup"`, `(2, "")` → `"2"`, `(0.1 + 0.2, "")` → `"0.3"`;
  - `formatIngredient` cases: `sugar (1.5 cup)`, `eggs (2)`, `crème fraîche`.

  Verify that the file is valid JSON (`python -m json.tool`).
- [ ] 1.2 In `backend/dinnerplate/domain/ingredients.py`, add:
  - `parse_amount(text) -> (Optional[Decimal], str)`, following the grammar in design.md §4 and raising `ValueError` with a user-facing message;
  - `format_amount(quantity, unit)`;
  - `normalize_name(name)` (trim and collapse spaces);
  - `ingredient_key(name)` (`normalize_ingredient(normalize_name(name))`).

  Leave `format_ingredient` untouched: Keep still uses it. Add `backend/tests/test_amounts.py`, driven by the fixture file, and verify with `docker compose exec backend sh -c "pip install -r requirements-dev.txt && python -m pytest -q tests/test_amounts.py"`.

## 2. Data model and migration

- [ ] 2.1 Add `backend/dinnerplate/models/recipe_ingredient.py` (`RecipeIngredient`, following design.md §1), register it in `models/__init__.py` and `dinnerplate/__init__.py`, and give it a `to_dict()` that returns `{name, quantity: float|None, unit, staple}`. In `models/recipe.py`:
  - add the `ingredients` relationship (cascade delete-orphan, ordered by `lower(name)`);
  - remove the JSON columns;
  - make `to_dict()` return `ingredients`.

  Verify with `python -c "from app import app"` inside the container.
- [ ] 2.2 Add `backend/migrations/versions/c4d5e6f7a8b9_recipe_ingredients.py` (down_revision `b3c4d5e6f7a8`). It creates the table, copies both JSON columns into it following design.md §3, then drops the columns. The downgrade rebuilds the arrays.

  Verify on a copy of real data:
  1. Before upgrading, record `SELECT sum(json_array_length(staple_ingredients) + json_array_length(required_ingredients)) FROM recipes`.
  2. After the backend restart, `SELECT count(*) FROM recipe_ingredients` is the same (no empty names in the data).
  3. A recipe with `{sugar, 1.5, cup}` and a plain-string staple both appear correctly through `GET /api/recipes/<id>`.
  4. `alembic downgrade b3c4d5e6f7a8 && alembic upgrade head` works locally.

## 3. Validation, services, seeds

- [ ] 3.1 Rewrite `_clean_ingredients` in `validation/recipe_payload.py` to accept `ingredients: [{name, amount, staple}]`:
  - names are normalized and required;
  - `parse_amount` is applied, and its errors are reported as `Ingredient N (name): message`;
  - `staple` must be a boolean (default false);
  - duplicates are rejected by `ingredient_key`.

  The function returns row values for the service. Update `backend/tests/test_recipe_payload.py` for the new shape, covering every error case in the spec plus a duplicate (`crème fraîche` / `Creme Fraiche`). Verify that pytest passes.
- [ ] 3.2 Update `services/recipes.py`: create and update build `RecipeIngredient` rows (update replaces the collection). `remember_staples` receives the names of the staple rows, and `add_ingredients_to_keep` passes the non-staple rows as `{name, quantity (float|None), unit}` dicts.

  Verify with curl:
  - `POST /api/recipes` with `amount: "1 1/2 cup"` returns `quantity: 1.5, unit: "cup"`;
  - a `PUT` that drops an ingredient removes its row (`SELECT count(*) FROM recipe_ingredients WHERE recipe_id=...`);
  - `DELETE` cascades.
- [ ] 3.3 Update `services/recipe_search.py` to search with an `EXISTS` subquery over `recipe_ingredients.name` (unaccent + ilike), and `services/staples.py` to drop the legacy string handling. Verify with `curl 'localhost:5000/api/recipes?q=creme'`, which finds a recipe containing "Crème fraîche", and `?q=cup`, which finds nothing by unit alone.
- [ ] 3.4 Update `seeds/seed_database.py` to build `RecipeIngredient` rows from the seed JSON's two string arrays (the staple flag comes from the array), replacing a seeded recipe's rows on re-run. Verify that running the seeder twice leaves `SELECT count(*) FROM recipe_ingredients` unchanged.
- [ ] 3.5 Update `backend/README.md`:
  - "Database Schema": add the `recipe_ingredients` table and drop the JSON columns;
  - API section: document the `ingredients` request and response shapes and the amount grammar, with examples from the fixture file.

  Verify that the examples match the fixture file.

## 4. Frontend types and helpers

- [ ] 4.1 In `frontend/app/types/recipe.ts`:
  - `RecipeIngredient = {name, quantity: number|null, unit, staple}`;
  - `Recipe.ingredients` replaces the two arrays;
  - `NewRecipe.ingredients: {name, amount, staple}[]`;
  - `DraftIngredient = {key, name, amount, staple}`.

  Fix `lib/pickWeights.ts` (`ingredients: []`). Verification: covered by 4.3 and the build in 5.4.
- [ ] 4.2 In `frontend/app/lib/ingredients.ts`, add `parseAmount` (the TS mirror of design.md §4) and `formatAmount`, change `formatIngredient` to `{name} ({amount})`, and add `ingredientKey`. Remove `parseQuantityText` once nothing uses it. These functions must stay import-free so the host check can run them.
- [ ] 4.3 Add `frontend/scripts/check-ingredients.ts`. It reads `../backend/tests/fixtures/amount_cases.json`, asserts that `parseAmount`, `formatAmount` and `formatIngredient` match every case, and exits non-zero on mismatch. Document `node --experimental-strip-types scripts/check-ingredients.ts` in `frontend/README.md`, and verify that it passes.
- [ ] 4.4 In `frontend/app/lib/recipeDraft.ts`:
  - `recipeToDraft` maps `ingredients` into draft rows, with `amount = formatAmount(quantity, unit)` and a fresh `key`;
  - `toNewRecipe` sends `{name, amount, staple}`;
  - `ingredientError` uses `parseAmount` plus the name rule;
  - the save guard reports the first row error.

  Add a round-trip assertion to `check-ingredients.ts`: a recipe with `{sugar, 1.5, cup, false}` goes through `recipeToDraft` and then `toNewRecipe`, and gives `{name: "sugar", amount: "1.5 cup", staple: false}`. Verify that it passes.

## 5. Frontend UI

- [ ] 5.1 Update `RecipeForm/useRecipeDraft.ts`:
  - `addIngredient(amount, name)` returns `{ok} | {ok: false, field, message}` and enforces the duplicate rule through `ingredientKey`;
  - `updateIngredient(key, patch)` is addressed by key;
  - known staples pre-check by name, as today.

  Verification: covered by 5.2.
- [ ] 5.2 Update `RecipeForm/steps/IngredientsStep.tsx` and `IngredientRow.tsx`:
  - two boxes, amount (placeholder "1 cup") and then name, plus the staple checkbox and remove;
  - an inline error under the faulty box, cleared when that box changes;
  - row errors from `ingredientError` plus the duplicate check (excluding the row itself);
  - `key={ingredient.key}`.

  Verify in the browser (`docker compose up -d --build frontend`):
  - `a pinch`/`salt` → amount error;
  - empty name → name error;
  - `Sugar` then `sugar` → duplicate error;
  - `1 1/2 cup`/`sugar` → the row shows `1.5 cup`;
  - typing in a row's name box keeps focus.
- [ ] 5.3 Update `RecipeDetails/RecipeIngredients.tsx` and `RecipeDetails.tsx` (required first, then staples, each in API order, displayed with `formatIngredient`), and `RecipeCard.tsx`/`AddIngredientsButton.tsx` (pass the non-staple ingredients, clipboard lines via `formatIngredient`). Verify:
  - the details page shows `sugar (1.5 cup)` and `eggs (2)`;
  - with Keep unconfigured, the clipboard holds the name-first lines.
- [ ] 5.4 Run `docker compose build frontend` (type check and lint pass) and update `frontend/README.md`, covering the ingredient form and the display format. Verify that the build succeeds.

## 6. Integration check

- [ ] 6.1 Start from a copy of the current database (or a fresh volume plus the seeds, plus one recipe created through the old API with `{sugar, 1.5, cup}`), then run `docker compose up -d --build`. Verify:
  1. Every recipe still shows all its ingredients, in alphabetical order, with staples marked.
  2. Editing and saving a recipe without changes keeps the same ingredients.
  3. Search by ingredient name still works.
  4. "Add ingredients" still pushes to Keep, or falls back to the clipboard.
  5. `python -m pytest -q` and `node --experimental-strip-types scripts/check-ingredients.ts` pass.
