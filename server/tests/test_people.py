"""Clerk accounts, family members, sharing, providers and feedback."""
import json
import time
from datetime import datetime, timedelta, timezone

import jwt
import pytest
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa

from app import main, storage
from app.models import clock_time

ISSUER = "https://test.clerk.accounts.dev"
KEY = rsa.generate_private_key(public_exponent=65537, key_size=2048)


@pytest.fixture
def clerk(monkeypatch):
    public = KEY.public_key().public_bytes(serialization.Encoding.PEM, serialization.PublicFormat.SubjectPublicKeyInfo).decode()
    monkeypatch.setenv("CLERK_JWT_KEY", public)
    monkeypatch.setenv("CLERK_ISSUER", ISSUER)

    def token(user_id="user_2abcDEF", key=KEY, **claims):
        issued = int(time.time())
        return {"Authorization": "Bearer " + jwt.encode({"sub": user_id, "iss": ISSUER, "iat": issued, "nbf": issued + 3, "exp": issued + 60, **claims}, key, algorithm="RS256")}
    return token


@pytest.fixture
def provider(client, signup, monkeypatch):
    auth = signup("doctor@example.com")
    monkeypatch.setenv("PROVIDER_ACCOUNT_IDS", client.get("/api/v1/auth/me", headers=auth).json()["id"])
    return auth


def add_member(client, auth, name="Mia"):
    return client.post("/api/v1/family", headers=auth, json={"name": name, "relation": "Child"}).json()["id"]


def add_medicine(client, auth, name="Cetirizine"):
    return client.post("/api/v1/medications", headers=auth, json={"name": name, "time": "20:00"}).json()


def test_clerk_accounts_work_without_an_email(client, clerk):
    first, second = clerk(), clerk("user_other")
    assert client.get("/api/v1/auth/me", headers=first).json()["email"] is None
    assert client.get("/api/v1/profile", headers=second).status_code == 200
    add_medicine(client, first)
    assert client.get("/api/v1/medications", headers=second).json() == []
    assert client.post("/api/v1/auth/login", json={"email": "a@example.com", "password": "x"}).status_code == 404


def test_clerk_keys_can_come_from_its_public_key_url(client, clerk, monkeypatch):
    """The usual setup: only CLERK_JWKS_URL and CLERK_ISSUER are set."""
    monkeypatch.setenv("CLERK_JWT_KEY", "")
    published = {"keys": [{**json.loads(jwt.algorithms.RSAAlgorithm.to_jwk(KEY.public_key())), "kid": "key1", "use": "sig", "alg": "RS256"}]}
    monkeypatch.setattr(main.clerk_jwks, "fetch_data", lambda: published)
    session = {"sub": "user_2abcDEF", "iss": ISSUER, "exp": int(time.time()) + 60}
    token = jwt.encode(session, KEY, algorithm="RS256", headers={"kid": "key1"})
    assert client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"}).status_code == 200
    unknown = jwt.encode(session, KEY, algorithm="RS256", headers={"kid": "other"})
    assert client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {unknown}"}).status_code == 401


def test_clerk_rejects_bad_tokens(client, clerk):
    stranger = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    for bad in (clerk(key=stranger), clerk(iss="https://evil.example"), clerk(exp=int(time.time()) - 60)):
        assert client.get("/api/v1/auth/me", headers=bad).status_code == 401
    assert not storage.users


def test_family_records_are_separate(client, auth, signup):
    child = add_member(client, auth)
    as_child = {**auth, "X-Person-Id": child}
    add_medicine(client, auth, "Mine")
    add_medicine(client, as_child, "Theirs")
    assert [item["name"] for item in client.get("/api/v1/medications", headers=as_child).json()] == ["Theirs"]
    assert client.get("/api/v1/profile", headers=as_child).json()["name"] == "Mia"
    assert [(dose["person"], dose["name"]) for dose in client.get("/api/v1/reminders", headers=auth).json()] == [(None, "Mine"), ("Mia", "Theirs")]
    stranger = {**signup("ravi@example.com"), "X-Person-Id": child}
    assert client.get("/api/v1/medications", headers=stranger).status_code == 404
    assert client.get("/api/v1/account/export", headers=auth).json()["family_records"][child]["medications"][0]["name"] == "Theirs"


def test_removing_a_family_member_or_account_removes_their_records(client, auth):
    child, other = add_member(client, auth), add_member(client, auth, "Leo")
    for person in (child, other):
        add_medicine(client, {**auth, "X-Person-Id": person})
    assert client.delete(f"/api/v1/family/{child}", headers=auth).status_code == 204
    assert client.get("/api/v1/profile", headers={**auth, "X-Person-Id": child}).status_code == 404
    assert child not in storage.medications and len(storage.medications[other]) == 1
    client.delete("/api/v1/account", headers=auth)
    saved = json.loads(storage.local_state_path.read_text(encoding="utf-8"))
    assert not saved["users"] and not saved["profiles"] and not any(saved["medications"].values())


def test_providers_see_only_people_who_share(client, auth, provider):
    medicine = add_medicine(client, auth)
    client.post("/api/v1/journal", headers=auth, json={"content": "A private thought here", "mood": "Calm"})
    me = client.get("/api/v1/auth/me", headers=auth).json()
    assert not me["is_provider"] and client.get("/api/v1/provider/patients", headers=auth).status_code == 403
    assert client.get("/api/v1/provider/patients", headers=provider).json() == []
    assert client.get(f"/api/v1/provider/patients/{me['id']}", headers=provider).status_code == 404

    client.put("/api/v1/sharing", headers=auth, json={"shared": True})
    stored = storage.medications[me["id"]][0]
    today = datetime.now(timezone.utc)
    storage.medications[me["id"]] = [stored.model_copy(update={"created_at": today - timedelta(days=5), "taken_dates": [(today - timedelta(days=1)).date()]})]
    assert client.get("/api/v1/provider/patients", headers=provider).json()[0]["adherence"] == 25
    detail = client.get(f"/api/v1/provider/patients/{me['id']}", headers=provider)
    assert detail.json()["medications"][0]["id"] == medicine["id"] and "private thought" not in detail.text

    client.put("/api/v1/sharing", headers=auth, json={"shared": False})
    assert client.get(f"/api/v1/provider/patients/{me['id']}", headers=provider).status_code == 404


def test_feedback_gets_a_reply(client, auth, provider):
    sent = client.post("/api/v1/feedback", headers=auth, json={"rating": 4, "topic": "care", "message": "Short waiting time"}).json()
    assert client.get("/api/v1/provider/feedback", headers=provider).json()[0]["sender"] == "Asha"
    assert client.put(f"/api/v1/provider/feedback/{sent['id']}/reply", headers=auth, json={"reply": "x"}).status_code == 403
    client.put(f"/api/v1/provider/feedback/{sent['id']}/reply", headers=provider, json={"reply": "Thank you"})
    assert client.get("/api/v1/feedback", headers=auth).json()[0]["reply"] == "Thank you"


@pytest.mark.parametrize("text, expected", [
    ("Morning - 10.00 a.m", "10:00"), ("Evening - 8.00 p.m", "20:00"), ("12.30 a.m", "00:30"), ("12 pm", "12:00"),
    ("21:30", "21:30"), ("After lunch", "After lunch"), ("25.00 p.m", "25.00 p.m"),
])
def test_old_times(text, expected):
    assert clock_time(text) == expected
