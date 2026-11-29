"""Recipe image files on disk (the folder is Config.UPLOAD_FOLDER)."""

import re
import uuid
from pathlib import Path
from typing import Dict, List, Optional

from flask import current_app
from werkzeug.datastructures import FileStorage
from werkzeug.utils import secure_filename

from ..errors import ApiError

ALLOWED_EXTENSIONS = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp"}

# Ids are upload file stems: "<uuid>_<secure filename>", so only these characters.
_IMAGE_ID = re.compile(r"^[A-Za-z0-9_.-]+$")


def _folder() -> Path:
    folder = Path(current_app.config["UPLOAD_FOLDER"])
    folder.mkdir(parents=True, exist_ok=True)
    return folder


def allowed_file(filename: str) -> bool:
    """Accept known image extensions, case-insensitively (phones send .JPG)."""
    return Path(filename).suffix.lower() in ALLOWED_EXTENSIONS


def get_image_path(image_id: str) -> Optional[Path]:
    """The file for an image id (its name without extension), or None."""
    if not _IMAGE_ID.match(image_id) or image_id.startswith("."):
        return None
    folder = _folder()
    for path in folder.glob(f"{image_id}.*"):
        if path.parent == folder and allowed_file(path.name):
            return path
    return None


def image_exists(image_id: str) -> bool:
    return get_image_path(image_id) is not None


def require_image_path(image_id: str) -> Path:
    path = get_image_path(image_id)
    if not path:
        raise ApiError.not_found("Image")
    return path


def list_images() -> List[str]:
    return [file.name for file in _folder().iterdir() if allowed_file(file.name)]


def save_upload(file: Optional[FileStorage]) -> Dict[str, str]:
    """Store an uploaded image under a unique name; returns its id, filename and url."""
    if file is None:
        raise ApiError(400, "No image file provided")
    if not file.filename:
        raise ApiError(400, "No file selected")
    if not allowed_file(file.filename):
        allowed = ", ".join(sorted(ALLOWED_EXTENSIONS))
        raise ApiError(400, f"File type not allowed. Allowed: {allowed}")

    filename = Path(f"{uuid.uuid4().hex}_{secure_filename(file.filename)}")
    file.save(_folder() / filename)
    return {"id": filename.stem, "filename": filename.name, "url": f"/api/images/{filename.stem}"}


def delete_image_file(image_id: Optional[str]) -> None:
    """Remove an image file if it exists; a no-op otherwise."""
    if not image_id:
        return
    path = get_image_path(image_id)
    if path:
        path.unlink(missing_ok=True)
