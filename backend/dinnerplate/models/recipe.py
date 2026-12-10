"""Recipe model; to_dict() matches the frontend's Recipe type."""

from typing import Any, Dict

from ..extensions import db


class Recipe(db.Model):
    __tablename__ = "recipes"

    id = db.Column(db.String(100), primary_key=True)  # slug of the name at creation; never changes
    name = db.Column(db.String(200), nullable=False)
    instructions = db.Column(db.Text, nullable=False)
    staple_ingredients = db.Column(db.JSON, nullable=False)
    required_ingredients = db.Column(db.JSON, nullable=False)
    prep_time_minutes = db.Column(db.Integer, nullable=False)
    cook_time_minutes = db.Column(db.Integer, nullable=False)
    effort = db.Column(db.String(50), nullable=False)
    duration = db.Column(db.String(50), nullable=False)
    type = db.Column(db.String(50), nullable=False)
    image_id = db.Column(db.String(200), nullable=True)  # file in the images folder, see services/images.py
    saved = db.Column(db.Boolean, nullable=False, server_default="false")  # bookmarked via "Add ingredients"
    saved_at = db.Column(db.DateTime(timezone=True), nullable=True)  # when it was saved; cleared on unsave

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "name": self.name,
            "instructions": self.instructions,
            "stapleIngredients": self.staple_ingredients or [],
            "requiredIngredients": self.required_ingredients or [],
            "prepTimeMinutes": self.prep_time_minutes,
            "cookTimeMinutes": self.cook_time_minutes,
            "effort": self.effort,
            "duration": self.duration,
            "type": self.type,
            "imageId": self.image_id,
            "saved": self.saved,
            "savedAt": self.saved_at.isoformat() if self.saved_at else None,
        }
