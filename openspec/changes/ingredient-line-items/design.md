# Design

## Context

- `models/recipe.py` stores `staple_ingredients` and `required_ingredients` as JSON arrays of `{name, quantity, unit}`. The migration chain ends at `b3c4d5e6f7a8`.
- `validation/recipe_payload.py` validates the arrays. `domain/ingredients.py` holds `normalize_ingredient` (case- and accent-insensitive key), `normalize_unit`, `format_quantity`, `format_ingredient` (quantity-first) and `ingredient_object`.
- `services/recipe_search.py` searches ingredient names with `json_array_elements(...)->>'name'`. `services/staples.py` remembers staple names in `known_staples`, keyed by `normalize_ingredient(name)`.
- `services/recipes.add_ingredients_to_keep` passes `recipe.required_ingredients` (dicts) to `services/keep.py`, which formats Keep items quantity-first using `domain.format_ingredient`.
- Frontend: `DraftIngredient {name, quantity, unit, staple}` with three inputs; rows are keyed `${index}:${name}`. `lib/ingredients.ts` mirrors the backend formatting. The frontend has no test runner. Node 22 is available on the host.
- Depends on `run-migrations-on-startup`: the new revision is applied when the container starts.

## Goals / Non-Goals

**Goals:**
- Ingredients become first-class rows with a staple flag, and existing data migrates without loss.
- One amount grammar, used by the backend (the authority) and mirrored in the frontend, with shared test cases.
- A two-box form with inline errors, stable row keys and the duplicate rule.
- Name-first display everywhere in the UI.

**Non-Goals:**
- The Keep item text and merge rules (`keep-name-first-items`). `services/keep.py` and `domain.format_ingredient` are left untouched here.
- A shared ingredient catalog, synonyms or plural folding.
- Unicode fraction characters (`½`), ranges (`1-2`) and wordy amounts (`a pinch`).

## Decisions

1. **Table `recipe_ingredients`:**
   - `id` serial PK;
   - `recipe_id` `String(100)` FK → `recipes.id`, `ON DELETE CASCADE`, indexed;
   - `name` `String(200)` NOT NULL;
   - `quantity` `Numeric(12,3)` NULL;
   - `unit` `String(100)` NOT NULL default `''`;
   - `staple` Boolean NOT NULL default false;
   - checks: `quantity IS NULL OR quantity > 0` and `quantity IS NOT NULL OR unit = ''`.

   `Recipe.ingredients` is a relationship with `cascade="all, delete-orphan"`, ordered by `func.lower(name)`. Update replaces the whole collection (delete-orphan removes old rows).
   - *No `position` column:* the order is alphabetical, as decided.
   - *No DB unique constraint on name:* accent-insensitive uniqueness isn't expressible without `unaccent` in an index expression (not immutable), and legacy data may contain duplicates (see Decision 3). Uniqueness is enforced in validation.
   - *`Numeric` instead of float:* sums stay exact. Serialization converts to a JSON number via `float(...)`.

2. **API shape:** `to_dict()` returns `ingredients: [{name, quantity, unit, staple}]` and drops `stapleIngredients`/`requiredIngredients`. The request takes `ingredients: [{name, amount, staple}]`.
   - The backend parses `amount`, so the parser has a single authority.
   - Responses return the parsed parts, so clients never re-parse.
   - The edit form rebuilds the amount text with `formatAmount(quantity, unit)` (e.g. `"1.5 cup"`).
   - *Alternative:* the client sends `quantity`/`unit` already parsed. Rejected, because the backend would then trust client parsing.

3. **Migration `c4d5e6f7a8b9_recipe_ingredients`** (down_revision `b3c4d5e6f7a8`):
   1. Create the table.
   2. For each recipe, read both JSON columns and insert one row per element:
      - dict entries keep name, quantity and unit;
      - strings become a name-only row;
      - `staple = (column == 'staple_ingredients')`;
      - names are trimmed with inner spaces collapsed, and empty names are skipped.
   3. Drop the two JSON columns.

   The downgrade re-adds the JSON columns, rebuilds the arrays from the rows, then drops the table. A downgrade is never run in production (deploy rule), but it is kept for local work.
   - Existing duplicate names are kept as they are. Saving such a recipe afterwards triggers the duplicate error, and the user removes one row.
   - The quantity is copied as-is, and a non-positive legacy value is set to NULL (with unit `''`) to satisfy the check constraint.

4. **Amount grammar** (in `domain/ingredients.py`: `parse_amount(text) -> (quantity|None, unit)`, raising `ValueError` with a user-facing message):
   ```
   amount   := ws* [ quantity ws* unit? ] ws*
   quantity := INT ws+ INT "/" INT        -- mixed, tried first
             | INT "/" INT                -- fraction
             | INT ( ("." | ",") DIGITS )? -- integer / decimal
   unit     := any text without "+", "(", ")"   (trimmed, inner spaces collapsed, lowercased)
   ```
   - The quantity is rounded to 3 decimals and must be > 0. A denominator of 0 is invalid.
   - `"1 15 oz can"`: no slash follows the second number, so this is quantity 1 and unit `15 oz can`.
   - `"1,000"` is read as 1.0: comma is a decimal separator. This is documented, and thousands separators are not supported.
   - The TypeScript mirror `parseAmount` in `lib/ingredients.ts` returns `{ok, quantity, unit} | {ok: false, message}`.

5. **Shared test cases:** `backend/tests/fixtures/amount_cases.json` lists `[input, expected quantity|null, expected unit | "error"]`.
   - The backend test (`tests/test_amounts.py`) loads it from inside the image.
   - The frontend check `frontend/scripts/check-ingredients.ts` runs on the host with `node --experimental-strip-types` and reads the same file through `../backend/tests/fixtures/`.
   - The same file also lists `formatAmount`/`formatIngredient` cases, so both implementations of `format_quantity` stay aligned.
   - *Alternative:* adding a JS test runner. Rejected because it adds a dependency for about 30 assertions.

6. **Normalization for names:**
   - Stored names are trimmed with inner spaces collapsed, and keep their case.
   - The duplicate key is the existing `normalize_ingredient` (casefold + accent strip), applied after collapsing spaces.
   - Units are stored lowercased (as today).

7. **Validation errors** stay in the existing `fields` shape, `{"ingredients": "Ingredient 3 (sugar): amount needs a number first."}`. The frontend's main guard is its own inline validation, and the backend message is shown as the form's toast if it ever triggers.

8. **Form state:** `DraftIngredient = {key, name, amount, staple}`.
   - `key` is a client-only random id (`Math.random().toString(36).slice(2)`), used as the React key. `crypto.randomUUID()` is not used: it only exists in secure contexts, and the Pi serves the app over plain HTTP on the LAN.
   - `addIngredient(amount, name)` returns `{ok: true} | {ok: false, field: "amount" | "name", message}`.
   - Row edits validate with the same function, excluding the row itself from the duplicate check.
   - Rows keep entry order while editing; the API order (alphabetical) applies on reload. This avoids rows jumping while the user types.

9. **Keep stays on today's format for now.** `services/recipes.add_ingredients_to_keep` passes `[{name, quantity: float|None, unit}]` for the non-staple rows. `keep.py` is unchanged, so Keep keeps working with its current, quantity-first format until `keep-name-first-items` lands. The clipboard fallback (frontend) uses the new name-first format straight away.

## Risks / Trade-offs

- **The breaking API change needs backend and frontend deployed together** → They are deployed together by the deploy skill (`docker compose up -d --build backend frontend`).
- **Two parsers can drift apart** → A shared fixture file is run by both test suites (Decision 5).
- **`1/3` round-trips as `0.333`** → Accepted: quantities are stored as decimals by design.
- **Legacy duplicate names block saving until fixed** → The inline duplicate error names the row, so the fix is one click.
- **Data loss on migration** → The migration copies before dropping the columns, and its verification compares row counts with the array lengths before the drop.

## Migration Plan

1. Deploy after `run-migrations-on-startup`. The entrypoint applies `c4d5e6f7a8b9`.
2. Pre-deploy check on the Pi: `docker compose exec postgres pg_dump -U recipes_user recipes_db > backup.sql` (read-only). This is recommended because the migration drops columns.
3. Rollback: restore the previous images, then run `alembic downgrade b3c4d5e6f7a8` locally only. On the Pi, restore from the backup instead (deploy rule: never downgrade).
