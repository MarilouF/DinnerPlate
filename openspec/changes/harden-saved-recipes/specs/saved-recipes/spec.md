# Spec Delta

## MODIFIED Requirements

### Requirement: Adding a recipe's ingredients saves the recipe

Clicking the "Add ingredients" action for a recipe SHALL mark that recipe as saved. The saved state update and the Google Keep ingredients push SHALL be independent: the recipe SHALL be saved whether the push succeeds, fails, or Google Keep is not configured, and a failure to save SHALL NOT prevent the push or its clipboard fallback. A save failure SHALL be reported to the user separately from the Keep outcome.

#### Scenario: Ingredients added with Keep available
- **WHEN** a user clicks "Add ingredients" and the Google Keep push succeeds
- **THEN** the recipe is marked as saved

#### Scenario: Ingredients added with Keep unavailable
- **WHEN** a user clicks "Add ingredients" and the Google Keep push fails or is not configured
- **THEN** the recipe is still marked as saved

#### Scenario: Saving twice is harmless
- **GIVEN** a recipe is already saved
- **WHEN** a user clicks "Add ingredients" for that recipe again
- **THEN** the recipe remains saved exactly once, keeps its original saved time, and no error is reported because of the saved state

#### Scenario: Save fails but the shopping list still works
- **WHEN** a user clicks "Add ingredients" and marking the recipe as saved fails
- **THEN** the Google Keep push still runs, or the ingredients are still copied to the clipboard when Keep is unavailable
- **AND** the user is told that the recipe couldn't be saved, in addition to the Keep outcome

### Requirement: Saved Recipes page lists saved recipes

The application SHALL provide a Saved Recipes page that lists all saved recipes. Unsaved recipes SHALL NOT appear on this page.

#### Scenario: Viewing the saved list
- **GIVEN** one or more recipes are saved
- **WHEN** the user opens the Saved Recipes page
- **THEN** the page shows exactly the saved recipes

#### Scenario: No saved recipes
- **GIVEN** no recipes are saved
- **WHEN** the user opens the Saved Recipes page
- **THEN** the page shows an empty state indicating there are no saved recipes
- **AND** no control to clear the saved list is shown

#### Scenario: Saved list is ordered least recently saved first
- **GIVEN** recipes were saved at different times
- **WHEN** the user opens the Saved Recipes page
- **THEN** the recipes are listed with the least recently saved one first

### Requirement: Removing a recipe from the saved list unsaves it

From the Saved Recipes page, the user SHALL be able to remove a saved recipe individually. Removing SHALL only unsave the recipe; the recipe SHALL remain in the catalog and remain reachable at its existing address. Removing a recipe that no longer exists SHALL succeed without error.

#### Scenario: Remove one recipe
- **GIVEN** a recipe is saved
- **WHEN** the user removes it from the Saved Recipes page
- **THEN** the recipe no longer appears in the saved list

#### Scenario: Removed recipe stays in the catalog
- **GIVEN** a recipe has been removed from the saved list
- **WHEN** the user opens that recipe's catalog page directly
- **THEN** the recipe is still shown in full and is marked as unsaved

#### Scenario: Removing a recipe deleted elsewhere
- **GIVEN** a saved recipe is shown on the Saved Recipes page but was deleted from another device
- **WHEN** the user removes it
- **THEN** the request succeeds, no error is shown, and the recipe disappears from the list

## ADDED Requirements

### Requirement: Saved state survives recipe changes

Editing a recipe or re-loading the sample data SHALL NOT change its saved state or saved time, and the recipe edit API SHALL ignore any saved state sent in its payload. Deleting a recipe SHALL remove it from the saved list.

#### Scenario: Editing a saved recipe
- **GIVEN** a saved recipe
- **WHEN** the recipe is edited, including with a payload that says it is not saved
- **THEN** it is still saved with the same saved time

#### Scenario: Re-seeding keeps saved state
- **GIVEN** a saved sample recipe
- **WHEN** the sample data is loaded again
- **THEN** that recipe is still saved with the same saved time

#### Scenario: Deleting a saved recipe
- **GIVEN** a saved recipe
- **WHEN** the recipe is deleted
- **THEN** it no longer appears in the saved list
