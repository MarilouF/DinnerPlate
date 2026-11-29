"""Ingredients that have been saved as a staple at least once (see services/staples.py)."""

from ..extensions import db


class KnownStaple(db.Model):
    __tablename__ = "known_staples"

    name = db.Column(db.String(200), primary_key=True)  # normalize_ingredient(...) form
