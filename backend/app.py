"""Entry point: `from app import app` (entrypoint, seeds, migrations) or `python app.py` locally."""

from dinnerplate import create_app

app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
