# Design

## Context

See proposal.md — Why. Current state that shapes the approach:

- Recipes live in one `recipes` table (Flask + SQLAlchemy + PostgreSQL, Alembic migrations in `backend/migrations/`). Recipe identity is a slug `id`; `Recipe.to_dict()` is the API contract the frontend `Recipe` type mirrors.
- The "Add ingredients" button (`frontend/app/components/AddIngredientsButton.tsx`) runs the server action `addIngredientsToKeep` (`frontend/app/catalog/[id]/actions.ts`), which calls `POST /api/keep/recipes/<id>/ingredients`. That route pushes ingredients to Google Keep and can fail (unconfigured env or Google outage); the frontend falls back to a clipboard copy.
- Blueprints are registered in `backend/dinnerplate/__init__.py`; one module per concern under `routes/` and `services/`.
- The catalog UI is componentized (`RecipeCatalogGrid`, `RecipeCard`, etc.), so a second listing page can reuse it.
- No users or auth: saved state is instance-global.

## Goals / Non-Goals

**Goals:**
- Save/unsave is a property of the recipe row, queryable by the API and independent of Google Keep availability.
- Saved list page reuses existing catalog components; no new UI framework or state library.
- Unsave and clear-all never delete catalog recipes.

**Non-Goals:**
- Dates, meal planning, ordering slots (future change).
- Per-user saved lists (no auth exists).
- Changing the Google Keep push behavior itself.
- A manual save/unsave toggle in the catalog or detail page (per the agreed UX, saving happens via "Add ingredients"; unsaving happens from the Saved page).

## Decisions

### 1. `saved` boolean column on `recipes`, not a join table

Add two columns via an Alembic migration: `saved = db.Column(db.Boolean, nullable=False, server_default="false")` and `saved_at = db.Column(db.DateTime(timezone=True), nullable=True)` — set to the current UTC time when a recipe is saved, cleared when unsaved. Expose both in `to_dict()` (`saved`, `savedAt`).

- *Why `saved_at`:* the agreed ordering (least recently saved first, see decision 2) needs a timestamp; storing it on the row keeps ordering a plain `ORDER BY` with no extra machinery.

- *Why:* single-instance, no auth; the saved list is a filter over recipes, not a relationship with its own attributes. A boolean is the smallest thing that satisfies the spec, keeps `GET /api/recipes` payloads self-describing, and makes "recipe deleted while saved" a non-issue (the row, and its saved state, go together).
- *Alternatives:* a `saved_recipes` join table — only justified for per-user lists or save metadata (dates, notes), which are explicitly out of scope. A frontend-only `localStorage` list — fails "visible to all users" and loses data across devices.

### 2. A dedicated `/api/saved` blueprint for saved-list operations

New `routes/saved.py` + `services/saved.py`, registered alongside the others:

- `GET /api/saved` — saved recipes, same serialization as the catalog list, ordered by `saved_at` ascending (least recently saved first).
- `DELETE /api/saved/<recipe_id>` — unsave one recipe; 404 if the recipe does not exist; no-op success if it exists but is unsaved (idempotent).
- `DELETE /api/saved` — unsave every recipe; always succeeds.

- *Why:* a separate prefix avoids colliding with `/api/recipes/<recipe_id>` (the literal segment `saved` would be ambiguous there) and keeps saved-list concerns in one module, matching the one-concern-per-module layout (`keep`, `staples`, `images`). The existing catalog list endpoint is left untouched — no `?saved=true` filter needed by any requirement, so it can wait until something actually needs it.
- *Alternative:* extending `GET /api/recipes?saved=true` plus `PATCH /api/recipes/<id>` — rejected as it spreads saved semantics across the recipe resource and risks route ambiguity for clear-all.

### 3. Saving is a separate frontend call inside the existing button flow

The "Add ingredients" server action is extended to call `POST`-style save **first**, then the Keep push:

- Add `saveRecipeToSavedList(recipeId)` calling the backend save. The save call is the one that must succeed: if it fails, the action returns an error state and no clipboard fallback pretends success.
- The Keep push then runs exactly as today (best-effort, clipboard fallback on failure). Its outcome never rolls back or blocks the saved state.
- Backend save mutation: reuse the unsave/save resource symmetrically — `PUT /api/saved/<recipe_id>` marks saved (idempotent), mirroring `DELETE` for unsave.

- *Why:* keeping save as its own endpoint makes "saved even when Keep is down" structurally true instead of a special case inside the Keep route, and keeps `services/keep.py` untouched.
- *Alternative:* marking saved inside the Keep route before pushing — rejected because the route fails before reaching push logic when Keep is unconfigured, reintroducing exactly the coupling we removed.

### 4. Saved page as a route reusing catalog components

New `frontend/app/saved/page.tsx` rendering the saved recipes with the existing `RecipeCatalogGrid`/`RecipeCard` components, plus:

- a per-recipe remove control (unsaves; card leaves the grid via `router.refresh()`/revalidation),
- a "Clear all" control with a confirmation step,
- an empty state when nothing is saved,
- a navigation entry to `/saved` wherever the catalog link currently lives (header/nav component).

Server actions for remove/clear-all call the `/api/saved` endpoints and revalidate the route.

- *Why:* the grid already handles loading skeletons, empty states, and card layout; a parallel page keeps filter/search behavior out of scope while staying visually consistent.

## Risks / Trade-offs

- [Saved page duplicates catalog listing logic] → Reuse `RecipeCatalogGrid` and its subcomponents; if it proves catalog-coupled, extract instead of copying.
- [Two-step save flow (save, then Keep) can surface partial failures confusingly] → Order calls save-first and word the toast so a Keep failure reads as "saved, but ingredients copied instead", never as a save failure.
- [`to_dict()` gains a field; older cached clients ignore it] → Additive field, no breaking change; frontend types updated in the same change.
- [Clear-all is destructive within its scope] → Confirmation step in the UI; the API itself is intentionally idempotent and cheap to re-do since recipes remain.

## Migration Plan

1. Deploy backend with the Alembic migration (`saved` column, `server_default false`) — additive, safe to roll back by dropping the column.
2. Deploy frontend with the new page and button wiring.
3. No data backfill needed; everything starts unsaved.

## Open Questions

None. Ordering was resolved: least recently saved first, via the `saved_at` column.