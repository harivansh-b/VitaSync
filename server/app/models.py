from datetime import date, datetime
from enum import Enum

from pydantic import BaseModel, ConfigDict, EmailStr, Field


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
    email: EmailStr
    created_at: datetime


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
    blood_pressure: str | None = Field(default=None, max_length=20)
    blood_oxygen: float | None = Field(default=None, ge=0, le=100)
    temperature_f: float | None = Field(default=None, ge=80, le=120)


class MedicationCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    dosage: str | None = Field(default=None, max_length=80)
    time: str = Field(min_length=1, max_length=40)


class Medication(MedicationCreate):
    id: str
    taken: bool = False
    created_at: datetime


class MedicationUpdate(BaseModel):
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


class JournalEntry(JournalCreate):
    id: str
    created_at: datetime


class DocumentCreate(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    document_type: str = Field(pattern="^(bill|consultation)$")
    date: date
    amount: float | None = Field(default=None, ge=0)
    doctor: str | None = Field(default=None, max_length=120)
    notes: str | None = Field(default=None, max_length=1000)
    file_url: str | None = Field(default=None, max_length=1000)
    cloudinary_public_id: str | None = Field(default=None, max_length=300)


class Document(DocumentCreate):
    id: str
    created_at: datetime


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)


class ChatResponse(BaseModel):
    reply: str
    disclaimer: str = "Vita Bot provides educational information, not a diagnosis or medical advice."


class HealthScore(BaseModel):
    score: int
    status: str
