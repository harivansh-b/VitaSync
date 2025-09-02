# Personalized AI Health Care Bot

React Native (frontend) • FastAPI (backend) • Hugging Face (LLM/NLP) • MongoDB Atlas (DB)

> **Disclaimer**: This app is **not** a medical device and does **not** replace licensed medical advice. It is intended for educational and informational purposes only.

---

## 1) Overview

A cross‑platform mobile app that delivers a personalized, privacy‑aware AI health assistant. Core capabilities:

* Symptom triage and next‑step guidance (educational)
* Chat with an AI health bot for general wellness queries
* Medication reminders and simple habit tracking
* Personal health notes and records vault
* Multi‑profile support (e.g., family members)

### High‑level Architecture

```
React Native (Expo / Bare) ──> FastAPI ──> Hugging Face Inference API / TGI
                           └─> MongoDB Atlas (users, chats, records, reminders)
```

---

## 2) Features

* **AI Chat**: Health and wellness Q\&A with guardrails and retrieval of user context.
* **Symptom Check (rule‑based + LLM)**: Structured questions + LLM summary and guidance.
* **Personalization**: User profile, conditions, meds, allergies inform responses.
* **Reminders**: Local notifications for meds and habits. Optional server scheduling.
* **Records Vault**: Encrypted at rest in Atlas (field‑level) and at transit (TLS).
* **Secure Auth**: Email + password with JWT, optional OTP/email verification.
* **Privacy First**: Minimal PHI stored; configurable data retention.

---

## 3) Tech Stack

* **Frontend**: React Native (Expo recommended), TypeScript, React Query, Zustand/Redux, AsyncStorage, Expo Notifications.
* **Backend**: FastAPI, Pydantic, Uvicorn, python‑jose (JWT), passlib (hashing), httpx (HF API), motor (MongoDB async), slowapi (rate‑limit).
* **ML/NLP**: Hugging Face Inference API or Text Generation Inference (TGI). Default to a safe instruction‑tuned model.
* **Database**: MongoDB Atlas (Serverless/Shared). Indexes for users, chats, reminders.
* **Testing**: Pytest (backend), Jest/RTL (frontend).
* **CI/CD**: GitHub Actions samples included.

---

## 4) Repository Layout

```
/ (repo root)
├── app/                      # React Native app (Expo)
│   ├── src/
│   │   ├── api/              # API client
│   │   ├── components/
│   │   ├── screens/
│   │   ├── store/
│   │   ├── hooks/
│   │   └── utils/
│   ├── app.json / app.config.ts
│   ├── package.json
│   └── tsconfig.json
├── server/                   # FastAPI backend
│   ├── app/
│   │   ├── main.py
│   │   ├── core/             # config, security, deps
│   │   ├── models/           # Pydantic models
│   │   ├── db/               # Mongo init, collections, indexes
│   │   ├── routes/           # auth, chat, symptom, reminders, records
│   │   ├── services/         # hf_client, reminders, summary, guardrails
│   │   └── utils/
│   ├── tests/
│   ├── pyproject.toml
│   └── README.md
├── docs/
└── README.md                 # You are here
```

---

## 5) Quick Start

### Prerequisites

* Node.js ≥ 18, npm or Y
