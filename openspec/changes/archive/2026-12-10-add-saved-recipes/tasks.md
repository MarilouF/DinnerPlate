# Tasks

No test framework exists in this repo yet; each task verifies via curl/API calls against the Dockerized stack (`docker compose up -d`) or observable UI behavior. The Saved page orders least recently saved first (design decision 1).

## 1. Backend: data model and serialization

- [x] 1.1 Add `saved` (`db.Boolean`, not null, server default false) and `saved_at` (`db.DateTime(timezone=True)`, nullable) columns to the `Recipe` model and generate an Alembic migration; verify by running `docker compose exec backend alembic upgrade head` and confirming both columns exist in Postgres
- [x] 1.2 Include `saved` and `savedAt` in `Recipe.to_dict()` and the frontend `Recipe` type (`frontend/app/types/recipe.ts`); verify `GET /api/recipes` responses include `"saved": false` and `"savedAt": null` for existing recipes

## 2. Backend: saved-list API

- [x] 2.1 Create `services/saved.py` with list-saved (ordered by `saved_at` ascending), save (sets `saved_at` to now UTC), unsave (clears `saved_at`), and clear-all operations; verify logic by unit-level inspection and the endpoint checks below
- [x] 2.2 Create `routes/saved.py` blueprint (`GET /api/saved`, `PUT /api/saved/<recipe_id>`, `DELETE /api/saved/<recipe_id>`, `DELETE /api/saved`) and register it in `dinnerplate/__init__.py`; verify with curl: save a recipe shows it in `GET /api/saved`, unsave removes it, `DELETE /api/saved/<unknown-id>` returns 404, repeat unsave is a no-op success, clear-all empties the list while `GET /api/recipes` still returns all recipes
- [x] 2.3 Verify ordering and idempotency via curl: saving recipes A, then B, then C returns `GET /api/saved` in order C, B, A (least recently saved first); re-saving an already-saved recipe does not create a duplicate; unsaving clears `savedAt` in `GET /api/recipes`

## 3. Frontend: save on "Add ingredients"

- [x] 3.1 Add a `saveRecipeToSavedList` server action calling `PUT /api/saved/<id>` and wire it into the AddIngredientsButton flow so save runs first and its failure surfaces as an error state (no clipboard fallback masking it); verify in the UI that clicking "Add ingredients" with Google Keep env vars unset still saves the recipe (check `GET /api/saved` and the toast)
- [x] 3.2 Verify the Keep-failure path: with a bad Keep configuration, the recipe still ends up saved and the toast/clipboard fallback behaves as before (message reflects "saved, ingredients copied instead")

## 4. Frontend: Saved Recipes page

- [x] 4.1 Create `frontend/app/saved/page.tsx` reusing `RecipeCatalogGrid` with an empty state when nothing is saved; verify the page lists exactly the saved recipes, least recently saved first, and shows the empty state otherwise
- [x] 4.2 Add per-recipe remove (unsave) control on the saved page via a server action hitting `DELETE /api/saved/<id>` with revalidation; verify removing a card leaves it out of the saved page but still reachable at `/catalog/<id>` as unsaved
- [x] 4.3 Add a "Clear all" control with a confirmation step hitting `DELETE /api/saved`; verify the saved page empties and all recipes remain in the catalog
- [x] 4.4 Add a navigation entry to `/saved` in the existing header/nav; verify the link appears and routes correctly

## 5. Integration check

- [x] 5.1 End-to-end pass in the running stack: save two recipes via "Add ingredients", confirm the newly saved one appears on top of `/saved`, remove one, clear all, and confirm the catalog is intact throughout; run through the spec scenarios in `specs/saved-recipes/spec.md` as a checklist

## Workflow follow-up

- After verification, run `openspec validate add-saved-recipes` and archive the change with the archive workflow.