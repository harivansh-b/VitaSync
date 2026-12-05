from __future__ import annotations

from datetime import datetime, timedelta, timezone
import logging
from pathlib import Path
from secrets import token_urlsafe
import os

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, Request, Response, UploadFile, status
from fastapi.concurrency import run_in_threadpool
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import httpx
import jwt
from jwt import PyJWKClient
from pydantic import ValidationError

load_dotenv(Path(__file__).resolve().parents[1] / ".env.local")
load_dotenv(Path(__file__).resolve().parents[1] / ".env")

from .models import (
    AuthResponse, ChatMessage, ChatRequest, ChatResponse, Document, DocumentCreate, Dose, DoseUpdate, FamilyMember,
    FamilyMemberCreate, Feedback, FeedbackCreate, FeedbackReply, FileLink, HealthProfile, HealthScore, JournalCreate,
    JournalEntry, JournalUpdate, Language, LoginRequest, Me, Medication, MedicationCreate, MedicationUpdate,
    PasswordChange, PatientDetail, PatientSummary, ProviderFeedback, Sharing, SharingConsent, SymptomCheck,
    SymptomResult, Transcript, User, UserCreate,
)
from .security import hash_password, verify_password
from . import storage
from .services import chat as assistant, health as rules, media

log = logging.getLogger("vitasync")
MAX_UPLOAD_BYTES = 10 * 1024 * 1024
UPLOAD_TYPES = {"application/pdf", "image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"}
KEPT_DOSE_DAYS = 90
MAX_FAMILY = 10


app = FastAPI(
    title="VitaSync API",
    version="0.4.0",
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
clerk_jwks = PyJWKClient(os.getenv("CLERK_JWKS_URL") or "https://api.clerk.com/v1/jwks")


@app.exception_handler(storage.StorageError)
def storage_failed(_: Request, error: storage.StorageError) -> JSONResponse:
    return JSONResponse(status_code=503, content={"detail": f"{error}. Please try again."})


@app.exception_handler(RequestValidationError)
def invalid_request(_: Request, error: RequestValidationError) -> JSONResponse:
    """One readable sentence, without echoing the submitted values back."""
    first = error.errors()[0]
    field = str(first["loc"][-1]).replace("_", " ")
    return JSONResponse(status_code=422, content={"detail": f"Check {field}: {first['msg'].lower()}"})


def clerk_enabled() -> bool:
    return bool(os.getenv("CLERK_JWT_KEY") or os.getenv("CLERK_JWKS_URL") or os.getenv("CLERK_ISSUER"))


def require_local_auth() -> None:
    if clerk_enabled():
        raise HTTPException(status_code=404, detail="Sign-in is handled by Clerk")


def now() -> datetime:
    return datetime.now(timezone.utc)


def current_user(credentials: HTTPAuthorizationCredentials | None = Depends(security)) -> User:
    if not credentials or credentials.scheme.lower() != "bearer":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required")
    if clerk_enabled():
        try:
            pasted_key = os.getenv("CLERK_JWT_KEY")
            verification_key = pasted_key.replace("\\n", "\n") if pasted_key else clerk_jwks.get_signing_key_from_jwt(credentials.credentials).key
            claims = jwt.decode(
                credentials.credentials,
                verification_key,
                algorithms=["RS256"],
                issuer=os.getenv("CLERK_ISSUER") or None,
                options={"verify_aud": False},
                leeway=10,  # a session token is checked seconds after it is issued, so clocks may disagree
            )
            user_id = str(claims["sub"])
            if user_id not in storage.users:
                user = User(id=user_id, username=claims.get("username") or claims.get("name") or user_id[:16], email=claims.get("email"), created_at=now())
                # Clerk ids look like "user_2ab…", so leave the name blank rather than greet someone by one.
                known_name = claims.get("name") or claims.get("username") or ""
                storage.save_account(user.model_dump(exclude_none=True), profile=HealthProfile(name=known_name[:80]))
            return User.model_validate(storage.users[user_id])
        except jwt.PyJWKClientConnectionError as error:
            # Not the visitor's fault, and a 401 would sign them out.
            raise HTTPException(status_code=503, detail="Sign-in could not be checked. Please try again.") from error
        except (jwt.PyJWTError, KeyError, ValueError) as error:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid Clerk session") from error
    user_id = storage.tokens.get(credentials.credentials)
    if not user_id or user_id not in storage.users:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid access token")
    return User.model_validate(storage.users[user_id])


def current_person(user: User = Depends(current_user), person_id: str | None = Header(default=None, alias="X-Person-Id")) -> User:
    """Whose records this request is about: the account holder, or a family member they added."""
    if person_id in (None, "", user.id):
        return user
    member = storage.find("family", user.id, person_id)
    if member is None:
        raise HTTPException(status_code=404, detail="That family member was not found")
    return user.model_copy(update={"id": member.id, "username": member.name})


def is_provider(user: User) -> bool:
    """Named by account id. An email would not do: built-in accounts never prove they own theirs."""
    return user.id in {entry.strip() for entry in os.getenv("PROVIDER_ACCOUNT_IDS", "").split(",") if entry.strip()}


def current_provider(user: User = Depends(current_user)) -> User:
    if not is_provider(user):
        raise HTTPException(status_code=403, detail="This area is for healthcare providers")
    return user


@app.get("/health", tags=["system"])
def health() -> dict[str, str | bool]:
    return {
        "status": "ok",
        "service": "vitasync-api",
        "storage": "mongodb" if storage.using_mongo() else "local-fallback",
        "mongodb_configured": bool(os.getenv("MONGODB_URI")),
        "groq_configured": bool(os.getenv("GROQ_API_KEY")),
        "clerk_configured": clerk_enabled(),
        "cloudinary_configured": media.configured(),
    }


# --- account -----------------------------------------------------------------

@app.post("/api/v1/auth/register", response_model=AuthResponse, status_code=201, tags=["auth"], dependencies=[Depends(require_local_auth)])
def register(payload: UserCreate) -> AuthResponse:
    if any(user.get("email", "").lower() == payload.email.lower() for user in storage.users.values()):
        raise HTTPException(status_code=409, detail="Email is already registered")
    user = User(id=token_urlsafe(16), username=payload.username.strip(), email=payload.email, created_at=now())
    storage.save_account(user.model_dump(), password=hash_password(payload.password), profile=HealthProfile(name=user.username))
    token = token_urlsafe(32)
    storage.save_session(token, user.id)
    return AuthResponse(access_token=token, user=user)


@app.post("/api/v1/auth/login", response_model=AuthResponse, tags=["auth"], dependencies=[Depends(require_local_auth)])
def login(payload: LoginRequest) -> AuthResponse:
    match = next((user for user in storage.users.values() if user.get("email", "").lower() == payload.email.lower()), None)
    if not match or not verify_password(payload.password, storage.passwords.get(match["id"], "")):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = token_urlsafe(32)
    storage.save_session(token, match["id"])
    return AuthResponse(access_token=token, user=User.model_validate(match))


@app.post("/api/v1/auth/logout", status_code=204, response_model=None, tags=["auth"], dependencies=[Depends(require_local_auth)])
def logout(user: User = Depends(current_user), credentials: HTTPAuthorizationCredentials = Depends(security)) -> Response:
    storage.drop_sessions(user.id, only=credentials.credentials)
    return Response(status_code=204)


@app.post("/api/v1/auth/password", status_code=204, response_model=None, tags=["auth"], dependencies=[Depends(require_local_auth)])
def change_password(payload: PasswordChange, user: User = Depends(current_user), credentials: HTTPAuthorizationCredentials = Depends(security)) -> Response:
    if not verify_password(payload.current_password, storage.passwords.get(user.id, "")):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    storage.save_account(storage.users[user.id], password=hash_password(payload.new_password))
    storage.drop_sessions(user.id, keep=credentials.credentials)
    return Response(status_code=204)


@app.get("/api/v1/auth/me", response_model=Me, tags=["auth"])
def me(user: User = Depends(current_user)) -> Me:
    return Me(**user.model_dump(), is_provider=is_provider(user))


@app.get("/api/v1/account/export", tags=["account"])
def export_account(user: User = Depends(current_user)) -> dict[str, object]:
    return {
        "exported_at": now(),
        "user": user,
        **_everything(user.id),
        "family_records": {member.id: {"name": member.name, **_everything(member.id)} for member in storage.items("family", user.id)},
    }


def _everything(person: str) -> dict[str, object]:
    return {"profile": _profile(person), **{name: storage.items(name, person) for name in storage.LISTS}}


def _profile(person: str) -> HealthProfile:
    return storage.profiles.get(person) or HealthProfile()


@app.delete("/api/v1/account", status_code=204, response_model=None, tags=["account"])
def delete_account(user: User = Depends(current_user)) -> Response:
    for person in [*(member.id for member in storage.items("family", user.id)), user.id]:
        _delete_person(person)
    return Response(status_code=204)


def _delete_person(person: str) -> None:
    # Files first: once the records are gone nothing remembers which files to delete.
    for item in storage.items("documents", person):
        if item.cloudinary_public_id:
            _delete_file(item.cloudinary_public_id)
    storage.delete_account(person)


def _delete_file(public_id: str) -> None:
    try:
        media.delete(public_id)
    except Exception as error:
        log.exception("Could not delete a stored file")
        raise HTTPException(status_code=502, detail="The stored file could not be deleted. Nothing else was removed; please try again.") from error


# --- family ------------------------------------------------------------------

@app.get("/api/v1/family", response_model=list[FamilyMember], tags=["family"])
def list_family(user: User = Depends(current_user)) -> list[FamilyMember]:
    return storage.items("family", user.id)


@app.post("/api/v1/family", response_model=FamilyMember, status_code=201, tags=["family"])
def add_family_member(payload: FamilyMemberCreate, user: User = Depends(current_user)) -> FamilyMember:
    if len(storage.items("family", user.id)) >= MAX_FAMILY:
        raise HTTPException(status_code=409, detail=f"You can add up to {MAX_FAMILY} people")
    member = FamilyMember(id=token_urlsafe(16), created_at=now(), **payload.model_dump())
    storage.put("family", user.id, member)
    storage.save_profile(member.id, HealthProfile(name=member.name))
    return member


@app.patch("/api/v1/family/{member_id}", response_model=FamilyMember, tags=["family"])
def update_family_member(member_id: str, payload: FamilyMemberCreate, user: User = Depends(current_user)) -> FamilyMember:
    updated = _owned("family", user.id, member_id, "Family member").model_copy(update=payload.model_dump())
    storage.put("family", user.id, updated)
    storage.save_profile(member_id, _profile(member_id).model_copy(update={"name": updated.name}))
    return updated


@app.delete("/api/v1/family/{member_id}", status_code=204, response_model=None, tags=["family"])
def remove_family_member(member_id: str, user: User = Depends(current_user)) -> Response:
    _owned("family", user.id, member_id, "Family member")
    _delete_person(member_id)
    storage.remove("family", user.id, member_id)
    return Response(status_code=204)


@app.get("/api/v1/reminders", response_model=list[Dose], tags=["medications"])
def list_reminders(user: User = Depends(current_user)) -> list[Dose]:
    """Every dose for everyone on the account, so switching person never drops someone's reminders."""
    people = [(None, user.id), *((member.name, member.id) for member in storage.items("family", user.id))]
    return [Dose(person=name, **item.model_dump(include={"name", "dosage", "time"})) for name, person in people for item in storage.items("medications", person)]


# --- profile -----------------------------------------------------------------

@app.get("/api/v1/profile", response_model=HealthProfile, tags=["profile"])
def get_profile(user: User = Depends(current_person)) -> HealthProfile:
    return _profile(user.id)


@app.put("/api/v1/profile", response_model=HealthProfile, tags=["profile"])
def update_profile(profile: HealthProfile, user: User = Depends(current_person)) -> HealthProfile:
    storage.save_profile(user.id, profile)
    return profile


@app.get("/api/v1/profile/score", response_model=HealthScore, tags=["profile"])
def profile_score(user: User = Depends(current_person)) -> HealthScore:
    return rules.score(_profile(user.id))


# --- medications -------------------------------------------------------------

def _owned(name: str, user_id: str, item_id: str, label: str):
    item = storage.find(name, user_id, item_id)
    if item is None:
        raise HTTPException(status_code=404, detail=f"{label} not found")
    return item


@app.get("/api/v1/medications", response_model=list[Medication], tags=["medications"])
def list_medications(user: User = Depends(current_person)) -> list[Medication]:
    return sorted(storage.items("medications", user.id), key=lambda item: item.time)


@app.post("/api/v1/medications", response_model=Medication, status_code=201, tags=["medications"])
def create_medication(payload: MedicationCreate, user: User = Depends(current_person)) -> Medication:
    item = Medication(id=token_urlsafe(12), created_at=now(), **payload.model_dump())
    storage.put("medications", user.id, item)
    return item


@app.patch("/api/v1/medications/{medication_id}", response_model=Medication, tags=["medications"])
def update_medication(medication_id: str, payload: MedicationUpdate, user: User = Depends(current_person)) -> Medication:
    item = _owned("medications", user.id, medication_id, "Medication")
    changes = {key: value for key, value in payload.model_dump(exclude_unset=True).items() if value is not None or key == "dosage"}
    updated = item.model_copy(update=changes)
    storage.put("medications", user.id, updated)
    return updated


@app.put("/api/v1/medications/{medication_id}/doses", response_model=Medication, tags=["medications"])
def record_dose(medication_id: str, payload: DoseUpdate, user: User = Depends(current_person)) -> Medication:
    today = now().date()
    # One day of slack covers every time zone.
    if not today - timedelta(days=KEPT_DOSE_DAYS) <= payload.date <= today + timedelta(days=1):
        raise HTTPException(status_code=422, detail="That date can't be recorded")
    item = _owned("medications", user.id, medication_id, "Medication")
    dates = {day for day in item.taken_dates if day >= today - timedelta(days=KEPT_DOSE_DAYS)}
    dates.add(payload.date) if payload.taken else dates.discard(payload.date)
    updated = item.model_copy(update={"taken_dates": sorted(dates)})
    storage.put("medications", user.id, updated)
    return updated


@app.delete("/api/v1/medications/{medication_id}", status_code=204, response_model=None, tags=["medications"])
def delete_medication(medication_id: str, user: User = Depends(current_person)) -> Response:
    _owned("medications", user.id, medication_id, "Medication")
    storage.remove("medications", user.id, medication_id)
    return Response(status_code=204)


# --- journal -----------------------------------------------------------------

@app.get("/api/v1/journal", response_model=list[JournalEntry], tags=["journal"])
def list_journal(user: User = Depends(current_person)) -> list[JournalEntry]:
    return sorted(storage.items("journals", user.id), key=lambda item: item.created_at, reverse=True)


@app.post("/api/v1/journal", response_model=JournalEntry, status_code=201, tags=["journal"])
def create_journal(payload: JournalCreate, user: User = Depends(current_person)) -> JournalEntry:
    item = JournalEntry(id=token_urlsafe(12), created_at=now(), **payload.model_dump())
    storage.put("journals", user.id, item)
    return item


@app.patch("/api/v1/journal/{entry_id}", response_model=JournalEntry, tags=["journal"])
def update_journal(entry_id: str, payload: JournalUpdate, user: User = Depends(current_person)) -> JournalEntry:
    item = _owned("journals", user.id, entry_id, "Journal entry")
    updated = item.model_copy(update=payload.model_dump(exclude_none=True))
    storage.put("journals", user.id, updated)
    return updated


@app.delete("/api/v1/journal/{entry_id}", status_code=204, response_model=None, tags=["journal"])
def delete_journal(entry_id: str, user: User = Depends(current_person)) -> Response:
    _owned("journals", user.id, entry_id, "Journal entry")
    storage.remove("journals", user.id, entry_id)
    return Response(status_code=204)


# --- documents ---------------------------------------------------------------

@app.get("/api/v1/documents", response_model=list[Document], tags=["documents"])
def list_documents(document_type: str | None = None, user: User = Depends(current_person)) -> list[Document]:
    found = [item for item in storage.items("documents", user.id) if document_type in (None, item.document_type)]
    return sorted(found, key=lambda item: (item.date, item.created_at), reverse=True)


@app.post("/api/v1/documents", response_model=Document, status_code=201, tags=["documents"])
def create_document(payload: DocumentCreate, user: User = Depends(current_person)) -> Document:
    item = Document(id=token_urlsafe(12), created_at=now(), **payload.model_dump())
    storage.put("documents", user.id, item)
    return item


@app.post("/api/v1/documents/upload", response_model=Document, status_code=201, tags=["documents"])
def upload_document(
    file: UploadFile = File(...),
    document_type: str = Form(...),
    date: str = Form(...),
    name: str | None = Form(default=None),
    amount: float | None = Form(default=None),
    doctor: str | None = Form(default=None),
    notes: str | None = Form(default=None),
    user: User = Depends(current_person),
) -> Document:
    if not media.configured():
        raise HTTPException(status_code=503, detail="File storage is not set up. Save the record without a file.")
    if file.content_type not in UPLOAD_TYPES:
        raise HTTPException(status_code=415, detail="Choose a PDF or an image")
    if (file.size or 0) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Choose a file smaller than 10 MB")
    # Validate before uploading, so a bad field never leaves an orphaned file behind.
    try:
        details = DocumentCreate(name=name or file.filename or "Health document", document_type=document_type, date=date, amount=amount, doctor=doctor, notes=notes)
    except ValidationError as error:
        raise RequestValidationError(error.errors()) from error
    try:
        location = media.upload(file.file, user_id=user.id)
    except Exception as error:
        log.exception("Upload failed")
        raise HTTPException(status_code=502, detail="The file could not be uploaded. Please try again.") from error
    item = Document(id=token_urlsafe(12), created_at=now(), **location, **details.model_dump())
    try:
        storage.put("documents", user.id, item)
    except storage.StorageError:
        try:
            media.delete(item.cloudinary_public_id)
        except Exception:
            log.exception("Could not clean up an uploaded file")
        raise
    return item


@app.get("/api/v1/documents/{document_id}/file", response_model=FileLink, tags=["documents"])
def document_file(document_id: str, user: User = Depends(current_person)) -> FileLink:
    item = _owned("documents", user.id, document_id, "Document")
    if item.cloudinary_public_id and item.file_kind:
        return FileLink(url=media.link(item.cloudinary_public_id, item.file_kind, item.file_format))
    if item.file_url:
        return FileLink(url=item.file_url)
    raise HTTPException(status_code=404, detail="This record has no file")


@app.delete("/api/v1/documents/{document_id}", status_code=204, response_model=None, tags=["documents"])
def delete_document(document_id: str, user: User = Depends(current_person)) -> Response:
    item = _owned("documents", user.id, document_id, "Document")
    if item.cloudinary_public_id:
        _delete_file(item.cloudinary_public_id)
    storage.remove("documents", user.id, document_id)
    return Response(status_code=204)


# --- assistant ---------------------------------------------------------------

@app.get("/api/v1/chat/history", response_model=list[ChatMessage], tags=["chat"])
def chat_history(user: User = Depends(current_person)) -> list[ChatMessage]:
    return storage.items("chats", user.id)[-100:]


@app.delete("/api/v1/chat/history", status_code=204, response_model=None, tags=["chat"])
def clear_chat(user: User = Depends(current_person)) -> Response:
    storage.clear("chats", user.id)
    return Response(status_code=204)


@app.post("/api/v1/chat", response_model=ChatResponse, tags=["chat"])
async def chat(payload: ChatRequest, user: User = Depends(current_person)) -> ChatResponse:
    asked_at = now()
    result = await assistant.answer(payload.message, user, storage.items("chats", user.id), payload.language)
    if result.source == "model":
        try:
            for role, content, at in (("user", payload.message, asked_at), ("assistant", result.reply, now())):
                message = ChatMessage(id=token_urlsafe(12), role=role, content=content, created_at=at)
                await run_in_threadpool(storage.put, "chats", user.id, message)
        except storage.StorageError:
            log.warning("A chat reply was sent but not saved")  # the answer matters more than its history
    return result


@app.post("/api/v1/chat/transcribe", response_model=Transcript, tags=["chat"])
async def transcribe(file: UploadFile = File(...), language: Language = Form(default="English"), _: User = Depends(current_person)) -> Transcript:
    if not os.getenv("GROQ_API_KEY"):
        raise HTTPException(status_code=503, detail="Voice input is not set up on the server")
    if (file.size or 0) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="That recording is too long")
    try:
        text = await assistant.transcribe(await file.read(), file.filename or "voice.m4a", file.content_type or "audio/m4a", language)
    except (httpx.HTTPError, KeyError, ValueError) as error:
        log.exception("Transcription failed")
        raise HTTPException(status_code=502, detail="Could not transcribe that. Please try again.") from error
    return Transcript(text=text)


@app.post("/api/v1/symptoms/check", response_model=SymptomResult, tags=["symptoms"])
async def check_symptom(payload: SymptomCheck, user: User = Depends(current_person)) -> SymptomResult:
    if assistant.safety_reply(payload.symptom):
        urgent = rules.triage(payload.model_copy(update={"warning_signs": ["chest_pain"]}))
        return urgent.model_copy(update={"advice": assistant.safety_reply(payload.symptom)})
    result = rules.triage(payload)
    if result.level != "emergency":
        result.summary = await assistant.explain_symptom(payload, result.level, user)
    return result


# --- feedback and sharing ----------------------------------------------------

@app.get("/api/v1/feedback", response_model=list[Feedback], tags=["feedback"])
def list_feedback(user: User = Depends(current_user)) -> list[Feedback]:
    return storage.items("feedback", user.id)[::-1]


@app.post("/api/v1/feedback", response_model=Feedback, status_code=201, tags=["feedback"])
def send_feedback(payload: FeedbackCreate, user: User = Depends(current_user)) -> Feedback:
    item = Feedback(id=token_urlsafe(12), created_at=now(), **payload.model_dump())
    storage.put("feedback", user.id, item)
    return item


@app.get("/api/v1/sharing", response_model=Sharing, tags=["sharing"])
def get_sharing(user: User = Depends(current_person)) -> Sharing:
    return Sharing(shared=bool(storage.items("sharing", user.id)))


@app.put("/api/v1/sharing", response_model=Sharing, tags=["sharing"])
def set_sharing(payload: Sharing, user: User = Depends(current_person)) -> Sharing:
    if payload.shared:
        storage.put("sharing", user.id, SharingConsent(id=user.id, created_at=now()))
    else:
        storage.clear("sharing", user.id)
    return payload


# --- providers ---------------------------------------------------------------

def _summary(person: str) -> dict[str, object]:
    profile, medicines = _profile(person), storage.items("medications", person)
    score, today = rules.score(profile), now().date()
    week = [today - timedelta(days=back) for back in range(1, 8)]
    due = [(item, day) for item in medicines for day in week if day > item.created_at.date()]
    taken = sum(day in item.taken_dates for item, day in due)
    visits = [item.date for item in storage.items("documents", person) if item.document_type == "consultation"]
    return {
        "id": person, "name": profile.name or "No name given", "age": profile.age, "status": score.status, "notes": score.notes,
        "medicines": len(medicines), "adherence": round(100 * taken / len(due)) if due else None, "last_visit": max(visits, default=None),
    }


@app.get("/api/v1/provider/patients", response_model=list[PatientSummary], tags=["provider"])
def list_patients(_: User = Depends(current_provider)) -> list[PatientSummary]:
    """Only people who have turned on sharing."""
    found = [PatientSummary(**_summary(person)) for person, consent in storage.sharing.items() if consent]
    return sorted(found, key=lambda item: (item.status != "Needs attention", item.name.lower()))


@app.get("/api/v1/provider/patients/{person_id}", response_model=PatientDetail, tags=["provider"])
def get_patient(person_id: str, provider: User = Depends(current_provider)) -> PatientDetail:
    if not storage.items("sharing", person_id):
        raise HTTPException(status_code=404, detail="This person is not sharing their records")
    log.info("Provider %s opened the shared records of %s", provider.id, person_id)
    visits = [item for item in storage.items("documents", person_id) if item.document_type == "consultation"]
    return PatientDetail(
        **_summary(person_id), profile=_profile(person_id),
        medications=sorted(storage.items("medications", person_id), key=lambda item: item.time),
        visits=sorted(visits, key=lambda item: item.date, reverse=True),
    )


@app.get("/api/v1/provider/feedback", response_model=list[ProviderFeedback], tags=["provider"])
def list_all_feedback(_: User = Depends(current_provider)) -> list[ProviderFeedback]:
    """Unanswered first, then newest."""
    found = [ProviderFeedback(**item.model_dump(), sender=_profile(person).name or "No name given") for person, entries in storage.feedback.items() for item in entries]
    return sorted(sorted(found, key=lambda item: item.created_at, reverse=True), key=lambda item: item.reply is not None)


@app.put("/api/v1/provider/feedback/{feedback_id}/reply", response_model=Feedback, tags=["provider"])
def reply_to_feedback(feedback_id: str, payload: FeedbackReply, _: User = Depends(current_provider)) -> Feedback:
    for person in list(storage.feedback):
        item = storage.find("feedback", person, feedback_id)
        if item:
            updated = item.model_copy(update={"reply": payload.reply, "replied_at": now()})
            storage.put("feedback", person, updated)
            return updated
    raise HTTPException(status_code=404, detail="Feedback not found")
