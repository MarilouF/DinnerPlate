"""API errors: raise ApiError anywhere in a request; it is rendered as JSON."""

from typing import Dict, Optional

from flask import Flask, jsonify


class ApiError(Exception):
    """An error response: {"error": message, "fields"?: {field: message}} with `status`."""

    def __init__(self, status: int, message: str, fields: Optional[Dict[str, str]] = None):
        super().__init__(message)
        self.status = status
        self.message = message
        self.fields = fields

    @classmethod
    def not_found(cls, what: str) -> "ApiError":
        return cls(404, f"{what} not found")


def register_error_handlers(app: Flask) -> None:
    @app.errorhandler(ApiError)
    def handle_api_error(error: ApiError):
        body = {"error": error.message}
        if error.fields is not None:
            body["fields"] = error.fields
        return jsonify(body), error.status
