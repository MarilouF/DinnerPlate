# Spec Delta

## MODIFIED Requirements

### Requirement: Ingredients carry an optional quantity and unit

Each ingredient of a recipe SHALL be its own record holding a name, an optional quantity, an optional unit, and a staple flag. The quantity SHALL be a positive number; when absent, the ingredient is a bare name and has no unit. A unit SHALL only be present together with a quantity.

#### Scenario: Ingredient with quantity and unit
- **WHEN** an ingredient "sugar" is recorded with quantity 1.5 and unit "cup"
- **THEN** the ingredient stores the name "sugar", quantity 1.5, and unit "cup"

#### Scenario: Ingredient with quantity but no unit
- **WHEN** an ingredient "eggs" is recorded with quantity 2 and no unit
- **THEN** the ingredient stores the name "eggs", quantity 2, and an empty unit

#### Scenario: Ingredient without a quantity
- **WHEN** an ingredient is recorded with only a name
- **THEN** the ingredient stores the name and has no quantity and no unit

#### Scenario: Staple flag is stored per ingredient
- **WHEN** a recipe is saved with "flour" marked as staple and "eggs" not marked
- **THEN** "flour" is stored as a staple ingredient and "eggs" as a required ingredient of that recipe

### Requirement: The recipe form captures name, quantity, and unit

Each ingredient in the recipe form SHALL have exactly two text boxes: an amount box (quantity and unit together, e.g. "1 bag") and a name box, plus the staple checkbox. Both boxes SHALL be trimmed. Invalid input SHALL be reported inline next to the box at fault, both when adding an ingredient and when editing an existing one.

#### Scenario: Adding an ingredient with a unit
- **WHEN** the user types "1.5 cup" in the amount box and "sugar" in the name box, then adds the ingredient
- **THEN** the ingredient appears in the draft as "sugar (1.5 cup)"

#### Scenario: Unit defaults to empty
- **WHEN** the user types "2" in the amount box and "eggs" in the name box, then adds the ingredient
- **THEN** the ingredient has quantity 2 and no unit, and appears as "eggs (2)"

#### Scenario: Adding an ingredient with an amount
- **WHEN** the user types "1 1/2 cup" in the amount box and "sugar" in the name box, then adds the ingredient
- **THEN** the ingredient appears in the draft as "sugar (1.5 cup)"

#### Scenario: Adding an ingredient without an amount
- **WHEN** the user leaves the amount box empty and types "salt" in the name box, then adds the ingredient
- **THEN** the ingredient appears in the draft as "salt"

#### Scenario: Invalid amount is reported
- **WHEN** the user types "a pinch" in the amount box and "salt" in the name box, then adds the ingredient
- **THEN** the ingredient is not added and an error is shown under the amount box

#### Scenario: Empty name is reported
- **WHEN** the user types "2" in the amount box and leaves the name box empty, then adds the ingredient
- **THEN** the ingredient is not added and an error is shown under the name box

#### Scenario: Editing a row keeps focus
- **WHEN** the user types in the name box of an existing ingredient row
- **THEN** the box keeps focus after every keystroke

### Requirement: The recipe API stores structured ingredients

The recipe create/update API SHALL accept `ingredients` as a list of `{name, amount, staple}` objects, where `amount` is the raw amount text. Responses SHALL return `ingredients` as a list of `{name, quantity, unit, staple}` objects. A payload SHALL be rejected (HTTP 400 with field errors) when a name is empty, when an amount is invalid, or when two ingredients share a name.

#### Scenario: Valid structured ingredients are stored
- **WHEN** a recipe is created with ingredient `{name: "sugar", amount: "1 1/2 cup", staple: false}`
- **THEN** the response contains `{name: "sugar", quantity: 1.5, unit: "cup", staple: false}`

#### Scenario: Invalid quantity is rejected
- **WHEN** a recipe is created with an ingredient whose amount is "0", "-1", "1/0", "a pinch", or "2 (cups)"
- **THEN** the request fails with a 400 response identifying the ingredients field and the offending ingredient

#### Scenario: Free-form unit is accepted and normalized
- **WHEN** a recipe is created with an ingredient whose amount is "1 Cup "
- **THEN** the recipe is saved with quantity 1 and the unit stored as "cup"

#### Scenario: Empty name is rejected
- **WHEN** a recipe is created with an ingredient whose name is empty or only spaces
- **THEN** the request fails with a 400 response identifying the ingredients field

### Requirement: Quantities are displayed with ingredients

Wherever an ingredient is shown on one line (recipe details, recipe form, clipboard fallback), it SHALL be displayed as `{name} ({quantity} {unit})`. Without a unit it SHALL be `{name} ({quantity})`; without a quantity, the name alone. Quantities SHALL be shown as decimals with at most 3 decimal places and no trailing zeros.

#### Scenario: Ingredient with unit is displayed
- **WHEN** a recipe lists the ingredient sugar, 1.5, cup
- **THEN** it is displayed as "sugar (1.5 cup)"

#### Scenario: Ingredient with quantity but no unit is displayed
- **WHEN** a recipe lists the ingredient eggs, 2, no unit
- **THEN** it is displayed as "eggs (2)"

#### Scenario: Ingredient without quantity is displayed
- **WHEN** a recipe lists an ingredient with only the name "crème fraîche"
- **THEN** it is displayed as "crème fraîche"

### Requirement: Existing recipes keep working

Existing recipes SHALL keep all of their ingredients through the migration to stored ingredient records: each ingredient keeps its name, quantity, unit, and staple status. Ingredients stored as plain text SHALL become ingredients with that text as the name and no quantity or unit.

#### Scenario: Structured ingredient is migrated
- **GIVEN** a recipe whose required ingredients hold `{name: "sugar", quantity: 1.5, unit: "cup"}`
- **WHEN** the migration runs
- **THEN** the recipe has a required ingredient "sugar" with quantity 1.5 and unit "cup"

#### Scenario: Legacy recipe displayed after migration
- **GIVEN** a recipe whose staple ingredients hold the plain text "Flour"
- **WHEN** the migration runs and the recipe is requested
- **THEN** the recipe has a staple ingredient named "Flour" with no quantity and no unit

## ADDED Requirements

### Requirement: Amount text is parsed into a quantity and a unit

A non-empty amount SHALL start with a quantity, written as an integer, a decimal (with "." or ","), a fraction ("1/2"), or a mixed number ("1 1/2"). Fractions SHALL be converted to decimals rounded to 3 places. The remaining text, trimmed and lowercased, SHALL be the unit and MAY be empty. The quantity SHALL be greater than 0, and the unit SHALL NOT contain "+", "(" or ")".

#### Scenario: Mixed number with a unit
- **WHEN** the amount is "1 1/2 cup"
- **THEN** the quantity is 1.5 and the unit is "cup"

#### Scenario: Fraction is converted
- **WHEN** the amount is "1/3"
- **THEN** the quantity is 0.333 and the unit is empty

#### Scenario: Comma decimal
- **WHEN** the amount is "1,5 kg"
- **THEN** the quantity is 1.5 and the unit is "kg"

#### Scenario: Unit glued to the number
- **WHEN** the amount is "100g"
- **THEN** the quantity is 100 and the unit is "g"

#### Scenario: Multi-word unit
- **WHEN** the amount is "1 Bag "
- **THEN** the quantity is 1 and the unit is "bag"

#### Scenario: Amount without a leading number is rejected
- **WHEN** the amount is "a pinch"
- **THEN** the amount is invalid because a quantity is required

#### Scenario: Unit with a reserved character is rejected
- **WHEN** the amount is "1 cup + 2 tbsp"
- **THEN** the amount is invalid

### Requirement: Ingredient names are unique within a recipe

A recipe SHALL NOT contain two ingredients whose names are equal when compared ignoring case, accents, surrounding spaces, and repeated inner spaces, whether they are staples or not.

#### Scenario: Duplicate name rejected in the form
- **GIVEN** the draft contains "Sugar"
- **WHEN** the user adds "sugar" with the amount "100 g"
- **THEN** the ingredient is not added and an error is shown under the name box

#### Scenario: Duplicate name rejected by the API
- **WHEN** a recipe is saved with the ingredients "crème fraîche" (staple) and "Creme Fraiche" (required)
- **THEN** the request fails with a 400 response identifying the ingredients field

### Requirement: Ingredients are listed alphabetically

A recipe's ingredients SHALL be returned and displayed sorted by name, ignoring case. On the recipe details page, required ingredients SHALL be listed before staples, each group sorted by name.

#### Scenario: API order
- **WHEN** a recipe with "salt", "Butter", and "eggs" is requested
- **THEN** its ingredients are returned in the order "Butter", "eggs", "salt"
