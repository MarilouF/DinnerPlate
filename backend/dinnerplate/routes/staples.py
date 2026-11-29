"""/api/staples: ingredients previously saved as staples (normalized names)."""

from flask import Blueprint, jsonify

from ..services import staples

bp = Blueprint("staples", __name__, url_prefix="/api/staples")


@bp.get("")
def list_known_staples():
    return jsonify(staples.list_known_staples()), 200
