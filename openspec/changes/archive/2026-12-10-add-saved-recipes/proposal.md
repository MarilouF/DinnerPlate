# Proposal

## Why

There is no way to keep a shortlist of recipes "we want around". Today the only way to find a recipe again is to search the full catalog or remember its name. A saved list would let the household collect recipes they like or plan to cook, without polluting the main catalog.

## What Changes

- Recipes gain a **saved** state (bookmarks only — no dates or meal planning in this change).
- Clicking the existing **"Add ingredients"** button on a recipe's detail page marks that recipe as saved. Saving is local and reliable; the Google Keep ingredients push stays best-effort and its success or failure does not affect the saved state.
- A new **Saved Recipes** page lists all saved recipes.
- From the Saved Recipes page:
  - each saved recipe can be **removed individually**, which unsaves it (the recipe itself stays in the catalog);
  - a **clear all** action unsaves every saved recipe (no recipes are deleted).
- New API endpoints to read the saved list, unsave a recipe, and clear all saved recipes.

## Capabilities

### New Capabilities

- `saved-recipes`: Bookmarking recipes as saved, viewing the saved list, and removing entries from the saved list without deleting recipes from the catalog.

### Modified Capabilities

None. (No specs exist yet; the saved state is a new behavior added to recipes, owned entirely by the `saved-recipes` capability.)

## Impact

- **Backend**: new `saved` column on the `recipes` table (Alembic migration), new endpoints (list saved, unsave, clear all), and marking saved from the recipe creation/update or keep-integration flow; recipe payload gains a `saved` field.
- **Frontend**: new Saved Recipes page (reusing the existing catalog grid components), an app navigation entry, the "Add ingredients" button flow updated to save the recipe, and remove/clear-all controls on the saved page.
- **Data**: no destructive changes; existing recipes simply start out unsaved.
- **Dependencies**: none new. Google Keep integration is untouched except for call ordering in the add-ingredients flow.