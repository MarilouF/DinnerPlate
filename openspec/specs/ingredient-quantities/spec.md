# Ingredient Quantities Specification

## Purpose

Ingredients are structured data — a name plus an optional quantity and an optional unit — covering how quantities are entered in the recipe form, validated, stored, and displayed across the app.

## Requirements

### Requirement: Ingredients carry an optional quantity and unit

Each ingredient of a recipe (required or staple) SHALL consist of a name, an optional quantity, and an optional unit. The quantity SHALL be a positive number; when absent, the ingredient is a bare name (e.g. "crème fraîche"). When a quantity is given without a unit, the unit SHALL be empty (e.g. "2 eggs"); when a unit is given, the quantity SHALL also be given.

#### Scenario: Ingredient with quantity and unit
- **WHEN** an ingredient "sugar" is recorded with quantity 1.5 and unit "cup"
- **THEN** the ingredient stores the name "sugar", quantity 1.5, and unit "cup"

#### Scenario: Ingredient with quantity but no unit
- **WHEN** an ingredient "eggs" is recorded with quantity 2 and no unit
- **THEN** the ingredient stores the name "eggs", quantity 2, and an empty unit

#### Scenario: Ingredient without a quantity
- **WHEN** an ingredient is recorded with only a name
- **THEN** the ingredient stores the name and has no quantity and no unit

### Requirement: The recipe form captures name, quantity, and unit

The ingredient input in the recipe form SHALL let the user enter a name, a quantity, and a unit. The unit SHALL be free text with an empty default, unrestricted to any fixed list. The quantity input SHALL accept decimal values.

#### Scenario: Adding an ingredient with a unit
- **WHEN** the user enters the name "sugar", quantity "1.5", and unit "cup", then adds the ingredient
- **THEN** the ingredient appears in the draft's ingredient list as 1.5 cup sugar

#### Scenario: Unit defaults to empty
- **WHEN** the user opens the ingredient input without touching the unit field
- **THEN** the unit is empty, and adding "eggs" with quantity "2" produces an ingredient with no unit

### Requirement: The recipe API stores structured ingredients

The recipe create/update API SHALL accept `stapleIngredients` and `requiredIngredients` as lists of objects with `name`, optional `quantity`, and optional `unit`, and SHALL return them in the same shape. A payload is invalid (HTTP 400 with field errors) when an ingredient has no name, when the quantity is not a positive number, or when a unit is present without a quantity. Any non-empty unit string SHALL be accepted; the stored unit SHALL be trimmed and lowercased.

#### Scenario: Valid structured ingredients are stored
- **WHEN** a recipe is created with required ingredient `{name: "sugar", quantity: 1.5, unit: "cup"}`
- **THEN** the recipe is saved and the ingredient round-trips unchanged in the API response

#### Scenario: Invalid quantity is rejected
- **WHEN** a recipe is created with an ingredient whose quantity is 0, negative, or not a number
- **THEN** the request fails with a 400 response identifying the ingredients field as invalid

#### Scenario: Free-form unit is accepted and normalized
- **WHEN** a recipe is created with an ingredient whose unit is " Cup "
- **THEN** the recipe is saved with the unit stored as "cup"

### Requirement: Quantities are displayed with ingredients

Wherever a recipe's ingredients are listed (recipe details, recipe form), an ingredient with a quantity SHALL be displayed as quantity, then unit (when present), then name; an ingredient without a quantity SHALL be displayed as its name alone.

#### Scenario: Ingredient with unit is displayed
- **WHEN** a recipe lists the ingredient sugar, 1.5, cup
- **THEN** it is displayed as "1.5 cup sugar"

#### Scenario: Ingredient without quantity is displayed
- **WHEN** a recipe lists an ingredient with only the name "crème fraîche"
- **THEN** it is displayed as "crème fraîche"

### Requirement: Existing recipes keep working

Recipes stored before this change SHALL remain readable and editable after migration: their ingredient strings SHALL become ingredients with the same name and no quantity.

#### Scenario: Legacy recipe displayed after migration
- **WHEN** a recipe created before this change (ingredients stored as plain strings) is requested after the migration
- **THEN** each ingredient appears with its original name and no quantity

### Requirement: Staple behavior is unchanged by quantities

The staple checkbox in the recipe form SHALL apply per ingredient regardless of quantity or unit. Staple memory (pre-checked staples) SHALL remain keyed by the ingredient name only, ignoring quantity and unit.

#### Scenario: Known staple pre-checks a quantity ingredient
- **WHEN** "sugar" was saved as a staple in any recipe before and the user adds "1.5 cup sugar" in the form
- **THEN** the new ingredient starts checked as a staple

### Requirement: Search matches ingredient names

Recipe search SHALL match the query against ingredient names, independent of quantity and unit values.

#### Scenario: Search by ingredient name
- **WHEN** a recipe contains the ingredient "sugar" with quantity 1.5 and unit "cup"
- **THEN** searching for "sugar" returns that recipe