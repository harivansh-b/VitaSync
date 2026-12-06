import json
from datetime import datetime, timedelta, timezone

import httpx
import pytest

from app import storage
from app.models import HealthProfile, SymptomCheck
from app.services import chat, health, media

TODAY = datetime.now(timezone.utc).date()


def add_medicine(client, auth, **extra):
    return client.post("/api/v1/medications", headers=auth, json={"name": "Cetirizine", "time": "20:00", **extra})


def test_every_data_route_needs_a_session(client):
    for path in ("profile", "medications", "journal", "documents", "chat/history", "account/export"):
        assert client.get(f"/api/v1/{path}").status_code == 401


def test_login_survives_a_restart(client, auth):
    token = client.post("/api/v1/auth/login", json={"email": "ASHA@example.com", "password": "correct-horse"}).json()["access_token"]
    storage.tokens.clear()
    storage.load_state()
    assert client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"}).status_code == 200


def test_password_change_ends_other_sessions(client, auth):
    other = {"Authorization": "Bearer " + client.post("/api/v1/auth/login", json={"email": "asha@example.com", "password": "correct-horse"}).json()["access_token"]}
    wrong = {"current_password": "nope", "new_password": "new-password-1"}
    assert client.post("/api/v1/auth/password", headers=auth, json=wrong).status_code == 400
    assert client.post("/api/v1/auth/password", headers=auth, json={**wrong, "current_password": "correct-horse"}).status_code == 204
    assert client.get("/api/v1/auth/me", headers=auth).status_code == 200
    assert client.get("/api/v1/auth/me", headers=other).status_code == 401


def test_logout_ends_the_session(client, auth):
    assert client.post("/api/v1/auth/logout", headers=auth).status_code == 204
    assert client.get("/api/v1/auth/me", headers=auth).status_code == 401


def test_doses_are_recorded_per_day(client, auth):
    medicine = add_medicine(client, auth).json()
    url = f"/api/v1/medications/{medicine['id']}/doses"
    yesterday = str(TODAY - timedelta(days=1))
    client.put(url, headers=auth, json={"date": yesterday, "taken": True})
    assert client.put(url, headers=auth, json={"date": str(TODAY), "taken": True}).json()["taken_dates"] == [yesterday, str(TODAY)]
    assert client.put(url, headers=auth, json={"date": str(TODAY), "taken": False}).json()["taken_dates"] == [yesterday]
    assert client.put(url, headers=auth, json={"date": str(TODAY + timedelta(days=5)), "taken": True}).status_code == 422


def test_medicine_edit_and_validation(client, auth):
    medicine = add_medicine(client, auth, dosage="10 mg").json()
    url = f"/api/v1/medications/{medicine['id']}"
    edited = client.patch(url, headers=auth, json={"time": "07:30"}).json()
    assert (edited["time"], edited["dosage"], edited["name"]) == ("07:30", "10 mg", "Cetirizine")
    assert client.patch(url, headers=auth, json={"dosage": None}).json()["dosage"] is None
    bad = add_medicine(client, auth, time="25:99")
    assert bad.status_code == 422 and isinstance(bad.json()["detail"], str)


def test_people_cannot_touch_each_others_records(client, auth, signup):
    medicine = add_medicine(client, auth).json()
    stranger = signup("ravi@example.com")
    assert client.delete(f"/api/v1/medications/{medicine['id']}", headers=stranger).status_code == 404
    assert client.get("/api/v1/medications", headers=stranger).json() == []
    assert len(client.get("/api/v1/medications", headers=auth).json()) == 1


def test_journal_edit(client, auth):
    entry = client.post("/api/v1/journal", headers=auth, json={"content": "Slept well last night", "mood": "Calm"}).json()
    client.patch(f"/api/v1/journal/{entry['id']}", headers=auth, json={"content": "Slept badly last night"})
    saved = client.get("/api/v1/journal", headers=auth).json()[0]
    assert (saved["content"], saved["mood"]) == ("Slept badly last night", "Calm")


def test_a_client_cannot_attach_someone_elses_file(client, auth):
    body = {"name": "Bill", "document_type": "bill", "date": "2026-01-02", "amount": 10, "cloudinary_public_id": "vitasync/other/file"}
    document = client.post("/api/v1/documents", headers=auth, json=body).json()
    assert "cloudinary_public_id" not in document
    assert next(iter(storage.documents.values()))[0].cloudinary_public_id is None


def test_files_are_private_and_deleted_with_their_record(client, auth, signup, monkeypatch):
    deleted = []
    monkeypatch.setattr(media, "configured", lambda: True)
    monkeypatch.setattr(media, "upload", lambda file, user_id: {"cloudinary_public_id": "abc", "file_kind": "image", "file_format": "pdf", "file_url": None})
    monkeypatch.setattr(media, "link", lambda *where: "https://files.example/" + "/".join(where))
    monkeypatch.setattr(media, "delete", deleted.append)
    form = {"document_type": "bill", "date": "2026-01-02", "amount": "120.5"}
    files = {"file": ("bill.pdf", b"%PDF", "application/pdf")}
    assert client.post("/api/v1/documents/upload", headers=auth, data={**form, "date": "soon"}, files=files).status_code == 422
    assert client.post("/api/v1/documents/upload", headers=auth, data=form, files={"file": ("x.exe", b"MZ", "application/x-msdownload")}).status_code == 415
    document = client.post("/api/v1/documents/upload", headers=auth, data=form, files=files).json()
    assert document["has_file"] and document["amount"] == 120.5
    assert not {"file_url", "cloudinary_public_id", "file_kind"} & document.keys()
    saved = json.loads(storage.local_state_path.read_text(encoding="utf-8"))
    assert next(iter(saved["documents"].values()))[0]["cloudinary_public_id"] == "abc"
    assert client.get(f"/api/v1/documents/{document['id']}/file", headers=auth).json() == {"url": "https://files.example/abc/image/pdf"}
    assert client.get(f"/api/v1/documents/{document['id']}/file", headers=signup("ravi@example.com")).status_code == 404
    assert client.delete(f"/api/v1/documents/{document['id']}", headers=auth).status_code == 204
    assert deleted == ["abc"]


def test_failed_save_is_reported_and_undone(client, auth, monkeypatch):
    def broken():
        raise OSError("disk full")
    monkeypatch.setattr(storage, "_write_file", broken)
    assert add_medicine(client, auth).status_code == 503
    assert client.get("/api/v1/medications", headers=auth).json() == []


def test_export_then_delete_everything(client, auth, signup):
    signup("ravi@example.com")
    add_medicine(client, auth)
    assert client.get("/api/v1/account/export", headers=auth).json()["medications"][0]["name"] == "Cetirizine"
    assert client.delete("/api/v1/account", headers=auth).status_code == 204
    assert client.get("/api/v1/auth/me", headers=auth).status_code == 401
    saved = json.loads(storage.local_state_path.read_text(encoding="utf-8"))
    assert [user["email"] for user in saved["users"].values()] == ["ravi@example.com"]
    assert not any(saved["medications"].values())


@pytest.mark.parametrize("message, expected", [
    ("I have chest pain", chat.EMERGENCY_REPLY),
    ("i can’t breathe properly", chat.EMERGENCY_REPLY),
    ("I want to die", chat.CRISIS_REPLY),
    ("How can I sleep better?", None),
])
def test_safety_replies(message, expected):
    assert chat.safety_reply(message) == expected


def test_retired_model_falls_back_and_history_is_sent(client, auth, monkeypatch):
    calls = []

    def groq(request):
        body = json.loads(request.content)
        calls.append(body)
        if body["model"] == "retired":
            return httpx.Response(404, json={"error": {"message": "no such model"}})
        return httpx.Response(200, json={"choices": [{"message": {"content": "Try a regular bedtime."}}]})

    real = httpx.AsyncClient
    monkeypatch.setenv("GROQ_API_KEY", "test")
    monkeypatch.setenv("GROQ_MODEL", "retired")
    monkeypatch.setattr(chat.httpx, "AsyncClient", lambda **kwargs: real(transport=httpx.MockTransport(groq), **kwargs))
    client.put("/api/v1/profile", headers=auth, json={"name": "Asha", "allergies": ["Penicillin"]})
    assert client.post("/api/v1/chat", headers=auth, json={"message": "How do I sleep better?"}).json()["reply"] == "Try a regular bedtime."
    client.post("/api/v1/chat", headers=auth, json={"message": "Anything else?", "language": "Tamil"})
    last = calls[-1]["messages"]
    assert "Penicillin" in last[0]["content"] and "Tamil" in last[0]["content"]
    assert [item["role"] for item in last] == ["system", "user", "assistant", "user"]
    assert len(client.get("/api/v1/chat/history", headers=auth).json()) == 4
    client.delete("/api/v1/chat/history", headers=auth)
    assert client.get("/api/v1/chat/history", headers=auth).json() == []


def test_chat_says_when_the_assistant_is_offline(client, auth):
    assert client.post("/api/v1/chat", headers=auth, json={"message": "How do I sleep better?"}).json()["source"] == "offline"
    assert client.get("/api/v1/chat/history", headers=auth).json() == []


@pytest.mark.parametrize("change, level", [
    ({"warning_signs": ["breathing"], "severity": 1}, "emergency"),
    ({"warning_signs": ["high_fever"], "severity": 2}, "today"),
    ({"severity": 9}, "today"),
    ({"severity": 5}, "soon"),
    ({"duration": "longer"}, "soon"),
    ({}, "self_care"),
])
def test_triage(change, level):
    assert health.triage(SymptomCheck(**{"symptom": "headache", "duration": "today", "severity": 2, **change})).level == level


def test_symptom_text_can_raise_an_emergency(client, auth):
    body = {"symptom": "bad chest pain", "duration": "today", "severity": 2}
    assert client.post("/api/v1/symptoms/check", headers=auth, json=body).json()["level"] == "emergency"


def test_score_needs_vitals_and_explains_itself():
    assert health.score(HealthProfile(name="A")).score is None
    assert health.score(HealthProfile(heart_rate=72, blood_pressure="118/76")).score == 100
    result = health.score(HealthProfile(blood_pressure="150/95"))
    assert result.score == 85 and "130/80" in result.notes[0]
