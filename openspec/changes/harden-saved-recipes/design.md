# Design

## Context

- `frontend/app/catalog/[id]/actions.ts` → `addIngredientsToKeep` first awaits `saveRecipeToSavedList`. If that fails, it returns `{status: "error", saveFailed: true}`, and Keep is never called.
- `AddIngredientsButton` starts a deferred clipboard copy on submit, cancels it on Keep success, and cancels it on `saveFailed`. Otherwise it copies and shows a warning or error toast.
- `services/saved.py` → `unsave_recipe` raises a 404 through `_get_recipe`. The saved-list fetch happens inside `SavedRecipes` (under `Suspense`), while `ClearAllButton` is rendered in the page header.
- There are no backend tests that need a database. This change doesn't add any; database-backed tests are left to a future change.

## Goals / Non-Goals

**Goals:**
- Saving and the Keep push are independent.
- Unsave is idempotent for unknown ids.
- Clear all is hidden on an empty list.

**Non-Goals:**
- Automated database-backed tests (a future change). The service rules are checked manually here.
- A "saved" indicator in the catalog or on the details page.
- Changing toast wording for the Keep outcomes.

## Decisions

1. **`Promise.allSettled([save, keepPush])` in the server action.**
   - The Keep result maps to `status`/`message` as today.
   - A rejected save sets `saveError: "Couldn't save the recipe"` on `AddToKeepState`, and `saveFailed` is removed.
   - When the save succeeds, the action calls `revalidatePath("/saved")`.
   - `AddIngredientsButton` handles the Keep outcome exactly as today (success / copy and warning / error). If `saveError` is set, it then adds one extra error toast.
   - When Keep fails or isn't configured, the existing message "Recipe saved, but couldn't reach Google Keep" is wrong if the save also failed. In that case the action uses "Couldn't reach Google Keep".
   - *Alternative:* run the save first and the Keep push afterwards, without returning early. Rejected: running both in parallel is faster and the two are independent.

2. **Backend no-op for an unknown id.** `unsave_recipe` returns `None` when the recipe doesn't exist. The route then returns `200 {"id": <id>, "saved": false}`; otherwise it returns the recipe as today.
   - *Alternative:* treat 404 as success in the frontend. Rejected, because any client should get the idempotent behaviour.

3. **Clear all moves inside `SavedRecipes`.**
   - The header keeps the back link and title.
   - `SavedRecipes` renders a toolbar row with the count and `ClearAllButton`, and only when `recipes.length > 0`.
   - The fetch stays where it is, so the page needs no extra request.

## Risks / Trade-offs

- **Two toasts at once (a Keep warning and a save error)** → Rare, and both carry real information.
- **No automated coverage of the saved-state rules** → They are verified manually with curl (tasks 1.2 and 1.3) until database-backed tests are added in a future change.
