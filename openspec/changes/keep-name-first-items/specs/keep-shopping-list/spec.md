# Spec Delta

## MODIFIED Requirements

### Requirement: Recipe ingredients are pushed as one item per ingredient

Adding a recipe's ingredients SHALL create one list item per required ingredient, using the format `{name} ({quantity} {unit})` (e.g. "sugar (1.5 cup)", "eggs (2)"), or the name alone for an ingredient without a quantity. An added ingredient matches an existing item when their names are equal ignoring case, accents, and repeated spaces.

#### Scenario: New ingredient is added
- **WHEN** a recipe with sugar, 1.5, cup is added to a Keep list that does not contain "sugar"
- **THEN** the list gains the item "sugar (1.5 cup)"

#### Scenario: Ingredient without quantity keeps its name
- **WHEN** a recipe with a bare ingredient "crème fraîche" is added to a Keep list that does not contain it
- **THEN** the list gains the item "crème fraîche"

#### Scenario: Name matching ignores case and accents
- **WHEN** "Creme Fraiche" with quantity 1 and unit "cup" is added to a list containing "crème fraîche (1 cup)"
- **THEN** the single item reads "crème fraîche (2 cup)"

### Requirement: Same name and unit adds quantities

When an item matches an added ingredient by name and already holds that unit (compared ignoring case), the quantities SHALL be added and the item SHALL show the summed quantity.

#### Scenario: 1.5 cups plus 1 cup
- **WHEN** sugar, 1, cup is added to a list containing "sugar (1.5 cup)"
- **THEN** the item reads "sugar (2.5 cup)"

#### Scenario: Unitless quantities add up
- **WHEN** eggs, 2, no unit is added to a list containing "eggs (1)"
- **THEN** the item reads "eggs (3)"

#### Scenario: Multi-word units add up
- **WHEN** tomatoes, 1, "15 oz can" is added to a list containing "tomatoes (1 15 oz can)"
- **THEN** the item reads "tomatoes (2 15 oz can)"

### Requirement: Different units combine into one item

When an item matches an added ingredient by name but the units differ (including one with and one without a unit), the item SHALL remain a single entry showing each quantity-and-unit group inside the parentheses, joined with " + ", with the name once.

#### Scenario: Cup plus grams
- **WHEN** sugar, 100, g is added to a list containing "sugar (1 cup)"
- **THEN** the single item reads "sugar (1 cup + 100 g)"

#### Scenario: A third unit joins the combined item
- **WHEN** sugar, 2, tbsp is added to a list whose sugar item reads "sugar (1 cup + 100 g)"
- **THEN** the single item reads "sugar (1 cup + 100 g + 2 tbsp)"

#### Scenario: Unitless quantity plus a unit
- **WHEN** sugar, 1, cup is added to a list containing "sugar (2)"
- **THEN** the single item reads "sugar (2 + 1 cup)"

### Requirement: Ingredients without quantities keep count behavior

An ingredient or list item without a quantity SHALL count as a quantity of 1 with no unit when merged, so repeated bare ingredients are counted and a bare item keeps its count when an amount is added.

#### Scenario: Repeated bare ingredient increments the count
- **WHEN** "sugar" (no quantity) is added to a list containing the unchecked item "sugar"
- **THEN** the item reads "sugar (2)"

#### Scenario: Bare item plus an amount keeps its count
- **WHEN** sugar, 1, cup is added to a list containing the unchecked item "sugar"
- **THEN** the item reads "sugar (1 + 1 cup)"

#### Scenario: Amount item plus a bare ingredient
- **WHEN** "sugar" (no quantity) is added to a list containing "sugar (1 cup)"
- **THEN** the item reads "sugar (1 cup + 1)"

### Requirement: Checked items are re-opened on add

When an added ingredient matches only checked (bought) items, the first of them SHALL be unchecked and its text replaced by the newly added ingredient. When unchecked and checked items both match, the first unchecked one SHALL be merged into.

#### Scenario: Checked item is reset
- **WHEN** sugar, 1, cup is added to a list containing only a checked "sugar (3 cup)" item
- **THEN** the item becomes unchecked and reads "sugar (1 cup)"

#### Scenario: Unchecked item is preferred
- **WHEN** sugar, 1, cup is added to a list containing a checked "sugar" and an unchecked "sugar (1 cup)"
- **THEN** the unchecked item reads "sugar (2 cup)" and the checked item is unchanged

### Requirement: Clipboard fallback includes quantities

When the Google Keep push fails or is not configured, the fallback clipboard text SHALL list the recipe's required ingredients in the same `{name} ({quantity} {unit})` format, one per line.

#### Scenario: Fallback text carries quantities
- **WHEN** the Keep push fails for a recipe containing sugar, 1.5, cup and eggs, 2, no unit
- **THEN** the copied text contains the lines "sugar (1.5 cup)" and "eggs (2)"

## ADDED Requirements

### Requirement: Different names never merge

Ingredients whose normalized names differ SHALL be separate items, even when one name contains the other or differs only by a plural ending.

#### Scenario: Longer name is a different ingredient
- **WHEN** onions, 1, no unit is added to a list containing "green onions (2)"
- **THEN** "green onions (2)" is unchanged and the list gains "onions (1)"

#### Scenario: Plural is a different ingredient
- **WHEN** eggs, 2, no unit is added to a list containing "egg (1)"
- **THEN** "egg (1)" is unchanged and the list gains "eggs (2)"

### Requirement: Item text is read name-first

An item's name SHALL be the text before a final parenthesized group when every " + "-separated part of that group is a valid amount; otherwise the item's whole text SHALL be its name and it has no amount. Items in another layout, such as the earlier quantity-first text, are therefore treated as names and left unchanged.

#### Scenario: Parentheses that are not an amount belong to the name
- **WHEN** "tomatoes (canned)" is added (no quantity) to a list containing "tomatoes (canned)"
- **THEN** the item reads "tomatoes (canned) (2)"

#### Scenario: Old quantity-first item is not merged
- **WHEN** sugar, 1, cup is added to a list containing "1.5 cup sugar"
- **THEN** "1.5 cup sugar" is unchanged and the list gains "sugar (1 cup)"

#### Scenario: Hand-written fraction is understood
- **WHEN** sugar, 1, cup is added to a list containing "sugar (1/2 cup)"
- **THEN** the item reads "sugar (1.5 cup)"
