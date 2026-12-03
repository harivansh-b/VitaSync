from __future__ import annotations

import os

import httpx

from ..models import ChatResponse, User
from .. import storage


def safety_fallback(message: str) -> tuple[str, bool]:
    text = message.lower()
    emergency = any(term in text for term in ("chest pain", "can't breathe", "cannot breathe", "severe bleeding", "unconscious"))
    if emergency:
        return "This may be an emergency. Call your local emergency number now or go to the nearest emergency department. Do not rely on this chat for urgent care.", True
    if "pile" in text or "hemorrhoid" in text:
        return "Common hemorrhoid symptoms can include bright-red bleeding, itching, discomfort, or a lump. Persistent bleeding, severe pain, black stools, or new symptoms should be assessed by a clinician.", False
    return "I can offer general health information and help you organize your health records. Tell me your symptom, how long it has been present, and any warning signs.", False


async def groq_reply(message: str, user: User) -> str | None:
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        return None
    profile = storage.profiles[user.id]
    context = f"User profile: name={profile.name or user.username}, age={profile.age}, vitals={profile.model_dump(exclude_none=True)}."
    body = {
        "model": os.getenv("GROQ_MODEL", "llama-3.1-8b-instant"),
        "temperature": 0.2,
        "max_tokens": 500,
        "messages": [{"role": "system", "content": "You are Vita Bot, a cautious health information assistant. Give educational information, never diagnose or prescribe, and recommend urgent care for emergency warning signs. Keep responses concise. " + context}, {"role": "user", "content": message}],
    }
    try:
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.post("https://api.groq.com/openai/v1/chat/completions", headers={"Authorization": f"Bearer {api_key}"}, json=body)
            response.raise_for_status()
            return response.json()["choices"][0]["message"]["content"].strip()
    except (httpx.HTTPError, KeyError, IndexError, TypeError):
        return None


async def answer(message: str, user: User) -> ChatResponse:
    fallback, emergency = safety_fallback(message)
    model_reply = await groq_reply(message, user) if not emergency else None
    return ChatResponse(reply=model_reply or fallback)
