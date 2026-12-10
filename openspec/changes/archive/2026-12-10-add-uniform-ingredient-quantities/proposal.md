# Proposal

## Why

Ingredients are today plain strings ("sugar"), so a recipe can't say *how much* of an ingredient it needs, and the "Add ingredients" push to Google Keep merges duplicates only by name with a bare count ("sugar (2)"). The README todo "Add uniform quantities to ingredients" asks for structured quantities so amounts are recorded, displayed, and merged meaningfully when ingredients are added to the shopping list.

## What Changes

- Ingredients gain a **quantity**: a number plus an optional **unit**. The unit is free text, empty by default, so "2 eggs" is stored as quantity 2 with no unit and "1.5 cup sugar" as 1.5 + cup.
- The recipe form's ingredient input becomes **name + quantity + unit** instead of a bare name; existing UI (ingredient lists on detail pages, staple checkboxes) shows the quantity where present.
- The recipe API and data model change: `stapleIngredients`/`requiredIngredients` become lists of structured ingredients instead of plain strings. Existing recipes are migrated (their ingredients keep their name, no quantity).
- The **Google Keep merge** ("Add ingredients") becomes quantity-aware:
  - same name **and** same unit → quantities add up ("1.5 cup sugar" + "1 cup sugar" → "2.5 cup sugar");
  - same name, **different** units (or one with and one without a unit) → one combined item showing both ("1 cup + 100 g sugar");
  - items without quantities (legacy) keep today's count behavior among themselves.
- Units are free text, stored normalized for merging: the backend trims and lowercases any unit, so "Cup" and "cup" merge; no unit value is ever rejected.

## Capabilities

### New Capabilities

- `ingredient-quantities`: Ingredients as structured data (name, quantity, optional unit), how quantities are entered in the recipe form, validated, stored, and displayed.
- `keep-shopping-list`: Pushing a recipe's ingredients to the Google Keep list and the quantity-aware merging rules for items that already exist in the list.

### Modified Capabilities

None. No main specs exist yet; both behaviors are specified as new capabilities (the Keep merge behavior exists in code today but was never spec'd).

## Impact

- **Backend**: `Recipe.staple_ingredients`/`required_ingredients` JSON shape changes (data migration in Alembic); payload validation in `validation/recipe_payload.py`; ingredient display strings used by `services/keep.py` and Google Keep merge logic; `services/staples.py` (staple memory stays keyed by name); `services/recipe_search.py` (ingredient search must still match ingredient names); seed data in `backend/seeds/`.
- **Frontend**: `Recipe`/`DraftIngredient` types, ingredient step of the recipe form (new quantity + unit inputs), `IngredientRow`, `RecipeIngredients` display, draft conversion in `lib/recipeDraft.ts`, clipboard fallback text for the Keep flow.
- **Data**: existing recipes' ingredients are converted to `{name, quantity: null, unit: ""}`-style objects; no data loss. The in-flight `add-saved-recipes` change touches the "Add ingredients" button flow (save-first) but not the merge logic; this change must keep that ordering intact.
- **Dependencies**: none new.