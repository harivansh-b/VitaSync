from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path
from secrets import token_urlsafe
import os

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, File, Form, HTTPException, Response, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import jwt
from jwt import PyJWKClient

load_dotenv(Path(__file__).resolve().parents[1] / ".env.local")
load_dotenv(Path(__file__).resolve().parents[1] / ".env")

from .models import (
    AuthResponse, ChatRequest, ChatResponse, Document, DocumentCreate, HealthProfile,
    HealthScore, JournalCreate, JournalEntry, LoginRequest, Medication, MedicationCreate,
    MedicationUpdate, User, UserCreate,
)
from .security import hash_password, verify_password
from . import storage
from .services.chat import answer
from .services import media


app = FastAPI(
    title="VitaSync API",
    version="0.2.0",
    description="Personalized AI health assistant API with MongoDB persistence.",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in os.getenv("CORS_ORIGINS", "*").split(",") if origin.strip()],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer(auto_error=False)
clerk_jwks = PyJWKClient(os.getenv("CLERK_JWKS_URL", "https://api.clerk.com/v1/jwks"))


def now() -> datetime:
    return datetime.now(timezone.utc)


def current_user(credentials: HTTPAuthorizationCredentials | None = Depends(security)) -> User:
    if not credentials or credentials.scheme.lower() != "bearer":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required")
    if os.getenv("CLERK_JWT_KEY") or os.getenv("CLERK_JWKS_URL") or os.getenv("CLERK_ISSUER"):
        try:
            verification_key = os.getenv("CLERK_JWT_KEY")
            if not verification_key:
                verification_key = clerk_jwks.get_signing_key_from_jwt(credentials.credentials).key
            claims = jwt.decode(
                credentials.credentials,
                verification_key.replace("\\n", "\n"),
                algorithms=["RS256"],
                issuer=os.getenv("CLERK_ISSUER") or None,
                options={"verify_aud": False},
            )
            user_id = str(claims["sub"])
            if user_id not in storage.users:
                user = User(id=user_id, username=claims.get("username") or claims.get("name") or user_id[:16], email=claims.get("email") or f"{user_id}@clerk.local", created_at=now())
                storage.users[user_id] = user.model_dump()
                storage.profiles[user_id] = HealthProfile(name=user.username)
                storage.medications[user_id] = []
                storage.journals[user_id] = []
                storage.documents[user_id] = []
                storage.persist_state()
            return User.model_validate(storage.users[user_id])
        except (jwt.PyJWTError, KeyError, ValueError) as error:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid Clerk session") from error
    user_id = storage.tokens.get(credentials.credentials)
    if not user_id or user_id not in storage.users:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid access token")
    return User.model_validate(storage.users[user_id])


@app.get("/health", tags=["system"])
def health() -> dict[str, str | bool]:
    return {
        "status": "ok",
        "service": "vitasync-api",
        "storage": "mongodb" if storage.mongo_collection is not None else "local-fallback",
        "mongodb_configured": bool(os.getenv("MONGODB_URI")),
        "groq_configured": bool(os.getenv("GROQ_API_KEY")),
        "clerk_configured": bool(os.getenv("CLERK_JWT_KEY") or os.getenv("CLERK_JWKS_URL") or os.getenv("CLERK_ISSUER")),
        "cloudinary_configured": media.configured(),
    }


@app.post("/api/v1/auth/register", response_model=AuthResponse, status_code=201, tags=["auth"])
def register(payload: UserCreate) -> AuthResponse:
    if any(user["email"].lower() == payload.email.lower() for user in storage.users.values()):
        raise HTTPException(status_code=409, detail="Email is already registered")
    user_id = token_urlsafe(16)
    user = User(id=user_id, username=payload.username.strip(), email=payload.email, created_at=now())
    storage.users[user_id] = user.model_dump()
    storage.passwords[user_id] = hash_password(payload.password)
    token = token_urlsafe(32)
    storage.tokens[token] = user_id
    storage.profiles[user_id] = HealthProfile(name=user.username)
    storage.medications[user_id] = []
    storage.journals[user_id] = []
    storage.documents[user_id] = []
    storage.persist_state()
    return AuthResponse(access_token=token, user=user)


@app.post("/api/v1/auth/login", response_model=AuthResponse, tags=["auth"])
def login(payload: LoginRequest) -> AuthResponse:
    match = next((user for user in storage.users.values() if user["email"].lower() == payload.email.lower()), None)
    if not match or not verify_password(payload.password, storage.passwords.get(match["id"], "")):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = token_urlsafe(32)
    storage.tokens[token] = match["id"]
    return AuthResponse(access_token=token, user=User.model_validate(match))


@app.get("/api/v1/auth/me", response_model=User, tags=["auth"])
def me(user: User = Depends(current_user)) -> User:
    return user


@app.get("/api/v1/profile", response_model=HealthProfile, tags=["profile"])
def get_profile(user: User = Depends(current_user)) -> HealthProfile:
    return storage.profiles[user.id]


@app.put("/api/v1/profile", response_model=HealthProfile, tags=["profile"])
def update_profile(profile: HealthProfile, user: User = Depends(current_user)) -> HealthProfile:
    storage.profiles[user.id] = profile
    storage.persist_state()
    return profile


@app.get("/api/v1/profile/score", response_model=HealthScore, tags=["profile"])
def profile_score(user: User = Depends(current_user)) -> HealthScore:
    profile = storage.profiles[user.id]
    score = 100
    if profile.heart_rate is not None and not 60 <= profile.heart_rate <= 100:
        score -= 10
    if profile.blood_oxygen is not None and profile.blood_oxygen < 95:
        score -= 15
    if profile.temperature_f is not None and not 97 <= profile.temperature_f <= 99:
        score -= 10
    score = max(score, 0)
    label = "Excellent" if score >= 90 else "Good" if score >= 80 else "Fair" if score >= 70 else "Needs Attention"
    return HealthScore(score=score, status=label)


@app.get("/api/v1/medications", response_model=list[Medication], tags=["medications"])
def list_medications(user: User = Depends(current_user)) -> list[Medication]:
    return storage.medications[user.id]


@app.post("/api/v1/medications", response_model=Medication, status_code=201, tags=["medications"])
def create_medication(payload: MedicationCreate, user: User = Depends(current_user)) -> Medication:
    item = Medication(id=token_urlsafe(12), created_at=now(), **payload.model_dump())
    storage.medications[user.id].append(item)
    storage.persist_state()
    return item


@app.patch("/api/v1/medications/{medication_id}", response_model=Medication, tags=["medications"])
def update_medication(medication_id: str, payload: MedicationUpdate, user: User = Depends(current_user)) -> Medication:
    for index, item in enumerate(storage.medications[user.id]):
        if item.id == medication_id:
            updated = item.model_copy(update=payload.model_dump())
            storage.medications[user.id][index] = updated
            storage.persist_state()
            return updated
    raise HTTPException(status_code=404, detail="Medication not found")


@app.delete("/api/v1/medications/{medication_id}", status_code=204, response_model=None, tags=["medications"])
def delete_medication(medication_id: str, user: User = Depends(current_user)) -> Response:
    before = len(storage.medications[user.id])
    storage.medications[user.id] = [item for item in storage.medications[user.id] if item.id != medication_id]
    if len(storage.medications[user.id]) == before:
        raise HTTPException(status_code=404, detail="Medication not found")
    storage.persist_state()
    return Response(status_code=204)


@app.get("/api/v1/journal", response_model=list[JournalEntry], tags=["journal"])
def list_journal(user: User = Depends(current_user)) -> list[JournalEntry]:
    return sorted(storage.journals[user.id], key=lambda item: item.created_at, reverse=True)


@app.post("/api/v1/journal", response_model=JournalEntry, status_code=201, tags=["journal"])
def create_journal(payload: JournalCreate, user: User = Depends(current_user)) -> JournalEntry:
    item = JournalEntry(id=token_urlsafe(12), created_at=now(), **payload.model_dump())
    storage.journals[user.id].append(item)
    storage.persist_state()
    return item


@app.delete("/api/v1/journal/{entry_id}", status_code=204, response_model=None, tags=["journal"])
def delete_journal(entry_id: str, user: User = Depends(current_user)) -> Response:
    before = len(storage.journals[user.id])
    storage.journals[user.id] = [entry for entry in storage.journals[user.id] if entry.id != entry_id]
    if len(storage.journals[user.id]) == before:
        raise HTTPException(status_code=404, detail="Journal entry not found")
    storage.persist_state()
    return Response(status_code=204)


@app.get("/api/v1/documents", response_model=list[Document], tags=["documents"])
def list_documents(document_type: str | None = None, user: User = Depends(current_user)) -> list[Document]:
    result = storage.documents[user.id]
    if document_type:
        result = [item for item in result if item.document_type == document_type]
    return sorted(result, key=lambda item: item.date, reverse=True)


@app.post("/api/v1/documents", response_model=Document, status_code=201, tags=["documents"])
def create_document(payload: DocumentCreate, user: User = Depends(current_user)) -> Document:
    item = Document(id=token_urlsafe(12), created_at=now(), **payload.model_dump())
    storage.documents[user.id].append(item)
    storage.persist_state()
    return item


@app.post("/api/v1/documents/upload", response_model=Document, status_code=201, tags=["documents"])
async def upload_document(
    file: UploadFile = File(...),
    document_type: str = Form(...),
    date: str = Form(...),
    name: str | None = Form(default=None),
    amount: float | None = Form(default=None),
    doctor: str | None = Form(default=None),
    notes: str | None = Form(default=None),
    user: User = Depends(current_user),
) -> Document:
    if document_type not in {"bill", "consultation"}:
        raise HTTPException(status_code=422, detail="document_type must be bill or consultation")
    if not media.configured():
        raise HTTPException(status_code=503, detail="Cloudinary is not configured")
    try:
        uploaded = media.upload(file.file, filename=file.filename or "document", user_id=user.id)
        payload = DocumentCreate(name=name or file.filename or "Health document", document_type=document_type, date=date, amount=amount, doctor=doctor, notes=notes, file_url=uploaded["url"], cloudinary_public_id=uploaded["public_id"])
        item = Document(id=token_urlsafe(12), created_at=now(), **payload.model_dump())
        storage.documents[user.id].append(item)
        storage.persist_state()
        return item
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(status_code=502, detail="Cloudinary upload failed") from error


@app.delete("/api/v1/documents/{document_id}", status_code=204, response_model=None, tags=["documents"])
def delete_document(document_id: str, user: User = Depends(current_user)) -> Response:
    removed = next((item for item in storage.documents[user.id] if item.id == document_id), None)
    before = len(storage.documents[user.id])
    storage.documents[user.id] = [item for item in storage.documents[user.id] if item.id != document_id]
    if len(storage.documents[user.id]) == before:
        raise HTTPException(status_code=404, detail="Document not found")
    if removed and removed.cloudinary_public_id:
        try:
            media.delete(removed.cloudinary_public_id)
        except Exception:
            pass
    storage.persist_state()
    return Response(status_code=204)


@app.post("/api/v1/chat", response_model=ChatResponse, tags=["chat"])
async def chat(payload: ChatRequest, user: User = Depends(current_user)) -> ChatResponse:
    return await answer(payload.message, user)
