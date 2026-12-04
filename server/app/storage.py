"""Write-through storage: an in-memory copy backed by MongoDB Atlas, or a JSON file in development.

Each change writes only the records it touches. If the database rejects a write, `StorageError`
is raised and memory is left as it was, so the API never reports a save that did not happen.
"""
from __future__ import annotations

import json
import logging
import os
from pathlib import Path
from threading import RLock
from typing import Any

try:
    from pymongo import MongoClient
except ImportError:
    MongoClient = None

from pydantic import BaseModel, ValidationError

from .models import ChatMessage, Document, FamilyMember, Feedback, HealthProfile, JournalEntry, Medication, SharingConsent

log = logging.getLogger("vitasync.storage")

users: dict[str, dict[str, Any]] = {}
passwords: dict[str, str] = {}
tokens: dict[str, str] = {}
profiles: dict[str, HealthProfile] = {}
medications: dict[str, list[Medication]] = {}
journals: dict[str, list[JournalEntry]] = {}
documents: dict[str, list[Document]] = {}
chats: dict[str, list[ChatMessage]] = {}
family: dict[str, list[FamilyMember]] = {}
feedback: dict[str, list[Feedback]] = {}
sharing: dict[str, list[SharingConsent]] = {}

# name -> (memory, model, MongoDB collection)
LISTS: dict[str, tuple[dict[str, list[Any]], type[BaseModel], str]] = {
    "medications": (medications, Medication, "medications"),
    "journals": (journals, JournalEntry, "journal_entries"),
    "documents": (documents, Document, "documents"),
    "chats": (chats, ChatMessage, "chat_messages"),
    "family": (family, FamilyMember, "family_members"),
    "feedback": (feedback, Feedback, "feedback"),
    "sharing": (sharing, SharingConsent, "sharing_consents"),
}
COLLECTION_NAMES = ("users", "passwords", "sessions", "health_profiles", *(entry[2] for entry in LISTS.values()))

mongo_client: Any = None
mongo_collections: dict[str, Any] = {}
local_state_path = Path(os.getenv("VITASYNC_STATE_FILE") or Path(__file__).resolve().parents[1] / "data" / "vitasync.json")
_lock = RLock()


class StorageError(RuntimeError):
    """A change could not be saved."""


def using_mongo() -> bool:
    return bool(mongo_collections)


# --- loading -----------------------------------------------------------------

def _profile(record: dict[str, Any]) -> HealthProfile:
    """Read a stored profile, blanking any value that today's rules reject so one old entry can't block loading."""
    try:
        return HealthProfile.model_validate(record)
    except ValidationError as error:
        rejected = {str(problem["loc"][0]) for problem in error.errors()}
        log.warning("Ignored stored profile fields that are no longer valid: %s", ", ".join(sorted(rejected)))
        return HealthProfile.model_validate({key: value for key, value in record.items() if key not in rejected})


def _load_payload(payload: dict[str, Any]) -> None:
    users.update(payload.get("users", {}))
    passwords.update(payload.get("passwords", {}))
    tokens.update(payload.get("tokens", {}))
    profiles.update({key: _profile(value) for key, value in payload.get("profiles", {}).items()})
    for name, (memory, model, _) in LISTS.items():
        memory.update({key: [model.model_validate(item) for item in items] for key, items in payload.get(name, {}).items()})


def _load_collections() -> bool:
    if not mongo_collections["users"].find_one({}):
        return False
    users.update({item["_id"]: {key: value for key, value in item.items() if key != "_id"} for item in mongo_collections["users"].find()})
    passwords.update({item["_id"]: item["password"] for item in mongo_collections["passwords"].find()})
    tokens.update({item["_id"]: item["user_id"] for item in mongo_collections["sessions"].find()})
    profiles.update({item["_id"]: _profile(item) for item in mongo_collections["health_profiles"].find()})
    for memory, model, collection in LISTS.values():
        for item in mongo_collections[collection].find().sort("created_at", 1):
            memory.setdefault(item["user_id"], []).append(model.model_validate(item))
    return True


def _connect(uri: str) -> None:
    global mongo_client
    mongo_client = MongoClient(uri, serverSelectionTimeoutMS=5000, connectTimeoutMS=5000, socketTimeoutMS=10000, tz_aware=True)
    mongo_client.admin.command("ping")
    database = mongo_client[os.getenv("MONGODB_DATABASE", "vitasync")]
    collections = {name: database[name] for name in COLLECTION_NAMES}
    collections["users"].create_index("email", unique=True, sparse=True)
    collections["sessions"].create_index("user_id")
    for _, _, name in LISTS.values():
        collections[name].create_index([("user_id", 1), ("created_at", -1)])
    mongo_collections.update(collections)
    if _load_collections():
        return
    legacy = database["app_state"].find_one({"_id": "singleton"})
    if legacy and legacy.get("payload"):
        import_payload(legacy["payload"])


def import_payload(payload: dict[str, Any]) -> int:
    """Copy accounts from a JSON store into MongoDB, skipping any whose id or email is already there. Returns how many were added."""
    emails = {user.get("email") for user in users.values()} - {None}
    added = {key for key, user in payload.get("users", {}).items() if key not in users and user.get("email") not in emails}
    people = added | {member["id"] for owner in added for member in payload.get("family", {}).get(owner, [])}
    kept = {name: {key: value for key, value in records.items() if key in people} for name, records in payload.items() if name != "tokens"}
    kept["tokens"] = {token: owner for token, owner in payload.get("tokens", {}).items() if owner in added}
    _load_payload(kept)
    for person in people:
        for memory, _, name in LISTS.values():
            for item in memory.get(person, []):
                _upsert(name, item.id, _record(person, item))
        if person in profiles:
            _upsert("health_profiles", person, profiles[person].model_dump(mode="json"))
    for token, owner in kept["tokens"].items():
        _upsert("sessions", token, {"user_id": owner})
    # Accounts go last: one that exists marks its records as copied, so an interrupted run can be repeated.
    for user_id in added:
        _mongo_save_account(user_id)
    return len(added)


def load_state() -> None:
    uri = os.getenv("MONGODB_URI")
    if uri and MongoClient:
        try:
            _connect(uri)
            return
        except Exception:
            if os.getenv("REQUIRE_MONGODB"):
                raise  # a host with a temporary disk must not accept data it will lose
            log.exception("MongoDB is configured but unavailable; using the local file instead")
            mongo_collections.clear()
            for memory in (users, passwords, tokens, profiles, *(entry[0] for entry in LISTS.values())):
                memory.clear()
    if local_state_path.exists():
        try:
            _load_payload(json.loads(local_state_path.read_text(encoding="utf-8")))
        except (OSError, ValueError):
            log.exception("Could not read %s", local_state_path)
            # Keep the unreadable file: the next save would otherwise replace it.
            local_state_path.replace(local_state_path.with_suffix(".unreadable.json"))


# --- saving ------------------------------------------------------------------

def _upsert(collection: str, key: str, record: dict[str, Any]) -> None:
    mongo_collections[collection].replace_one({"_id": key}, record, upsert=True)


def _record(person: str, item: Any) -> dict[str, Any]:
    # Read the attributes too: model_dump leaves out fields the API must not reveal.
    hidden = {name: getattr(item, name) for name, field in type(item).model_fields.items() if field.exclude}
    return {**item.model_dump(mode="json"), **hidden, "created_at": item.created_at, "user_id": person}


def _mongo_save_account(user_id: str) -> None:
    _upsert("users", user_id, dict(users[user_id]))
    if user_id in passwords:
        _upsert("passwords", user_id, {"password": passwords[user_id]})
    if user_id in profiles:
        _upsert("health_profiles", user_id, profiles[user_id].model_dump(mode="json"))


def _write_file() -> None:
    payload = {
        "users": users,
        "passwords": passwords,
        "tokens": tokens,
        "profiles": {key: value.model_dump(mode="json") for key, value in profiles.items()},
        **{name: {key: [{**_record(key, item), "created_at": item.created_at.isoformat()} for item in items] for key, items in memory.items()} for name, (memory, _, _) in LISTS.items()},
    }
    local_state_path.parent.mkdir(parents=True, exist_ok=True)
    temporary = local_state_path.with_suffix(".tmp")
    temporary.write_text(json.dumps(payload, indent=2, default=str), encoding="utf-8")
    temporary.replace(local_state_path)


def _commit(apply: Any, undo: Any, mongo: Any) -> None:
    """Apply a change in memory and persist it, undoing the memory change if persisting fails."""
    with _lock:
        apply()
        try:
            mongo() if using_mongo() else _write_file()
        except Exception as error:
            undo()
            log.exception("Save failed")
            raise StorageError("Could not save your changes") from error


def _restore(memory: dict[str, Any], key: str) -> Any:
    existed, previous = key in memory, memory.get(key)

    def undo() -> None:
        if existed:
            memory[key] = previous
        else:
            memory.pop(key, None)

    return undo


def save_account(user: dict[str, Any], *, password: str | None = None, profile: HealthProfile | None = None) -> None:
    user_id = user["id"]
    undos = [_restore(users, user_id), _restore(passwords, user_id), _restore(profiles, user_id)]

    def apply() -> None:
        users[user_id] = user
        if password is not None:
            passwords[user_id] = password
        if profile is not None:
            profiles[user_id] = profile

    _commit(apply, lambda: [undo() for undo in undos], lambda: _mongo_save_account(user_id))


def save_profile(person: str, profile: HealthProfile) -> None:
    _commit(lambda: profiles.__setitem__(person, profile), _restore(profiles, person), lambda: _upsert("health_profiles", person, profile.model_dump(mode="json")))


def save_session(token: str, user_id: str) -> None:
    _commit(lambda: tokens.__setitem__(token, user_id), _restore(tokens, token), lambda: _upsert("sessions", token, {"user_id": user_id}))


def drop_sessions(user_id: str, *, only: str | None = None, keep: str | None = None) -> None:
    doomed = [token for token, owner in tokens.items() if owner == user_id and token != keep and only in (None, token)]
    _commit(
        lambda: [tokens.pop(token, None) for token in doomed],
        lambda: tokens.update({token: user_id for token in doomed}),
        lambda: mongo_collections["sessions"].delete_many({"_id": {"$in": doomed}}),
    )


def items(name: str, user_id: str) -> list[Any]:
    return LISTS[name][0].get(user_id, [])


def find(name: str, user_id: str, item_id: str) -> Any | None:
    return next((item for item in items(name, user_id) if item.id == item_id), None)


def put(name: str, user_id: str, item: Any) -> None:
    memory, _, collection = LISTS[name]

    def apply() -> None:
        current = memory.get(user_id, [])
        if any(entry.id == item.id for entry in current):
            memory[user_id] = [item if entry.id == item.id else entry for entry in current]
        else:
            memory[user_id] = [*current, item]

    _commit(apply, _restore(memory, user_id), lambda: _upsert(collection, item.id, _record(user_id, item)))


def remove(name: str, user_id: str, item_id: str) -> None:
    memory, _, collection = LISTS[name]
    _commit(
        lambda: memory.__setitem__(user_id, [entry for entry in memory.get(user_id, []) if entry.id != item_id]),
        _restore(memory, user_id),
        lambda: mongo_collections[collection].delete_one({"_id": item_id, "user_id": user_id}),
    )


def clear(name: str, user_id: str) -> None:
    memory, _, collection = LISTS[name]
    _commit(lambda: memory.__setitem__(user_id, []), _restore(memory, user_id), lambda: mongo_collections[collection].delete_many({"user_id": user_id}))


def delete_account(user_id: str) -> None:
    """Remove everything stored under an id, which can be an account or one family member."""
    memories = [users, passwords, profiles, *(entry[0] for entry in LISTS.values())]
    undos = [_restore(memory, user_id) for memory in memories]
    sessions = [token for token, owner in tokens.items() if owner == user_id]

    def apply() -> None:
        for memory in memories:
            memory.pop(user_id, None)
        for token in sessions:
            tokens.pop(token, None)

    def undo() -> None:
        for restore in undos:
            restore()
        tokens.update({token: user_id for token in sessions})

    def mongo() -> None:
        for _, _, collection in LISTS.values():
            mongo_collections[collection].delete_many({"user_id": user_id})
        mongo_collections["sessions"].delete_many({"user_id": user_id})
        for collection in ("health_profiles", "passwords", "users"):
            mongo_collections[collection].delete_one({"_id": user_id})

    _commit(apply, undo, mongo)


load_state()
