# Saved Recipes Specification

## Purpose

Lets the household bookmark recipes they want to keep around, view that saved list on a dedicated page, and remove entries from the list without deleting the recipes themselves from the catalog.

## Requirements

### Requirement: Recipes have a saved state

Every recipe SHALL have a saved state that is either saved or unsaved. New recipes SHALL start out unsaved. The saved state SHALL be stored server-side and visible to all users of the instance.

#### Scenario: New recipe starts unsaved
- **WHEN** a recipe is created
- **THEN** the recipe is unsaved and does not appear in the saved list

#### Scenario: Saved state is part of the recipe data
- **WHEN** a client requests a recipe
- **THEN** the recipe data includes whether it is saved

#### Scenario: Saving records when the recipe was saved
- **WHEN** a recipe is marked as saved
- **THEN** the recipe data includes the time it was saved
- **AND** when the recipe is unsaved, that time is cleared

### Requirement: Adding a recipe's ingredients saves the recipe

Clicking the "Add ingredients" action for a recipe SHALL mark that recipe as saved. The saved state update SHALL NOT depend on the outcome of the Google Keep ingredients push: the recipe SHALL be saved even if the push succeeds, fails, or Google Keep is not configured.

#### Scenario: Ingredients added with Keep available
- **WHEN** a user clicks "Add ingredients" and the Google Keep push succeeds
- **THEN** the recipe is marked as saved

#### Scenario: Ingredients added with Keep unavailable
- **WHEN** a user clicks "Add ingredients" and the Google Keep push fails or is not configured
- **THEN** the recipe is still marked as saved

#### Scenario: Saving twice is harmless
- **GIVEN** a recipe is already saved
- **WHEN** a user clicks "Add ingredients" for that recipe again
- **THEN** the recipe remains saved exactly once and no error is reported because of the saved state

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

#### Scenario: Saved list is ordered least recently saved first
- **GIVEN** recipes were saved at different times
- **WHEN** the user opens the Saved Recipes page
- **THEN** the recipes are listed with the least recently saved one first

### Requirement: Removing a recipe from the saved list unsaves it

From the Saved Recipes page, the user SHALL be able to remove a saved recipe individually. Removing SHALL only unsave the recipe; the recipe SHALL remain in the catalog and remain reachable at its existing address.

#### Scenario: Remove one recipe
- **GIVEN** a recipe is saved
- **WHEN** the user removes it from the Saved Recipes page
- **THEN** the recipe no longer appears in the saved list

#### Scenario: Removed recipe stays in the catalog
- **GIVEN** a recipe has been removed from the saved list
- **WHEN** the user opens that recipe's catalog page directly
- **THEN** the recipe is still shown in full and is marked as unsaved

### Requirement: Clearing the saved list unsaves every recipe

From the Saved Recipes page, the user SHALL be able to clear all saved recipes at once. Clearing SHALL only unsave recipes; no recipe SHALL be deleted from the catalog.

#### Scenario: Clear all saved recipes
- **GIVEN** multiple recipes are saved
- **WHEN** the user clears the saved list
- **THEN** no recipe appears in the saved list anymore

#### Scenario: Recipes survive clearing
- **GIVEN** the saved list has been cleared
- **WHEN** the user browses the full catalog
- **THEN** all previously saved recipes are still present and unsaved