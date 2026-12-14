# Proposal

## Why

The saved-recipes feature works, but the review of `main` found several gaps:
- If marking the recipe saved fails, `addIngredientsToKeep` returns early. Keep is never called and nothing is copied to the clipboard, so a single failed request blocks the shopping list.
- `DELETE /api/saved/<id>` returns 404 for a recipe that was deleted on another device. The user then sees "Couldn't remove the recipe" even though the outcome is what they wanted.
- "Clear all" is shown on an empty saved list (also listed in the README todo).
- Nothing checks that the saved state survives recipe edits, deletes and re-seeding.
- The `/saved` page and the `/api/saved` endpoints aren't documented.

## What Changes

- "Add ingredients" runs the save and the Keep push independently:
  - the Keep outcome (success, warning plus clipboard fallback) is reported exactly as today;
  - a failed save adds its own error notice ("Couldn't save the recipe") and no longer cancels the Keep push or the clipboard copy;
  - the saved page is refreshed after a successful save.
- Unsaving a recipe id that doesn't exist is a no-op success (200), handled in the backend.
- The "Clear all" control is only shown when at least one recipe is saved.
- Manual consistency checks for edit, delete and re-seed. Automated database-backed tests are out of scope and left to a future change.
- Docs: the `/saved` route in `frontend/README.md`, and the `/api/saved` endpoints in `backend/README.md`.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `saved-recipes`:
  - a save failure must not block the Keep push or the clipboard fallback, and is reported separately;
  - unsaving an unknown recipe succeeds;
  - the empty saved list shows no clear-all control;
  - the saved state survives recipe edits and re-seeding.

## Impact

- Backend: `services/saved.py`, `routes/saved.py`, `backend/README.md`.
- Frontend: `catalog/[id]/actions.ts`, `components/AddIngredientsButton.tsx`, `types/recipe.ts` (`AddToKeepState`), `saved/page.tsx`, `frontend/README.md`.
- No DB change. This change doesn't depend on the other open changes, but it should be applied after `ingredient-line-items` when both are pending, because both edit `AddIngredientsButton`.
