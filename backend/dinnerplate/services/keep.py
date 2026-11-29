"""
Google Keep integration.

Uses the unofficial gkeepapi library (the official Keep API is Workspace-only).
It authenticates with a Google master token, which grants broad account access:
keep it in the backend env only, never commit it or send it to the frontend.
"""

import os
import re
import threading
from typing import Dict, List, Optional, Tuple

import gkeepapi

_COUNT_PATTERN = re.compile(r"^(.*?)(?: \((\d+)\))?$")

_keep: Optional[gkeepapi.Keep] = None
_lock = threading.Lock()


class KeepNotConfiguredError(Exception):
    """Raised when the Google Keep env vars are missing."""


def _config() -> Tuple[str, str, str]:
    email = os.getenv("GOOGLE_KEEP_EMAIL")
    master_token = os.getenv("GOOGLE_KEEP_MASTER_TOKEN")
    list_id = os.getenv("GOOGLE_KEEP_LIST_ID")
    if not (email and master_token and list_id):
        raise KeepNotConfiguredError()
    return email, master_token, list_id


def is_configured() -> bool:
    try:
        _config()
        return True
    except KeepNotConfiguredError:
        return False


def parse_item(text: str) -> Tuple[str, int]:
    """Split 'apple (2)' into ('apple', 2); 'apple' is ('apple', 1)."""
    match = _COUNT_PATTERN.match(text.strip())
    name, count = match.group(1), match.group(2)  # pattern always matches
    return name.strip(), int(count) if count else 1


def format_item(name: str, count: int) -> str:
    return name if count <= 1 else f"{name} ({count})"


def _get_keep(email: str, master_token: str) -> gkeepapi.Keep:
    """Authenticate once and reuse the client; later calls just sync."""
    global _keep
    if _keep is None:
        keep = gkeepapi.Keep()
        # gkeepapi >= 0.16 renamed resume() to authenticate().
        authenticate = getattr(keep, "authenticate", None) or keep.resume
        authenticate(email, master_token)
        _keep = keep
    else:
        _keep.sync()
    return _keep


def add_items(names: List[str]) -> Dict[str, List[str]]:
    """
    Append names to the configured Keep list.

    - Unchecked item with the same name: bump its count ('apple' -> 'apple (2)').
    - Checked item with the same name: already bought, so uncheck it and reset to 'apple'.
    - Otherwise: add it at the bottom.
    """
    email, master_token, list_id = _config()

    with _lock:
        keep = _get_keep(email, master_token)
        glist = keep.get(list_id)
        if glist is None or not isinstance(glist, gkeepapi.node.List):
            raise LookupError(f"Keep list {list_id!r} not found")

        existing = {}
        for item in glist.items:
            name, _ = parse_item(item.text)
            existing.setdefault(name.casefold(), item)

        result: Dict[str, List[str]] = {"added": [], "incremented": []}
        for raw in names:
            name = raw.strip()
            if not name:
                continue
            item = existing.get(name.casefold())
            if item is None:
                item = glist.add(name, False, gkeepapi.node.NewListItemPlacementValue.Bottom)
                existing[name.casefold()] = item
                result["added"].append(name)
            elif item.checked:
                item.checked = False
                item.text = parse_item(item.text)[0]
                result["added"].append(name)
            else:
                existing_name, count = parse_item(item.text)
                item.text = format_item(existing_name, count + 1)
                result["incremented"].append(name)

        keep.sync()
        return result
