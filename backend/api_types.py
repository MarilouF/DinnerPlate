"""Type definitions for the backend API - matches frontend TypeScript types."""

from dataclasses import dataclass
from typing import List, Optional


@dataclass
class Effort:
    """Effort level for recipes."""
    EASY: str = "Easy"
    INVOLVED: str = "Involved"
    DEMANDING: str = "Demanding"


@dataclass
class Duration:
    """Duration level for recipes."""
    QUICK: str = "Quick"
    TIMELY: str = "Timely"
    SLOW_COOKER: str = "Slow Cooker"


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
    effort: Effort
    duration: Duration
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
            effort=data.get("effort", Effort.EASY),
            duration=data.get("duration", Duration.QUICK),
            type=data.get("type", "Main Meal"),
        )
