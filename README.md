<picture>
  <source media="(prefers-color-scheme: dark)" srcset="client/assets/images/logo-dark.svg">
  <img src="client/assets/images/logo.svg" alt="VitaSync" width="320">
</picture>

![Expo: SDK 58](https://img.shields.io/badge/Expo-SDK_58-000020?logo=expo&logoColor=white)
![React Native: 0.88](https://img.shields.io/badge/React_Native-0.88-087EA4?logo=react&logoColor=white)
![TypeScript: 6](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![FastAPI: REST API](https://img.shields.io/badge/FastAPI-REST_API-009688?logo=fastapi&logoColor=white)
![Python: 3.12+](https://img.shields.io/badge/Python-3.12+-3776AB?logo=python&logoColor=white)
![MongoDB: Atlas](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Clerk: sign-in](https://img.shields.io/badge/Clerk-sign--in-6C47FF?logo=clerk&logoColor=white)
![Cloudinary: private files](https://img.shields.io/badge/Cloudinary-private_files-3448C5?logo=cloudinary&logoColor=white)
![Platforms: Android, iOS, web](https://img.shields.io/badge/Platforms-Android,_iOS,_web-0F766E?logo=android&logoColor=white)

A personal health app: medicines, visit records, bills, a journal, and an assistant you can type or talk to.

> **VitaSync is not a medical device** and does not replace advice from a clinician. It is for education and personal organisation only.

## What it does

- **Today**: the next dose, the day's medicines, and a summary of your vitals.
- **Medicines**: add, edit and tick off doses. The phone app sends a daily reminder at each dose time.
- **Ask Vita Bot**: typed or spoken questions, answered with your health details and medicines in mind. Replies in English, Hindi, Tamil, Telugu, Bengali, Marathi or Gujarati, and can be read aloud.
- **Symptom check**: four questions that say how soon to get help. The urgency comes from fixed rules, never from the AI model.
- **Records**: visits and bills, with an optional PDF or photo.
- **Journal**: short entries with a mood, and the past week at a glance.
- **Family**: look after other people from one account. Each person has separate records, and reminders cover everyone.
- **Sharing**: let healthcare providers see your health details, medicines and visits. It is off until you turn it on, and never includes your journal, chats or bills.
- **Feedback**: rate your care or the app and read the reply.
- **Provider area**: shared patients, how many doses they took this week, and feedback to answer.
- **Your data**: export everything as JSON, or delete it all, from Settings.

Messages that mention an emergency or self-harm get a fixed reply with emergency numbers and never wait on the model. The numbers (112 and Tele-MANAS 14416) are for India; change them in `server/app/services/` and `client/app/(app)/` for other countries.

## Architecture

```mermaid
flowchart LR
    user([Person]) --> app
    provider([Healthcare provider]) --> app

    subgraph client["client · Expo and React Native"]
        app["Android, iOS and web app"]
    end

    subgraph server["server · FastAPI"]
        api["REST API"]
        rules["Vitals and triage rules"]
        store["Write-through storage"]
        api --> rules
        api --> store
    end

    app -->|"HTTPS and session token"| api
    app -->|"sign-in"| clerk["Clerk"]
    api -->|"public keys"| clerk
    api -->|"chat and speech"| groq["Groq"]
    api -->|"private files"| cloudinary["Cloudinary"]
    store -->|"records"| atlas[("MongoDB Atlas")]
    app -->|"links that expire"| cloudinary
```

- **The app** is one codebase for Android, iOS and web. It holds no health data of its own beyond the session and preferences.
- **The API** checks who is asking and whose records they may open, then reads or writes them.
- **Rules, not AI,** decide how urgent a symptom is. Groq only writes explanations, chat replies and transcripts.
- **Each outside service is optional in development.** Without MongoDB the API saves to a local file, and without Clerk it uses its own accounts.

[ARCHITECTURE.md](ARCHITECTURE.md) covers the request flow, data model, security and trade-offs.

```
client/app/         screens and navigation
client/components/  shared interface parts
client/lib/         API client, session, reminders and voice
server/app/         API, data models, storage and services
server/scripts/     moving local data to the cloud
server/tests/       server tests
render.yaml         deployment
```

## Run it

The server ([more detail](server/README.md)):

```powershell
cd server
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

The app:

```powershell
cd client
npm install
npx expo start --web
```

For a phone, build the native app. Run `prebuild` again whenever native modules, icons or permissions change:

```powershell
npx expo prebuild --platform android
npx expo run:android
```

## Settings

`client/.env.local`

| Name | Purpose |
| --- | --- |
| `EXPO_PUBLIC_API_URL` | Server address. Use your computer's LAN address for a phone. |
| `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` | Turns on Clerk. Leave it out to use built-in accounts. Set or omit Clerk on the server to match. |

`server/.env.local` is described in `server/.env.example`. Every service is optional in development.

## Put it online

[`render.yaml`](render.yaml) describes the API and the web app for Render.

1. Push the repository, then in Render choose **New > Blueprint** and pick it.
2. Fill in the secrets it asks for. `EXPO_PUBLIC_API_URL` is the API's own address, such as `https://vitasync-api.onrender.com`.
3. In Atlas, allow connections from Render's addresses.
4. Open `/health` on the API and check that `storage` says `mongodb`.

To copy data from a local file, see [moving to the cloud](server/README.md#move-to-the-cloud). For a phone build, set `EXPO_PUBLIC_API_URL` to the API's address first.

## Check it

```powershell
cd server; python -m pytest
```

```powershell
cd client; npx tsc --noEmit; npx expo lint
```

## Logo

The mark is two capsules crossing to make a heart; where they overlap they form a drop. `client/scripts/make-logo.py` draws every icon from one set of numbers, and `client/components/Logo.tsx` draws the same shape in the app.
