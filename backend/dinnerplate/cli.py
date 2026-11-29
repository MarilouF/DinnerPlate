"""Flask CLI commands: `flask --app app <command>`."""

import click
from flask import Flask

from .extensions import db
from .models.recipe import Recipe
from .services.staples import remember_staples


def register_cli(app: Flask) -> None:
    @app.cli.command("remember-staples")
    def remember_existing_staples():
        """Remember the staple ingredients of every existing recipe (safe to re-run)."""
        recipes = Recipe.query.all()
        for recipe in recipes:
            remember_staples(recipe.staple_ingredients or [])
        db.session.commit()
        click.echo(f"Remembered staples from {len(recipes)} recipes.")
