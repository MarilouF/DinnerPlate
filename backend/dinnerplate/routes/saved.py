"""/api/saved: the saved-recipes list, unsave one, and clear all."""

from flask import Blueprint, jsonify

from ..services import saved

bp = Blueprint("saved", __name__, url_prefix="/api/saved")


@bp.get("")
def list_saved():
    """Saved recipes, least recently saved first, same serialization as the catalog list."""
    return jsonify([recipe.to_dict() for recipe in saved.list_saved()]), 200


@bp.put("/<recipe_id>")
def save_recipe(recipe_id):
    """Mark a recipe saved; idempotent (re-saving is harmless)."""
    return jsonify(saved.save_recipe(recipe_id).to_dict()), 200


@bp.delete("/<recipe_id>")
def unsave_recipe(recipe_id):
    """Unsave one recipe; 404 if it does not exist, no-op success if it's unsaved."""
    recipe = saved.unsave_recipe(recipe_id)
    return jsonify(recipe.to_dict()), 200


@bp.delete("")
def clear_saved():
    """Unsave every recipe; recipes stay in the catalog. Always succeeds."""
    saved.clear_saved()
    return jsonify({"message": "Saved list cleared"}), 200