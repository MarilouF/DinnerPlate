"""/api/recipes: thin HTTP layer over services.recipes."""

from flask import Blueprint, jsonify, request

from ..services import recipes

bp = Blueprint("recipes", __name__, url_prefix="/api/recipes")


@bp.get("")
def list_recipes():
    """Optional `q` search (name + ingredients) and repeated effort/duration/type filters."""
    found = recipes.list_recipes(request.args.get("q", "").strip(), request.args)
    return jsonify([recipe.to_dict() for recipe in found]), 200


@bp.get("/random")
def random_recipe():
    """Same `q` / filter params as the list, plus `exclude` (the id currently shown)."""
    recipe = recipes.random_recipe(
        request.args.get("q", "").strip(),
        request.args,
        exclude_id=request.args.get("exclude") or None,
    )
    return jsonify(recipe.to_dict()), 200


@bp.get("/<recipe_id>")
def get_recipe(recipe_id):
    return jsonify(recipes.get_recipe(recipe_id).to_dict()), 200


@bp.post("")
def create_recipe():
    recipe = recipes.create_recipe(request.get_json(silent=True))
    return jsonify(recipe.to_dict()), 201


@bp.put("/<recipe_id>")
def update_recipe(recipe_id):
    recipe = recipes.update_recipe(recipe_id, request.get_json(silent=True))
    return jsonify(recipe.to_dict()), 200


@bp.delete("/<recipe_id>")
def delete_recipe(recipe_id):
    recipes.delete_recipe(recipe_id)
    return jsonify({"message": "Recipe deleted successfully"}), 200
