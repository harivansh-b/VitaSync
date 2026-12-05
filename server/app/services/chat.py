from __future__ import annotations

import logging
import os
import re

import httpx

from .. import storage
from ..models import ChatMessage, ChatResponse, HealthProfile, SymptomCheck, User

log = logging.getLogger("vitasync.chat")

GROQ_URL = "https://api.groq.com/openai/v1"
DEFAULT_MODEL = "openai/gpt-oss-20b"
TRANSCRIBE_MODEL = "whisper-large-v3-turbo"
LANGUAGE_CODES = {"English": "en", "Hindi": "hi", "Tamil": "ta", "Telugu": "te", "Bengali": "bn", "Marathi": "mr", "Gujarati": "gu"}

EMERGENCY = re.compile(
    r"chest pain|(can.?t|cannot|can not|trouble|difficulty|struggling to) breath|severe bleeding|bleeding (heavily|won.?t stop)|"
    r"unconscious|passed out|not breathing|seizure|overdose|face (is )?droop|slurred speech|(having|had) (a )?(stroke|heart attack)",
    re.IGNORECASE,
)
CRISIS = re.compile(r"suicid|kill(ing)? myself|end(ing)? my life|want to die|don.?t want to live|self.?harm|hurt(ing)? myself", re.IGNORECASE)

EMERGENCY_REPLY = "This may be an emergency. Call 112 (India) or your local emergency number now, or go to the nearest emergency department. Do not rely on this chat for urgent care."
CRISIS_REPLY = (
    "I'm really sorry you're feeling this way. You deserve support right now, from a person. In India you can call or text a counsellor free at any hour on "
    "Tele-MANAS, 14416. If you might act on these thoughts, call 112 or go to the nearest emergency department. If you can, tell someone near you and stay with them."
)
OFFLINE_REPLY = "I can't reach the assistant right now, so I can't answer that properly. Your records, medicines and journal still work. If this is about a symptom, the symptom check works without the assistant."


def safety_reply(message: str) -> str | None:
    """Fixed replies for messages that should never wait on, or depend on, a model."""
    if CRISIS.search(message):
        return CRISIS_REPLY
    if EMERGENCY.search(message):
        return EMERGENCY_REPLY
    return None


def _context(user: User) -> str:
    profile = (storage.profiles.get(user.id) or HealthProfile()).model_dump(exclude_none=True, exclude_defaults=True)
    medicines = [f"{item.name}{f' {item.dosage}' if item.dosage else ''} at {item.time}" for item in storage.items("medications", user.id)]
    return f"Health profile the user entered: {profile or 'empty'}. Medicines they track: {', '.join(medicines) or 'none'}."


def _system(user: User, language: str) -> str:
    return (
        "You are Vita Bot, a cautious health information assistant. Give educational information. Never diagnose, prescribe, or tell someone to start, stop or change a medicine. "
        "Take their allergies, conditions and medicines into account and say when one matters. Recommend urgent care for emergency warning signs. "
        "Answer in under 120 words of plain text: short paragraphs, no markdown, no tables. "
        f"Reply in {language}. {_context(user)}"
    )


async def _complete(messages: list[dict[str, str]]) -> str | None:
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        return None
    models = list(dict.fromkeys([os.getenv("GROQ_MODEL") or DEFAULT_MODEL, DEFAULT_MODEL]))
    async with httpx.AsyncClient(timeout=30) as client:
        for model in models:
            body: dict[str, object] = {"model": model, "temperature": 0.2, "max_completion_tokens": 1500, "messages": messages}
            if model.startswith("openai/gpt-oss"):
                body["reasoning_effort"] = "low"
            try:
                response = await client.post(f"{GROQ_URL}/chat/completions", headers={"Authorization": f"Bearer {api_key}"}, json=body)
                response.raise_for_status()
                text = (response.json()["choices"][0]["message"]["content"] or "").strip()
                if text:
                    return text
                log.warning("Groq model %s returned an empty reply", model)
            except httpx.HTTPStatusError as error:
                # A retired model answers 400 or 404. Try the default before giving up.
                log.warning("Groq model %s failed with %s", model, error.response.status_code)
                if error.response.status_code not in (400, 404):
                    return None
            except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError):
                log.exception("Groq request failed")
                return None
    return None


async def answer(message: str, user: User, history: list[ChatMessage], language: str) -> ChatResponse:
    fixed = safety_reply(message)
    if fixed:
        return ChatResponse(reply=fixed, urgent=True)
    reply = await _complete([
        {"role": "system", "content": _system(user, language)},
        *({"role": item.role, "content": item.content} for item in history[-10:]),
        {"role": "user", "content": message},
    ])
    return ChatResponse(reply=reply) if reply else ChatResponse(reply=OFFLINE_REPLY, source="offline")


async def explain_symptom(check: SymptomCheck, level: str, user: User) -> str | None:
    """Optional background on a symptom. The triage level is already decided and is not up to the model."""
    return await _complete([
        {"role": "system", "content": _system(user, check.language) + f" The app has already triaged this as '{level}'. Do not suggest anything less cautious than that. Say what commonly causes the symptom, what to note down, and what would make it more serious, in under 90 words."},
        {"role": "user", "content": f"Symptom: {check.symptom}. Duration: {check.duration}. Severity: {check.severity}/10."},
    ])


async def transcribe(audio: bytes, filename: str, content_type: str, language: str) -> str:
    async with httpx.AsyncClient(timeout=60) as client:
        response = await client.post(
            f"{GROQ_URL}/audio/transcriptions",
            headers={"Authorization": f"Bearer {os.environ['GROQ_API_KEY']}"},
            data={"model": TRANSCRIBE_MODEL, "language": LANGUAGE_CODES[language], "temperature": "0"},
            files={"file": (filename, audio, content_type)},
        )
        response.raise_for_status()
        return response.json()["text"].strip()
