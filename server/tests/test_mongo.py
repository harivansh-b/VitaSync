from datetime import datetime, timezone

import mongomock
import pytest

from app import storage

CREATED = datetime(2026, 12, 3, tzinfo=timezone.utc)


@pytest.fixture
def mongo(client, monkeypatch):
    server = mongomock.MongoClient(tz_aware=True)
    monkeypatch.setattr(storage, "MongoClient", lambda *args, **kwargs: server)
    monkeypatch.setenv("MONGODB_URI", "mongodb://test")
    yield server["vitasync"]
    storage.mongo_collections.clear()


def restart():
    for memory in (storage.users, storage.passwords, storage.tokens, storage.profiles, *(entry[0] for entry in storage.LISTS.values())):
        memory.clear()
    storage.load_state()


def test_everything_survives_a_restart(client, mongo, signup):
    restart()
    assert storage.using_mongo()
    auth, other = signup(), signup("ravi@example.com")
    medicine = client.post("/api/v1/medications", headers=auth, json={"name": "Cetirizine", "time": "20:00"}).json()
    today = str(datetime.now(timezone.utc).date())
    client.put(f"/api/v1/medications/{medicine['id']}/doses", headers=auth, json={"date": today, "taken": True})
    client.post("/api/v1/documents", headers=auth, json={"name": "Blood test", "document_type": "bill", "date": "2026-12-01", "amount": 500})
    client.post("/api/v1/journal", headers=other, json={"content": "A quiet, ordinary day", "mood": "Calm"})
    restart()
    assert client.get("/api/v1/medications", headers=auth).json()[0]["taken_dates"] == [today]
    assert client.get("/api/v1/documents", headers=auth).json()[0]["date"] == "2026-12-01"
    assert client.delete("/api/v1/account", headers=auth).status_code == 204
    restart()
    assert client.get("/api/v1/auth/me", headers=auth).status_code == 401
    assert len(client.get("/api/v1/journal", headers=other).json()) == 1
    assert mongo["medications"].count_documents({}) == 0


def test_a_save_touches_only_its_own_record(client, mongo, auth):
    restart()
    mongo["journal_entries"].insert_one({"_id": "elsewhere", "user_id": "someone", "content": "Written by another server", "mood": "Calm", "created_at": CREATED})
    fresh = client.post("/api/v1/auth/register", json={"username": "Ravi", "email": "r@example.com", "password": "correct-horse"}).json()
    client.post("/api/v1/journal", headers={"Authorization": f"Bearer {fresh['access_token']}"}, json={"content": "A quiet, ordinary day", "mood": "Calm"})
    assert mongo["journal_entries"].count_documents({}) == 2


def test_records_from_the_previous_version_still_load(client, mongo):
    mongo["users"].insert_one({"_id": "u1", "id": "u1", "username": "Asha", "email": "a@example.com", "created_at": CREATED})
    mongo["sessions"].insert_one({"_id": "token", "user_id": "u1"})
    mongo["health_profiles"].insert_one({"_id": "u1", "name": "Asha", "heart_rate": 72, "blood_pressure": "120 over 80"})
    mongo["medications"].insert_one({"_id": "m1", "id": "m1", "user_id": "u1", "name": "Paracetamol", "dosage": None, "time": "Morning - 10.00 a.m", "taken": True, "created_at": CREATED})
    restart()
    auth = {"Authorization": "Bearer token"}
    assert storage.using_mongo()
    profile = client.get("/api/v1/profile", headers=auth).json()
    assert (profile["heart_rate"], profile["blood_pressure"]) == (72, None)
    medicine = client.get("/api/v1/medications", headers=auth).json()[0]
    assert (medicine["time"], medicine["taken_dates"]) == ("10:00", ["2026-12-03"])
    client.put("/api/v1/medications/m1/doses", headers=auth, json={"date": str(datetime.now(timezone.utc).date()), "taken": False})
    restart()
    assert mongo["medications"].find_one({"_id": "m1"})["time"] == "10:00"


def test_the_single_document_format_is_migrated(client, mongo):
    user = {"id": "u1", "username": "Asha", "email": "a@example.com", "created_at": CREATED.isoformat()}
    entry = {"id": "j1", "content": "A quiet, ordinary day", "mood": "Calm", "created_at": CREATED.isoformat()}
    mongo["app_state"].insert_one({"_id": "singleton", "payload": {"users": {"u1": user}, "tokens": {"token": "u1"}, "profiles": {"u1": {"name": "Asha"}}, "journals": {"u1": [entry]}}})
    restart()
    restart()
    assert len(client.get("/api/v1/journal", headers={"Authorization": "Bearer token"}).json()) == 1


def test_import_adds_missing_accounts_once(client, mongo, signup):
    restart()
    signup("here@example.com")
    entry = {"id": "j1", "content": "A quiet, ordinary day", "mood": "Calm", "created_at": CREATED.isoformat()}
    payload = {
        "users": {"new": {"id": "new", "username": "New", "email": "new@example.com", "created_at": CREATED.isoformat()}, "old": {"id": "old", "username": "Old", "email": "here@example.com", "created_at": CREATED.isoformat()}},
        "tokens": {"token": "new", "stale": "old"},
        "family": {"new": [{"id": "child", "name": "Mia", "relation": "Child", "created_at": CREATED.isoformat()}]},
        "journals": {"new": [entry], "old": [{**entry, "id": "j2"}], "child": [{**entry, "id": "j3"}]},
    }
    assert (storage.import_payload(payload), storage.import_payload(payload)) == (1, 0)
    restart()
    auth = {"Authorization": "Bearer token"}
    assert len(client.get("/api/v1/journal", headers=auth).json()) == 1
    assert len(client.get("/api/v1/journal", headers={**auth, "X-Person-Id": "child"}).json()) == 1
    assert {item["_id"] for item in mongo["journal_entries"].find()} == {"j1", "j3"}


def test_production_refuses_to_start_without_its_database(client, monkeypatch):
    def down(*args, **kwargs):
        raise ConnectionError
    monkeypatch.setattr(storage, "MongoClient", down)
    monkeypatch.setenv("MONGODB_URI", "mongodb://test")
    storage.load_state()
    monkeypatch.setenv("REQUIRE_MONGODB", "1")
    with pytest.raises(ConnectionError):
        storage.load_state()
