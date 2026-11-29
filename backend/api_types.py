"""Type definitions for the backend API - matches frontend TypeScript types."""

from dataclasses import dataclass
from typing import List, Optional

# Match frontend TypeScript constants
EffortOptions = ["Easy", "Involved", "Demanding"]
DurationOptions = ["Quick", "Timely", "Slow Cooker"]
RecipeTypeOptions = ["Main Meal", "Side Dish", "Dessert"]


def get_effort_value(effort_str: str) -> str:
    """Get effort value from string."""
    return effort_str if effort_str else EffortOptions[0]


def get_duration_value(duration_str: str) -> str:
    """Get duration value from string."""
    return duration_str if duration_str else DurationOptions[0]


@dataclass
class Category:
    """Category data structure matching frontend Category type."""
    id: int
    name: str

    def to_dict(self) -> dict:
        """Convert to dictionary matching frontend Category type."""
        return {"id": self.id, "name": self.name}

    @classmethod
    def from_dict(cls, data: dict) -> "Category":
        """Create Category from dictionary."""
        return cls(id=data["id"], name=data["name"])


@dataclass
class Ingredient:
    """Ingredient data structure matching frontend Ingredient type."""
    id: int
    name: str
    quantity: str
    unit: str = ""

    def to_dict(self) -> dict:
        """Convert to dictionary matching frontend Ingredient type."""
        return {
            "id": self.id,
            "name": self.name,
            "quantity": self.quantity,
            "unit": self.unit,
        }

    @classmethod
    def from_dict(cls, data: dict) -> "Ingredient":
        """Create Ingredient from dictionary."""
        return cls(
            id=data["id"],
            name=data["name"],
            quantity=data["quantity"],
            unit=data.get("unit", ""),
        )


def get_recipe_type_value(type_str: str) -> str:
    """Get recipe type value from string."""
    return type_str if type_str else RecipeTypeOptions[0]


@dataclass
class Recipe:
    """Recipe data structure matching frontend Recipe type."""
    id: str
    name: str
    instructions: str
    staple_ingredients: List[str]
    required_ingredients: List[str]
    prep_time_minutes: int
    cook_time_minutes: int
    effort: str
    duration: str
    type: str

    def to_dict(self) -> dict:
        """Convert to dictionary matching frontend Recipe type."""
        return {
            "id": self.id,
            "name": self.name,
            "instructions": self.instructions,
            "stapleIngredients": self.staple_ingredients,
            "requiredIngredients": self.required_ingredients,
            "prepTimeMinutes": self.prep_time_minutes,
            "cookTimeMinutes": self.cook_time_minutes,
            "effort": self.effort,
            "duration": self.duration,
            "type": self.type,
        }

    @classmethod
    def from_dict(cls, data: dict) -> "Recipe":
        """Create Recipe from dictionary."""
        return cls(
            id=data["id"],
            name=data["name"],
            instructions=data.get("instructions", ""),
            staple_ingredients=data.get("stapleIngredients", []),
            required_ingredients=data.get("requiredIngredients", []),
            prep_time_minutes=data.get("prepTimeMinutes", 0),
            cook_time_minutes=data.get("cookTimeMinutes", 0),
            effort=get_effort_value(data.get("effort", "")),
            duration=get_duration_value(data.get("duration", "")),
            type=get_recipe_type_value(data.get("type", "")),
        )
