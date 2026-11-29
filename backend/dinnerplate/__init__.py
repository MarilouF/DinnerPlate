"""Dinner Plate backend: Flask API for recipes (PostgreSQL), images and Google Keep."""

from flask import Flask
from flask_cors import CORS

from .config import Config
from .errors import register_error_handlers
from .extensions import db, migrate
from .routes import health, images, keep, recipes


def create_app(config: type = Config) -> Flask:
    app = Flask(__name__)
    app.config.from_object(config)

    db.init_app(app)
    migrate.init_app(app, db)
    CORS(app, origins=app.config["CORS_ORIGINS"])

    register_error_handlers(app)
    for blueprint in (health.bp, recipes.bp, images.bp, keep.bp):
        app.register_blueprint(blueprint)

    # Import models so they're registered on db.metadata (create_all, migrations).
    from .models import recipe  # noqa: F401

    return app
