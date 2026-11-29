"""/api/images: upload, serve and delete recipe images."""

from flask import Blueprint, jsonify, request, send_file

from ..services import images

bp = Blueprint("images", __name__, url_prefix="/api/images")

ONE_YEAR = 31536000  # ids are unique per upload, so images never change


@bp.get("")
def list_images():
    return jsonify(images.list_images()), 200


@bp.get("/<image_id>")
def get_image(image_id):
    return send_file(images.require_image_path(image_id), max_age=ONE_YEAR)


@bp.post("")
def upload_image():
    """Multipart upload, field `image`."""
    return jsonify(images.save_upload(request.files.get("image"))), 201


@bp.delete("/<image_id>")
def delete_image(image_id):
    images.require_image_path(image_id)
    images.delete_image_file(image_id)
    return jsonify({"message": "Image deleted successfully"}), 200
