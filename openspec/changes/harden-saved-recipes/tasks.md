# Tasks

## 1. Backend

- [ ] 1.1 In `services/saved.py`, make `unsave_recipe` return `None` for an unknown id, without raising. In `routes/saved.py`, return `200 {"id": id, "saved": false}` in that case, and update the route docstring. Verify:
  - `curl -i -X DELETE localhost:5000/api/saved/does-not-exist` returns 200;
  - the same call on a saved recipe still returns the recipe with `saved: false`.
- [ ] 1.2 Check by hand that edits and deletes keep the saved list consistent (no automated tests; database-backed tests come in a future change):
  1. Save a recipe (`curl -X PUT localhost:5000/api/saved/<id>`) and note its `savedAt`.
  2. Send the recipe's current fields back with `PUT /api/recipes/<id>`, adding `"saved": false` to the payload. `GET /api/saved` still lists it with the same `savedAt`.
  3. Delete it (`curl -X DELETE localhost:5000/api/recipes/<id>`). `GET /api/saved` no longer lists it.

  If step 2 fails, make `update_recipe` ignore `saved`/`saved_at` from the payload, then re-check.
- [ ] 1.3 Check that re-seeding keeps the saved state:
  1. Save a sample recipe (`curl -X PUT localhost:5000/api/saved/<seed-id>`).
  2. Run `docker compose exec backend python seeds/seed_database.py`.
  3. Check that `GET /api/saved` still lists it with the same `savedAt`.

  If it doesn't, fix `seeds/seed_database.py` so it never overwrites `saved`/`saved_at`, then re-check.
- [ ] 1.4 Document the `/api/saved` endpoints in `backend/README.md`: `GET`, `PUT /<id>`, `DELETE /<id>` (idempotent, including unknown ids) and `DELETE` (clear all). Add an "API" section if none exists. Verify the curl examples as written.

## 2. Frontend

- [ ] 2.1 In `frontend/app/catalog/[id]/actions.ts`, run the save and the Keep push with `Promise.allSettled`:
  - the Keep result decides `status`/`message`, using "Couldn't reach Google Keep" instead of "Recipe saved, but …" when the save also failed;
  - a rejected save sets `saveError`;
  - call `revalidatePath("/saved")` after a successful save.

  In `types/recipe.ts`, replace `saveFailed` with `saveError?: string`. Verification: covered by 2.2.
- [ ] 2.2 In `components/AddIngredientsButton.tsx`, remove the `saveFailed` early return. Handle the Keep outcome as today, then add an error toast with `saveError` when it is present.

  Verify in the browser:
  - With Keep unconfigured, the clipboard warning appears and `curl localhost:5000/api/saved` contains the recipe.
  - With `save_recipe` temporarily raising, the Keep or clipboard flow still runs **and** a "Couldn't save the recipe" toast appears. Revert the temporary change afterwards.
- [ ] 2.3 In `frontend/app/saved/page.tsx`, move `ClearAllButton` out of the header into `SavedRecipes`, next to the count, rendered only when `recipes.length > 0`. Verify:
  - an empty saved list shows the empty state and no "Clear all" button;
  - with one saved recipe, the button appears and clearing the list works.
- [ ] 2.4 Check the deleted-elsewhere flow:
  1. Save a recipe and open `/saved`.
  2. Delete the recipe through `curl -X DELETE localhost:5000/api/recipes/<id>`.
  3. Click remove on the stale card.

  No error toast appears and the card disappears.
- [ ] 2.5 Document the `/saved` route (what it lists, how recipes get there, remove and clear-all) in the Architecture section of `frontend/README.md`, and remove the "Clear all on empty list" item from any README todo. Verify that `docker compose build frontend` succeeds.

## 3. Integration check

- [ ] 3.1 On a fresh stack with seeds:
  1. Click "Add ingredients" twice on a recipe.
  2. Open `/saved`: it shows the recipe once.
  3. Remove it: it disappears from `/saved` and is still in the catalog.
  4. The empty `/saved` page shows no "Clear all" button.
