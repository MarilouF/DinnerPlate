"""/api/keep: send a recipe's required ingredients to Google Keep."""

from flask import Blueprint, current_app, jsonify

from ..errors import ApiError
from ..services import recipes

bp = Blueprint("keep", __name__, url_prefix="/api/keep")


@bp.post("/recipes/<recipe_id>/ingredients")
def add_recipe_ingredients(recipe_id):
    try:
        result = recipes.add_ingredients_to_keep(recipe_id)
    except ApiError as error:
        if error.status == 502:
            current_app.logger.exception("Failed to add ingredients to Google Keep")
        raise
    return jsonify(result), 200
