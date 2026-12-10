# Design

## Context

See proposal.md — Why. Current state that shapes the approach:

- Ingredients are plain strings in two JSON columns on `recipes` (`staple_ingredients`, `required_ingredients`), validated as string lists in `backend/dinnerplate/validation/recipe_payload.py` and mirrored 1:1 by the frontend `Recipe` type. `Recipe.to_dict()` is the API contract.
- The Google Keep push (`backend/dinnerplate/services/keep.py`) merges by casefolded name into "name (count)" items via `parse_item`/`format_item`; checked items get unchecked and reset. The frontend `AddIngredientsButton` falls back to copying `ingredients.join("\n")` to the clipboard.
- Recipe search (`services/recipe_search.py`) matches ingredients with `json_array_elements_text` + ILIKE on the raw JSON text of each element.
- The recipe form (`frontend/app/components/RecipeForm/`) keeps draft ingredients as `{name, staple}`; staples are pre-checked from `/api/staples`, which returns normalized names only (`services/staples.py` keys `known_staples` by name).
- Alembic migrations live in `backend/migrations/`; one initial migration exists. Seeds (`backend/seeds/seed_database.py`) write string ingredients directly to the model.
- The in-flight `add-saved-recipes` change makes "Add ingredients" save the recipe first, then push to Keep. This change must not regress that ordering.

## Goals / Non-Goals

**Goals:**
- One ingredient shape end to end: `{name, quantity?, unit?}` in DB, API, frontend types, and Keep items.
- Deterministic Keep merging keyed by normalized name + unit, with combined multi-unit items.
- Zero data loss for existing recipes and staple memory.

**Non-Goals:**
- Unit conversion or equivalence (no "1 cup = 200 g"); different units never combine numerically.
- Making quantity required in the form (bare-name ingredients stay valid).
- Per-recipe shopping lists, multiple Keep lists, or Keep list item placement changes.
- Changing staple memory semantics (still name-keyed).

## Decisions

### 1. Ingredient objects in the existing JSON columns, migrated in place

Store each ingredient as an object `{"name": str, "quantity": number|null, "unit": str}` (`unit` defaults to `""`; `quantity` may be absent/null). An Alembic data migration rewrites every `recipes` row's two arrays from strings to `{name, quantity: null, unit: ""}`. The model keeps `db.JSON` columns; no new table.

- *Why:* the columns are already JSON; objects keep name/quantity/unit atomic and queryable, and a one-off migration removes the dual string/object shape that would otherwise have to be handled everywhere (validation, search, seeds, frontend).
- *Alternative:* normalize-on-read (keep strings, no migration) — rejected: it leaks a compat shim into every consumer and keeps the API shape ambiguous.

### 2. `quantity` is a float; display formatting trims trailing zeros

Validate `quantity` as a positive finite number (int or float). Format for display as the shortest plain representation (`1.5` → "1.5", `2.0` → "2") shared by backend (Keep text, clipboard fallback) and frontend (a small `formatQuantity` util in `frontend/app/lib/ingredients.ts`).

- *Why:* recipes use fractional cups ("1.5"); floats with a shared formatter keep "2" from rendering as "2.0" anywhere. Decimal/string quantities were rejected as heavier than needed for shopping-list math.

### 3. Free-text unit input, normalized on the backend

The form's unit control is a plain text input, empty by default — no fixed list. The backend does NOT constrain the unit value: it trims and lowercases any non-empty unit string (`normalize_unit` in `backend/dinnerplate/domain/ingredients.py`) and only enforces the structural rules from the spec (name required, quantity required when unit present, quantity positive).

- *Why:* the user explicitly prefers unrestricted free text over a dropdown; lenient storage plus trim/lowercase keeps the common case working ("Cup" and "cup" merge) without maintaining a list on both sides or a migration whenever a unit is added.
- *Alternative:* fixed dropdown (`UNIT_OPTIONS`) — rejected by the user despite its cleaner merge keys: it would require keeping the list in sync frontend/backend and can't express an unusual unit ("pinch", "handful", "15 oz can").
- *Consequence (accepted):* synonym/plural drift ("cups" vs "cup", "tbsp" vs "tablespoon") does NOT merge; it shows as separate groups on the Keep item. If this becomes annoying, a normalization map can be added later without changing the stored shape.

### 4. Ingredient text helpers in one backend domain module

Extend `backend/dinnerplate/domain/ingredients.py` with: `format_ingredient(ing)` → "1.5 cup sugar" / "2 eggs" / "crème fraîche" (quantity formatted per decision 2, unit omitted when empty), and `normalize_unit(unit)` → trim + lowercase. `services/keep.py`, the clipboard-fallback path, and validation all use these so displayed text is identical everywhere.

- *Why:* the same string is shown in the recipe details, the Keep item, and the clipboard fallback; one formatter prevents drift.

### 5. Keep merge: parse items into name + (unit, quantity) groups

Rework `services/keep.py`'s item model:

- `parse_item(text)` returns `{name, groups: [(unit, quantity), ...], count_mode: bool}`. It understands the new formats ("1 cup + 100 g sugar") and the legacy "sugar (2)" / "sugar" forms (legacy → a unitless count group with `count_mode`). Matching stays keyed on casefolded name.
- On add: if the item is checked → uncheck and replace text with the new ingredient (unchanged behavior). Else merge the incoming group into the parsed groups: same unit → add quantities; otherwise append a new group.
- Formatting: single group without unit → legacy "sugar (2)" form (keeps existing lists looking familiar); single group with unit → "1.5 cup sugar"; multiple groups → groups joined " + " with unitless groups rendered as their bare quantity and the name once: "1 cup + 100 g sugar". Legacy `count` groups mixed with quantity groups render as the bare count among the groups (e.g. "2 + 1 cup sugar") — a rare edge case, acceptable per spec ("shows both groups with the name once").

- *Why:* keeping the legacy "(n)" rendering for pure-count items preserves today's lists; the group model makes both merge directions ("add up", "combine units") a simple list operation.
- *Alternative:* store structured data in Keep note labels/extra fields — rejected: gkeepapi support is unreliable and the list is often edited by hand in the Keep app, so item text must remain the source of truth.

### 6. Search matches the `name` field of each element

Switch `_any_element_matches` from `json_array_elements_text` to `json_array_elements` with `value->>'name'`, so searches match ingredient names only (not units or numbers), preserving today's behavior and satisfying the search spec.

- *Why:* after the shape change, element text would be raw JSON (`{"name": ...}`), which would make searches for "cup" hit every cup-measured ingredient and expose JSON syntax to users.

### 7. Frontend draft: quantity and unit as text

`DraftIngredient` becomes `{name, quantity: string, unit: string, staple}` — quantity held as raw text while typing (parsed with a comma/dot-tolerant parse on add), unit a plain text input, empty by default. `IngredientRow` shows "qty unit name" and per-row quantity/unit editing is added; `recipeDraft.ts` parses and validates on save (positive number, unit only with quantity) and `toNewRecipe` emits the object shape. `recipeToDraft` reverses it.

- *Why:* text-while-typing avoids fighting controlled numeric inputs (half-typed "1.", "," vs "."); parsing at add-time centralizes validation.

### 8. Staples untouched

`remember_staples`, `KnownStaple`, and `/api/staples` keep working on names: `remember_staples` receives ingredient objects and stores `normalize_ingredient(ing["name"])`. The form's pre-check logic compares normalized names only.

- *Why:* staple memory answers "do we usually have this?", which is name-level; quantities would fragment the memory ("1 cup sugar" ≠ "500 g sugar" as staples).

### 9. Seeds and the Keep route

`seeds/seed_database.py` converts its string ingredients to the object shape via the same helper before saving. `POST /api/keep/recipes/<id>/ingredients` keeps its contract (it reads `required_ingredients` and returns added/incremented names); `add_items` gains ingredient objects. The clipboard fallback in `AddIngredientsButton` receives pre-formatted lines from the recipe data.

## Risks / Trade-offs

- [Legacy Keep items ("apple (2)") parse differently than before] → `parse_item` explicitly handles legacy text; pure-count items keep the "(n)" rendering, so round-trips are stable.
- [Unitless + unitful merge edge ("2 + 1 cup sugar") reads oddly] → accepted per spec; the common cases ("1.5 cup" + "1 cup", "1 cup" + "100 g") are the clean ones.
- [Data migration rewrites all recipes] → the recipe table is tiny (household app); migration is additive in shape, verified by re-reading rows; rollback = redeploy old code with the old string shape is NOT possible after migration, but seeds can rebuild — noted in migration plan.
- [Unit synonym drift ("cups" vs "cup", "tbsp" vs "tablespoon") breaks merging into separate groups] → accepted trade-off of free-text units (decision 3); trim/lowercase covers case and padding, and a normalization map can be added later without a data migration.
- [Float sums like 0.1 + 0.2] → quantities are rounded to a sane precision (e.g. 3 decimals) when formatting to avoid "2.5000000000000004".
- [`add-saved-recipes` also edits the button flow] → this change touches only the ingredient text/payload, not the save-first ordering; coordinate merge order if both land together.

## Migration Plan

1. Backend: add the domain helpers (`normalize_unit`, `format_quantity`, `format_ingredient`); Alembic migration converts `staple_ingredients`/`required_ingredients` from strings to objects (idempotent: skips rows already in object shape); update validation, search, keep service, staples, seeds; run `docker compose exec backend flask db upgrade`.
2. Frontend: update types, form inputs, displays, draft conversion, clipboard fallback.
3. The API accepts only the new object shape, so backend and frontend ship together (both are containerized from the same repo via `docker compose`); there is no mixed-version window to support.
4. Rollback: the Alembic migration is reversible — `downgrade` rewrites the object shape back to plain names — so reverting both images restores a consistent pre-change state (quantities are lost on rollback, accepted for a household app).

## Open Questions

None.