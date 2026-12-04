import datetime as dt
import re
from datetime import date, datetime
from enum import Enum
from typing import Annotated, Any, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, StringConstraints, computed_field, model_validator

ShortItem = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]
Time = Annotated[str, StringConstraints(pattern=r"^([01]\d|2[0-3]):[0-5]\d$")]


class UserCreate(BaseModel):
    username: str = Field(min_length=2, max_length=40)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class User(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    username: str
    email: EmailStr | None = None  # Clerk's default session token does not include one
    created_at: datetime


class Me(User):
    is_provider: bool = False


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: User


class HealthProfile(BaseModel):
    name: str = Field(default="", max_length=80)
    age: int | None = Field(default=None, ge=0, le=150)
    gender: str | None = Field(default=None, max_length=40)
    height_cm: float | None = Field(default=None, gt=0, le=300)
    weight_kg: float | None = Field(default=None, gt=0, le=500)
    blood_group: str | None = Field(default=None, max_length=10)
    heart_rate: int | None = Field(default=None, ge=20, le=250)
    blood_pressure: str | None = Field(default=None, pattern=r"^\d{2,3}/\d{2,3}$")
    blood_oxygen: float | None = Field(default=None, ge=0, le=100)
    temperature_f: float | None = Field(default=None, ge=80, le=120)
    conditions: list[ShortItem] = Field(default_factory=list, max_length=30)
    allergies: list[ShortItem] = Field(default_factory=list, max_length=30)


class MedicationCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    dosage: str | None = Field(default=None, max_length=80)
    time: Time


CLOCK_TEXT = re.compile(r"(?<!\d)(\d{1,2})(?:[.:](\d{2}))?\s*([ap])\.?\s*m\b", re.IGNORECASE)


def clock_time(text: str) -> str:
    """Turn "Morning - 10.00 a.m" into "10:00". Text without a clear clock time is returned as it is, never guessed."""
    match = CLOCK_TEXT.search(text)
    if not match or not 1 <= int(match[1]) <= 12 or int(match[2] or 0) > 59:
        return text
    hour = int(match[1]) % 12 + (12 if match[3].lower() == "p" else 0)
    return f"{hour:02d}:{int(match[2] or 0):02d}"


class Medication(BaseModel):
    id: str
    name: str
    dosage: str | None = None
    time: str  # 24-hour, except old free text that names no clock time
    taken_dates: list[date] = Field(default_factory=list)
    created_at: datetime

    @model_validator(mode="before")
    @classmethod
    def _from_old_format(cls, record: Any) -> Any:
        """Earlier versions stored a free-text time and one undated tick, which is kept against the day the medicine was added."""
        if not isinstance(record, dict):
            return record
        record = {**record, "time": clock_time(str(record.get("time", "")))}
        if record.get("taken") and "taken_dates" not in record:
            record["taken_dates"] = [str(record["created_at"])[:10]]
        return record


class MedicationUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    dosage: str | None = Field(default=None, max_length=80)
    time: Time | None = None


class DoseUpdate(BaseModel):
    """`date` is the user's own calendar day, which can differ from the server's."""
    date: dt.date
    taken: bool


class Mood(str, Enum):
    happy = "Happy"
    sad = "Sad"
    anxious = "Anxious"
    calm = "Calm"
    excited = "Excited"
    tired = "Tired"
    grateful = "Grateful"
    stressed = "Stressed"


class JournalCreate(BaseModel):
    content: str = Field(min_length=10, max_length=5000)
    mood: Mood = Mood.happy


class JournalUpdate(BaseModel):
    content: str | None = Field(default=None, min_length=10, max_length=5000)
    mood: Mood | None = None


class JournalEntry(JournalCreate):
    id: str
    created_at: datetime


class DocumentCreate(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    document_type: Literal["bill", "consultation"]
    date: date
    amount: float | None = Field(default=None, ge=0, le=100_000_000)
    doctor: str | None = Field(default=None, max_length=120)
    notes: str | None = Field(default=None, max_length=1000)


class Document(DocumentCreate):
    id: str
    created_at: datetime
    # Where the file is kept. The API only says that a file exists, and hands out short-lived links to it.
    file_url: str | None = Field(default=None, exclude=True)  # set only on files stored publicly by earlier versions
    cloudinary_public_id: str | None = Field(default=None, exclude=True)
    file_kind: str | None = Field(default=None, exclude=True)
    file_format: str | None = Field(default=None, exclude=True)

    @computed_field
    @property
    def has_file(self) -> bool:
        return bool(self.cloudinary_public_id or self.file_url)


class FileLink(BaseModel):
    url: str


Language = Literal["English", "Hindi", "Tamil", "Telugu", "Bengali", "Marathi", "Gujarati"]


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    language: Language = "English"


class ChatMessage(BaseModel):
    id: str
    role: Literal["user", "assistant"]
    content: str
    created_at: datetime


class ChatResponse(BaseModel):
    reply: str
    urgent: bool = False
    source: Literal["model", "offline"] = "model"
    disclaimer: str = "Vita Bot provides educational information, not a diagnosis or medical advice."


class Transcript(BaseModel):
    text: str


class SymptomCheck(BaseModel):
    symptom: str = Field(min_length=2, max_length=300)
    duration: Literal["today", "days", "week", "longer"]
    severity: int = Field(ge=1, le=10)
    warning_signs: list[Literal["chest_pain", "breathing", "fainting", "bleeding", "stroke", "confusion", "high_fever", "stiff_neck", "dehydration"]] = Field(default_factory=list)
    language: Language = "English"


class SymptomResult(BaseModel):
    level: Literal["emergency", "today", "soon", "self_care"]
    title: str
    advice: str
    summary: str | None = None
    disclaimer: str = "This is a rule-based guide, not a diagnosis. If you are worried, contact a clinician."


class HealthScore(BaseModel):
    score: int | None
    status: str
    notes: list[str] = Field(default_factory=list)


class PasswordChange(BaseModel):
    current_password: str = Field(min_length=1, max_length=128)
    new_password: str = Field(min_length=8, max_length=128)


class FamilyMemberCreate(BaseModel):
    name: ShortItem
    relation: ShortItem


class FamilyMember(FamilyMemberCreate):
    """Someone whose health the account holder looks after. Their records are stored under this id."""
    id: str
    created_at: datetime


class Dose(BaseModel):
    """What a phone needs to schedule one daily reminder."""
    person: str | None
    name: str
    dosage: str | None
    time: str


class FeedbackCreate(BaseModel):
    rating: int = Field(ge=1, le=5)
    topic: Literal["care", "app", "other"]
    message: str = Field(min_length=5, max_length=2000)


class Feedback(FeedbackCreate):
    id: str
    created_at: datetime
    reply: str | None = None
    replied_at: datetime | None = None


class ProviderFeedback(Feedback):
    sender: str


class FeedbackReply(BaseModel):
    reply: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2000)]


class Sharing(BaseModel):
    shared: bool


class SharingConsent(BaseModel):
    """Its presence is the consent. It is removed when sharing is turned off."""
    id: str
    created_at: datetime


class PatientSummary(BaseModel):
    id: str
    name: str
    age: int | None
    status: str
    notes: list[str]
    medicines: int
    adherence: int | None = Field(description="Percentage of doses ticked over the last 7 full days")
    last_visit: date | None


class PatientDetail(PatientSummary):
    profile: HealthProfile
    medications: list[Medication]
    visits: list[Document]
