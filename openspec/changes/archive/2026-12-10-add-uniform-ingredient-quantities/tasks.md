# Tasks

## 1. Backend domain and data model

- [x] 1.1 Add `normalize_unit` (trim + lowercase) plus `format_quantity` + `format_ingredient` helpers to `backend/dinnerplate/domain/ingredients.py`; verify with pytest unit tests covering "1.5 cup sugar", "2 eggs", "crème fraîche", unit normalization (" Cup " → "cup"), and trailing-zero trimming (add pytest to `backend/requirements.txt` with a minimal test setup).
- [x] 1.2 Write the Alembic migration converting `staple_ingredients`/`required_ingredients` from string arrays to `{name, quantity, unit}` objects (idempotent upgrade, reversible downgrade restoring names); verify with `docker compose exec backend flask db upgrade` then `downgrade` then `upgrade` on a database containing legacy rows, checking row contents at each step.

## 2. Backend API

- [x] 2.1 Update `validation/recipe_payload.py` to accept the ingredient object shape (name required, positive numeric quantity optional, unit only with quantity, unit trimmed/lowercased); verify with pytest tests for valid, nameless, non-positive-quantity, and unit-without-quantity payloads plus unknown-unit acceptance.
- [x] 2.2 Update `services/recipe_search.py` to match `value->>'name'` per JSON element; verify by creating a recipe with "1.5 cup sugar" via the API and confirming `?q=sugar` matches while `?q=cup` does not.
- [x] 2.3 Update `services/staples.py` (`remember_staples` accepts ingredient objects, stores normalized names) and `seeds/seed_database.py` (emit object shape); verify by running the seeder against a fresh database and checking `GET /api/recipes` and `GET /api/staples` responses.
- [x] 2.4 Verify the full recipe CRUD flow through the running API: create with structured ingredients, read back unchanged, update, and confirm 400 field errors for an invalid ingredient (spec: "The recipe API stores structured ingredients").

## 3. Google Keep merge

- [x] 3.1 Rework `parse_item`/`format_item` in `services/keep.py` into the name + (unit, quantity) group model, handling new formats and legacy "sugar (2)"/"sugar" text; verify with pytest tests for parsing and formatting each legacy and new shape.
- [x] 3.2 Implement the merge rules in `add_items` (same unit adds up; different units combine with "+"; pure-count items keep "(n)"; checked items uncheck and reset) using the group model; verify with pytest tests against a fake keep list object covering: "1.5 cup" + "1 cup" → "2.5 cup sugar"; "1 cup" + "100 g" → "1 cup + 100 g sugar"; "2 eggs" + "1 egg" → "3 eggs"; "sugar" + "sugar" → "sugar (2)"; third-unit join; checked-item reset.
- [x] 3.3 Ensure the keep route passes structured ingredients and the frontend clipboard fallback (`AddIngredientsButton` + `catalog/[id]/actions.ts`) receives pre-formatted lines including quantities ("1.5 cup sugar", "2 eggs"); verify by triggering the fallback path (Keep unconfigured) and checking the toast + clipboard text.

## 4. Frontend types and data flow

- [x] 4.1 Update `frontend/app/types/recipe.ts` (`Recipe` ingredients and `DraftIngredient` to `{name, quantity, unit, ...}`); verify `npx tsc --noEmit` passes with the new types (errors elsewhere will surface as tasks land).
- [x] 4.2 Update `lib/recipeDraft.ts`: parse quantity text (comma/dot tolerant, positive) when adding, validate (quantity requires positive number; unit only with quantity), and map drafts to/from the API object shape both ways; verify with tests or a manual form round-trip: create recipe with "1.5 cup sugar" + "2 eggs", edit it, confirm values survive.

## 5. Frontend UI

- [x] 5.1 Rework `IngredientsStep`/`IngredientRow` inputs to name + quantity + unit (unit a free-text input, empty by default); verify in the browser that "1.5", "cup", "sugar" can be entered and the row displays "1.5 cup sugar", that an arbitrary unit like "pinch" is accepted, and that a name-only ingredient displays as just its name.
- [x] 5.2 Update `RecipeIngredients` (details page) to render quantity + unit + name; verify a migrated legacy recipe shows plain names and a new recipe shows "1.5 cup sugar".
- [x] 5.3 Verify staple behavior end to end: an ingredient saved as a staple pre-checks a new quantity ingredient of the same name, and the details page still renders staples muted; also verify search-by-name still works from the catalog UI.

## 6. Integration check

- [x] 6.1 Full flow on `docker compose up`: reseed, create a recipe with mixed units, add ingredients to Keep (or fallback clipboard), confirm the displayed and copied text match the spec formats; run `openspec validate add-uniform-ingredient-quantities` clean.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Mark the README todo "Add uniform quantities to ingredients" as done when archiving.