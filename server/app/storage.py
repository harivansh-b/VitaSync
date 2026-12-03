from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

try:
    from pymongo import MongoClient
except ImportError:
    MongoClient = None

from .models import Document, HealthProfile, JournalEntry, Medication

users: dict[str, dict[str, Any]] = {}
passwords: dict[str, str] = {}
tokens: dict[str, str] = {}
profiles: dict[str, HealthProfile] = {}
medications: dict[str, list[Medication]] = {}
journals: dict[str, list[JournalEntry]] = {}
documents: dict[str, list[Document]] = {}

mongo_client: Any = None
mongo_db: Any = None
mongo_collection: Any = None  # compatibility flag used by /health
mongo_collections: dict[str, Any] = {}
local_state_path = Path(os.getenv("VITASYNC_STATE_FILE", "server/data/vitasync.json"))

COLLECTION_NAMES = ("users", "passwords", "sessions", "health_profiles", "medications", "journal_entries", "documents")


def _payload() -> dict[str, Any]:
    return {
        "users": users,
        "passwords": passwords,
        "tokens": tokens,
        "profiles": {key: value.model_dump(mode="json") for key, value in profiles.items()},
        "medications": {key: [value.model_dump(mode="json") for value in items] for key, items in medications.items()},
        "journals": {key: [value.model_dump(mode="json") for value in items] for key, items in journals.items()},
        "documents": {key: [value.model_dump(mode="json") for value in items] for key, items in documents.items()},
    }


def _load_payload(payload: dict[str, Any]) -> None:
    users.update(payload.get("users", {}))
    passwords.update(payload.get("passwords", {}))
    tokens.update(payload.get("tokens", {}))
    profiles.update({key: HealthProfile.model_validate(value) for key, value in payload.get("profiles", {}).items()})
    medications.update({key: [Medication.model_validate(item) for item in items] for key, items in payload.get("medications", {}).items()})
    journals.update({key: [JournalEntry.model_validate(item) for item in items] for key, items in payload.get("journals", {}).items()})
    documents.update({key: [Document.model_validate(item) for item in items] for key, items in payload.get("documents", {}).items()})


def _load_collections() -> bool:
    if not mongo_collections["users"].find_one({"_id": {"$exists": True}}):
        return False
    users.update({item["_id"]: {key: value for key, value in item.items() if key != "_id"} for item in mongo_collections["users"].find()})
    passwords.update({item["_id"]: item["password"] for item in mongo_collections["passwords"].find()})
    tokens.update({item["_id"]: item["user_id"] for item in mongo_collections["sessions"].find()})
    profiles.update({item["_id"]: HealthProfile.model_validate({key: value for key, value in item.items() if key != "_id"}) for item in mongo_collections["health_profiles"].find()})
    for item in mongo_collections["medications"].find():
        medications.setdefault(item["user_id"], []).append(Medication.model_validate({key: value for key, value in item.items() if key not in {"_id", "user_id"}}))
    for item in mongo_collections["journal_entries"].find():
        journals.setdefault(item["user_id"], []).append(JournalEntry.model_validate({key: value for key, value in item.items() if key not in {"_id", "user_id"}}))
    for item in mongo_collections["documents"].find():
        documents.setdefault(item["user_id"], []).append(Document.model_validate({key: value for key, value in item.items() if key not in {"_id", "user_id"}}))
    return True


def load_state() -> None:
    global mongo_client, mongo_db, mongo_collection
    mongo_uri = os.getenv("MONGODB_URI")
    if mongo_uri and MongoClient:
        try:
            mongo_client = MongoClient(mongo_uri, serverSelectionTimeoutMS=3000, connectTimeoutMS=3000, socketTimeoutMS=3000)
            mongo_client.admin.command("ping")
            mongo_db = mongo_client[os.getenv("MONGODB_DATABASE", "vitasync")]
            for name in COLLECTION_NAMES:
                try:
                    mongo_db.create_collection(name)
                except Exception:
                    pass
                mongo_collections[name] = mongo_db[name]
            mongo_collections["users"].create_index("email", unique=True, sparse=True)
            mongo_collections["sessions"].create_index("user_id")
            mongo_collections["documents"].create_index([("user_id", 1), ("document_type", 1), ("date", -1)])
            mongo_collections["medications"].create_index([("user_id", 1), ("created_at", -1)])
            mongo_collections["journal_entries"].create_index([("user_id", 1), ("created_at", -1)])
            mongo_collections["documents"].create_index([("user_id", 1), ("date", -1)])
            mongo_collection = mongo_collections["users"]
            if _load_collections():
                return
            legacy = mongo_db["app_state"].find_one({"_id": "singleton"})
            if legacy and legacy.get("payload"):
                _load_payload(legacy["payload"])
                persist_state()
                return
        except Exception:
            mongo_client = None
            mongo_db = None
            mongo_collection = None
            mongo_collections.clear()
    if local_state_path.exists():
        try:
            _load_payload(json.loads(local_state_path.read_text(encoding="utf-8")))
        except (OSError, json.JSONDecodeError):
            pass


def _replace_collection(collection: Any, records: list[dict[str, Any]]) -> None:
    collection.delete_many({})
    if records:
        collection.insert_many(records)


def persist_state() -> None:
    if mongo_collections:
        try:
            mongo_collections["users"].delete_many({})
            mongo_collections["users"].insert_many([{**value, "_id": key} for key, value in users.items()]) if users else None
            _replace_collection(mongo_collections["passwords"], [{"_id": key, "password": value} for key, value in passwords.items()])
            _replace_collection(mongo_collections["sessions"], [{"_id": key, "user_id": value} for key, value in tokens.items()])
            _replace_collection(mongo_collections["health_profiles"], [{**value.model_dump(mode="python"), "_id": key} for key, value in profiles.items()])
            _replace_collection(mongo_collections["medications"], [{**value.model_dump(mode="python"), "_id": value.id, "user_id": user_id} for user_id, items in medications.items() for value in items])
            _replace_collection(mongo_collections["journal_entries"], [{**value.model_dump(mode="python"), "_id": value.id, "user_id": user_id} for user_id, items in journals.items() for value in items])
            _replace_collection(mongo_collections["documents"], [{**value.model_dump(mode="python"), "_id": value.id, "user_id": user_id} for user_id, items in documents.items() for value in items])
            return
        except Exception:
            pass
    try:
        local_state_path.parent.mkdir(parents=True, exist_ok=True)
        local_state_path.write_text(json.dumps(_payload(), indent=2), encoding="utf-8")
    except OSError:
        pass


load_state()
