import os
import tempfile
from pathlib import Path

# Set before the app is imported: .env.local never overrides a variable that already exists,
# so tests cannot reach the real database, model or file store.
for name in ("MONGODB_URI", "GROQ_API_KEY", "CLERK_JWT_KEY", "CLERK_JWKS_URL", "CLERK_ISSUER", "CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET", "REQUIRE_MONGODB", "PROVIDER_ACCOUNT_IDS"):
    os.environ[name] = ""
os.environ["VITASYNC_STATE_FILE"] = str(Path(tempfile.mkdtemp()) / "state.json")

import pytest
from fastapi.testclient import TestClient

from app import storage
from app.main import app


@pytest.fixture
def client():
    for memory in (storage.users, storage.passwords, storage.tokens, storage.profiles, *(entry[0] for entry in storage.LISTS.values())):
        memory.clear()
    return TestClient(app)


@pytest.fixture
def signup(client):
    def create(email="asha@example.com"):
        response = client.post("/api/v1/auth/register", json={"username": "Asha", "email": email, "password": "correct-horse"})
        assert response.status_code == 201, response.text
        return {"Authorization": f"Bearer {response.json()['access_token']}"}
    return create


@pytest.fixture
def auth(signup):
    return signup()
