# Proposal

## Why

Ingredients are stored as two JSON arrays on `recipes` (`staple_ingredients`, `required_ingredients`). Each entry is a `{name, quantity, unit}` object, and the form uses three separate inputs. This causes several problems:
- The quantity-first display (`2 green onions`) is ambiguous: free-text units can't be told apart from words in the name. That ambiguity is the root of the Keep merge bugs.
- The form fails silently. Invalid input is dropped with no message, and editing a row's name loses focus after every keystroke.
- There is no duplicate rule.
- `Number()` accepts `0x10` and `1e3`, but fractions such as `1/2` are rejected.

Making each ingredient its own record, with one amount box and an unambiguous name-first display, fixes these problems at the source.

## What Changes

- **BREAKING (DB):** a new `recipe_ingredients` table. Each row is one ingredient line of a recipe: `name`, `quantity` (optional, positive), `unit` (optional), `staple` (flag).
  - A data migration copies every existing ingredient into it:
    - object entries keep their name, quantity and unit;
    - leftover plain strings become name-only rows;
    - the staple flag comes from the array the entry was in.
  - The JSON columns are then dropped.
- **BREAKING (API):** recipes expose one `ingredients` list of `{name, quantity, unit, staple}`, sorted by name (alphabetically, ignoring case). It replaces `stapleIngredients`/`requiredIngredients`.
  - Create and update take `ingredients: [{name, amount, staple}]`.
  - `amount` is the raw amount text (`"1 1/2 cup"`), parsed by the backend.
- **Amount parsing** (backend is the authority, mirrored in the frontend for instant feedback):
  - The text is trimmed. An empty amount means no quantity and no unit.
  - A non-empty amount must start with a quantity: an integer, a decimal (`.` or `,`), a fraction (`1/2`) or a mixed number (`1 1/2`). Fractions are converted to decimals rounded to 3 places.
  - The rest of the text, trimmed, is the unit. It is optional and can be glued to the number (`100g`).
  - Rejected: no leading number (`a pinch`), a quantity ≤ 0, a zero denominator, and units containing `+`, `(` or `)`.
- **Names:** trimmed, required, and unique within a recipe. Uniqueness ignores case, accents and repeated spaces.
- **Form:** each ingredient has exactly two boxes, amount then name, plus the staple checkbox. Errors show inline under the box at fault, for new and existing rows. Rows have stable keys, which fixes the focus loss.
- **Display everywhere** (details page, form summary, clipboard): `{name} ({quantity} {unit})`, for example `sugar (1.5 cup)` or `eggs (2)`. A bare name shows as `sugar`.
- Search and staple memory now work from the new table. Their behaviour is unchanged.

The Keep list text format and merge rules are out of scope here and handled by `keep-name-first-items`. Until that change lands, the Keep push receives the same `{name, quantity, unit}` data as today.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `ingredient-quantities`: ingredients become stored line items with a staple flag. The form uses one amount box parsed into a quantity and a unit (fractions allowed), names must be unique within a recipe, the display format is name-first, the API shape is new, and the migration keeps existing data.

## Impact

- **Backend:**
  - Changed: `models/recipe.py`, `domain/ingredients.py`, `validation/recipe_payload.py`, `services/recipes.py`, `services/recipe_search.py`, `services/staples.py`, `seeds/seed_database.py`.
  - New: `models/recipe_ingredient.py`, an Alembic revision, and tests (`backend/tests/`).
- **Frontend:**
  - `types/recipe.ts`, `lib/ingredients.ts`, `lib/recipeDraft.ts`, `lib/pickWeights.ts`;
  - `RecipeForm/useRecipeDraft.ts`, `RecipeForm/steps/IngredientsStep.tsx`, `RecipeForm/IngredientRow.tsx`;
  - `RecipeDetails/*`, `RecipeCard.tsx`, `AddIngredientsButton.tsx`.
- **Deploy:** requires `run-migrations-on-startup` first, so the migration runs on container start. The backend and frontend must be deployed together, because the API change breaks the old frontend.
