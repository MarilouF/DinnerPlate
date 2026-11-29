from flask import Blueprint, jsonify

bp = Blueprint("health", __name__, url_prefix="/api")


@bp.get("/health")
def health_check():
    return jsonify({"status": "healthy"}), 200
