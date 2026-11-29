"""Recipe image files on disk (uploaded through /api/images)."""

import os
import re
from pathlib import Path
from typing import Optional

ALLOWED_EXTENSIONS = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp"}
APP_DIR = Path(__file__).resolve().parent
# /images in Docker (a named volume), <repo>/images locally (gitignored).
UPLOAD_FOLDER = APP_DIR.parent / "images"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Ids are upload file stems: "<uuid>_<secure filename>", so only these characters.
_IMAGE_ID = re.compile(r"^[A-Za-z0-9_.-]+$")


def allowed_file(filename: str) -> bool:
    """Accept known image extensions, case-insensitively (phones send .JPG)."""
    return Path(filename).suffix.lower() in ALLOWED_EXTENSIONS


def get_image_path(image_id: str) -> Optional[Path]:
    """The file for an image id (its name without extension), or None."""
    if not _IMAGE_ID.match(image_id) or image_id.startswith("."):
        return None
    for path in UPLOAD_FOLDER.glob(f"{image_id}.*"):
        if path.parent == UPLOAD_FOLDER and allowed_file(path.name):
            return path
    return None


def image_exists(image_id: str) -> bool:
    return get_image_path(image_id) is not None


def delete_image_file(image_id: Optional[str]) -> None:
    """Remove an image file if it exists; a no-op otherwise."""
    if not image_id:
        return
    path = get_image_path(image_id)
    if path:
        path.unlink(missing_ok=True)
