"""App configuration, read from the environment (.env.local first for local runs, then .env)."""

import os
from pathlib import Path

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent

if (BACKEND_DIR / ".env.local").exists():
    load_dotenv(BACKEND_DIR / ".env.local")
else:
    load_dotenv(BACKEND_DIR / ".env")


class Config:
    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL",
        "postgresql://recipes_user:recipes_password@postgres:5432/recipes_db",
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # Uploaded recipe images: /images in Docker (a named volume), <repo>/images locally (gitignored).
    UPLOAD_FOLDER = Path(os.getenv("IMAGES_DIR", BACKEND_DIR.parent / "images"))
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB max upload

    CORS_ORIGINS = ["http://localhost:3000", "http://backend:3000", "http://frontend:3000"]
