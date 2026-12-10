# Keep Shopping List Specification

## Purpose

Adding a recipe's ingredients to the configured Google Keep shopping list, with quantity-aware merging: same name and unit adds up, different units combine into one item, and legacy no-quantity ingredients keep their count behavior.

## Requirements

### Requirement: Recipe ingredients are pushed as one item per ingredient

Adding a recipe's ingredients SHALL create one list item per ingredient, displayed with its quantity and unit when present (e.g. "1.5 cup sugar", "2 eggs"). Ingredients are matched against existing list items by ingredient name, case-insensitively, ignoring any count or quantity already shown on the item.

#### Scenario: New ingredient is added
- **WHEN** a recipe with "1.5 cup sugar" is added to a Keep list that does not contain "sugar"
- **THEN** the list gains the item "1.5 cup sugar"

#### Scenario: Ingredient without quantity keeps its name
- **WHEN** a recipe with a bare ingredient "crème fraîche" is added to a Keep list that does not contain it
- **THEN** the list gains the item "crème fraîche"

### Requirement: Same name and unit adds quantities

When a list item matches an added ingredient by name and the item already holds that unit, the quantities SHALL be added and the item SHALL show the summed quantity.

#### Scenario: 1.5 cups plus 1 cup
- **WHEN** "1 cup sugar" is added to a list containing "1.5 cup sugar"
- **THEN** the item reads "2.5 cup sugar"

#### Scenario: Unitless quantities add up
- **WHEN** "2 eggs" is added to a list containing "1 egg" (both without a unit)
- **THEN** the item reads "3 eggs"

### Requirement: Different units combine into one item

When a list item matches an added ingredient by name but the units differ (including one with and one without a unit), the item SHALL remain a single entry showing each quantity-and-unit group, joined with "+", with the name once.

#### Scenario: Cup plus grams
- **WHEN** "100 g sugar" is added to a list containing "1 cup sugar"
- **THEN** the single item reads "1 cup + 100 g sugar"

#### Scenario: A third unit joins the combined item
- **WHEN** "2 tbsp sugar" is added to a list whose sugar item reads "1 cup + 100 g sugar"
- **THEN** the single item shows all three groups (1 cup, 100 g, 2 tbsp) with the name "sugar" once

#### Scenario: Unitless quantity plus a unit
- **WHEN** "1 cup sugar" is added to a list containing the unitless ingredient "2 sugar"
- **THEN** the single item shows both groups ("2" and "1 cup") with the name "sugar" once

### Requirement: Ingredients without quantities keep count behavior

Ingredients without a quantity SHALL keep the existing count semantics: adding a bare ingredient that already exists as an unchecked item increments its count (e.g. "sugar" → "sugar (2)").

#### Scenario: Repeated bare ingredient increments the count
- **WHEN** "sugar" is added to a list containing the unchecked item "sugar"
- **THEN** the item reads "sugar (2)"

### Requirement: Checked items are re-opened on add

When an added ingredient matches an existing item that is checked (bought), the item SHALL be unchecked and its text replaced by the newly added ingredient, as today.

#### Scenario: Checked item is reset
- **WHEN** "1 cup sugar" is added to a list containing a checked "sugar" item
- **THEN** the item becomes unchecked and reads "1 cup sugar"

### Requirement: Clipboard fallback includes quantities

When the Google Keep push fails or is not configured, the fallback clipboard text SHALL list the recipe's ingredients including their quantities and units, one per line.

#### Scenario: Fallback text carries quantities
- **WHEN** the Keep push fails for a recipe containing "1.5 cup sugar" and "2 eggs"
- **THEN** the copied text contains the lines "1.5 cup sugar" and "2 eggs"