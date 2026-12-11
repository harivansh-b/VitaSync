# Architecture

VitaSync is an Expo app backed by a single FastAPI service. To run it, start with the [README](README.md).

- [Overview](#overview)
- [The app](#the-app)
- [The API](#the-api)
- [Key flows](#key-flows)
- [Data model](#data-model)
- [Storage](#storage)
- [Security and privacy](#security-and-privacy)
- [When something fails](#when-something-fails)
- [Settings](#settings)
- [Testing](#testing)
- [Deployment](#deployment)
- [Decisions and limits](#decisions-and-limits)

## Overview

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

| Part | Job |
| --- | --- |
| App | Screens, sign-in, dose reminders, recording and reading aloud |
| API | Access checks, validation, records and calls to other services |
| MongoDB Atlas | Accounts and records |
| Cloudinary | Attached PDFs and photos |
| Groq | Chat replies, symptom explanations and speech to text |
| Clerk | Sign-in and sessions |

## The app

```mermaid
flowchart TD
    layout["Root layout: Clerk, theme, preferences, toasts"] --> auth["(auth): sign in and sign up"]
    layout --> main["(app): signed-in screens"]
    main --> screens["Today, Ask, Medicines, Records, Journal, Health details, Symptoms, Family, Feedback, Provider, Settings"]
    screens --> kit["components/kit: shared controls"]
    screens --> load["lib/useLoad: load, retry and keep the last good data"]
    screens --> person["lib/person: whose records are open"]
    load --> api["lib/api: one client for every request"]
    person --> api
    session["lib/session: Clerk or built-in accounts"] --> api
```

### Screens

| Route | Screen | What it uses |
| --- | --- | --- |
| `/` | Today | Next dose, the day's doses, vitals summary |
| `/chat` | Ask Vita Bot | Chat, history, voice input, reading aloud |
| `/medication` | Medicines | Medicines, doses, past week |
| `/records` | Records | Visits, bills, attachments |
| `/journal` | Journal | Entries and moods |
| `/healthDetails` | Health details | Profile and vitals |
| `/symptoms` | Symptom check | Triage rules and explanation |
| `/family` | Family | Adding, editing and switching person |
| `/feedback` | Feedback | Sending feedback and reading replies |
| `/provider` | Provider area | Shared patients and feedback |
| `/settings` | Settings | Theme, language, reminders, sharing, password, export, deletion |
| `/login`, `/signup` | Sign-in | Clerk, or built-in accounts |

### State

| What | Where it lives |
| --- | --- |
| Session | Clerk, or a token in device storage for built-in accounts |
| Person being viewed | `lib/person.ts`, saved on the device |
| Theme, language, reminders, reading aloud | `ThemeContext` and `lib/prefs.tsx`, saved on the device |
| Records | Loaded when a screen opens, kept in memory only |

A ticked dose shows straight away and is put back if saving fails.

### How it behaves

- **Whose records:** choosing a family member adds an `X-Person-Id` header to every request and restarts the screens, so one person's data never shows under another's name.
- **Platform differences** live in `.web.ts` and `.native.tsx` files beside the shared one. Daily reminders exist only in the phone app, because a closed web page can't send them.
- **Reminders** are scheduled on the phone from `GET /reminders`, which covers the whole family.

## The API

| Module | Job |
| --- | --- |
| `app/main.py` | Endpoints and access checks |
| `app/models.py` | Validation, and reading older record formats |
| `app/storage.py` | Memory, MongoDB and the local file |
| `app/services/health.py` | Vitals score and symptom triage rules |
| `app/services/chat.py` | Safety replies, Groq chat and transcription |
| `app/services/media.py` | Private files and expiring links |
| `app/security.py` | Password hashing for built-in accounts |

### Endpoints

Every path below except `/health` starts with `/api/v1`. The running server also documents them at `/docs`.

**Access:** *Account* means the signed-in account. *Person* means the account or the family member named in `X-Person-Id`. *Provider* means an account listed in `PROVIDER_ACCOUNT_IDS`.

| Method and path | Purpose | Access |
| --- | --- | --- |
| `GET /health` | Status and which services are set up | Open |
| `POST /auth/register`, `POST /auth/login` | Built-in accounts. Off when Clerk is on | Open |
| `POST /auth/logout`, `POST /auth/password` | Built-in accounts. Off when Clerk is on | Account |
| `GET /auth/me` | Account, and whether it is a provider | Account |
| `GET /account/export` | Everything stored, including family | Account |
| `DELETE /account` | Delete everything, including files | Account |
| `GET`, `POST /family` | List or add people, up to 10 | Account |
| `PATCH`, `DELETE /family/{id}` | Edit or remove a person | Account |
| `GET /reminders` | Every dose for everyone on the account | Account |
| `GET`, `PUT /profile` | Health details | Person |
| `GET /profile/score` | Vitals compared with usual adult ranges | Person |
| `GET`, `POST /medications` | List or add medicines | Person |
| `PATCH`, `DELETE /medications/{id}` | Edit or delete a medicine | Person |
| `PUT /medications/{id}/doses` | Tick or untick one day | Person |
| `GET`, `POST /journal` | List or add entries | Person |
| `PATCH`, `DELETE /journal/{id}` | Edit or delete an entry | Person |
| `GET`, `POST /documents` | List or add visits and bills | Person |
| `POST /documents/upload` | Add one with a PDF or photo, up to 10 MB | Person |
| `GET /documents/{id}/file` | A link that works for five minutes | Person |
| `DELETE /documents/{id}` | Delete a record and its file | Person |
| `GET`, `DELETE /chat/history` | Read or clear the conversation | Person |
| `POST /chat` | Ask a question | Person |
| `POST /chat/transcribe` | Turn a recording into text | Person |
| `POST /symptoms/check` | How soon to get help | Person |
| `GET`, `PUT /sharing` | Read or change provider sharing | Person |
| `GET`, `POST /feedback` | List or send feedback | Account |
| `GET /provider/patients` | People who share | Provider |
| `GET /provider/patients/{id}` | One person's shared records | Provider |
| `GET /provider/feedback` | All feedback, unanswered first | Provider |
| `PUT /provider/feedback/{id}/reply` | Answer feedback | Provider |

## Key flows

### Signing in and making a request

```mermaid
sequenceDiagram
    participant App
    participant Clerk
    participant API
    participant Atlas as MongoDB Atlas
    App->>Clerk: Sign in
    Clerk-->>App: Session token
    App->>API: Request with token and X-Person-Id
    API->>Clerk: Fetch public keys (then cached)
    API->>API: Check signature, issuer and expiry
    API->>API: Check the person belongs to this account
    API->>Atlas: Write only the changed record
    Atlas-->>API: Saved
    API-->>App: Updated record
```

If the write fails, the change in memory is undone and the app gets an error, so it never shows something as saved when it isn't.

The first request from a new Clerk user creates their account. Clerk's default token has no name or email, so the app sends the first name afterwards and the email stays blank.

### Doses and reminders

```mermaid
sequenceDiagram
    participant Person
    participant App
    participant Phone as Phone notifications
    participant API
    Person->>App: Add a medicine at 21:30
    App->>API: POST /medications
    API-->>App: Saved
    App->>API: GET /reminders
    API-->>App: Doses for the whole family
    App->>Phone: Replace all daily reminders
    Phone-->>Person: Reminder at 21:30
    Person->>App: Mark as taken
    App->>API: PUT /medications/{id}/doses with the local date
```

The app sends the person's own calendar date, because the server may be in another time zone. If the reminder list can't be loaded, the existing reminders stay.

### Voice questions

The app records up to a minute, sends it to `POST /chat/transcribe`, and Groq's Whisper model returns the text. The text is then sent like a typed question. Replies can be read aloud with the device's own voice.

### Attached files

```mermaid
sequenceDiagram
    participant App
    participant API
    participant Cloudinary
    participant Atlas as MongoDB Atlas
    App->>API: File and record details
    API->>API: Check type, size and every field
    API->>Cloudinary: Store privately under a random name
    API->>Atlas: Save the record
    API-->>App: Record with has_file
    App->>API: GET /documents/{id}/file
    API-->>App: Link that works for five minutes
    App->>Cloudinary: Open the link
```

Fields are checked before the upload, so a mistake never leaves a stray file. If saving the record fails, the file is removed again.

### Family and provider access

```mermaid
flowchart TD
    request["Request"] --> token{"Valid session?"}
    token -->|no| r401["401"]
    token -->|yes| area{"Provider route?"}
    area -->|yes| listed{"Listed as a provider?"}
    listed -->|no| r403["403"]
    listed -->|yes| consent{"Is the person sharing?"}
    consent -->|no| r404["404"]
    consent -->|yes| shared["Health details, medicines and visits"]
    area -->|no| who{"X-Person-Id sent?"}
    who -->|no| own["Own records"]
    who -->|yes| member{"Family member of this account?"}
    member -->|no| r404
    member -->|yes| theirs["That person's records"]
```

### Chat and symptoms

```mermaid
flowchart TD
    message["Message"] --> danger{"Mentions an emergency or self-harm?"}
    danger -->|yes| fixed["Fixed reply with emergency numbers"]
    danger -->|no| context["Add health details, medicines and recent messages"]
    context --> model["Groq model"]
    model -->|"model retired"| fallback["Try the default model"]
    model --> reply["Reply, saved to history"]
    fallback --> reply
    symptom["Symptom check"] --> triage["Fixed rules set the urgency"]
    triage --> explain["Groq explains, but can't change the urgency"]
```

## Data model

```mermaid
erDiagram
    ACCOUNT ||--|| HEALTH_PROFILE : has
    ACCOUNT ||--o{ FAMILY_MEMBER : "looks after"
    FAMILY_MEMBER ||--|| HEALTH_PROFILE : has
    ACCOUNT ||--o{ MEDICATION : takes
    ACCOUNT ||--o{ JOURNAL_ENTRY : writes
    ACCOUNT ||--o{ DOCUMENT : keeps
    ACCOUNT ||--o{ CHAT_MESSAGE : sends
    ACCOUNT ||--o| SHARING_CONSENT : gives
    ACCOUNT ||--o{ FEEDBACK : sends
```

Every record has a `user_id`, which is the id of an account or a family member. A family member can therefore have the same medicines, journal, documents, chat and sharing choice as an account holder, without separate tables.

| Collection | Fields besides `_id` and `user_id` |
| --- | --- |
| `users` | `id`, `username`, `email` (blank with Clerk), `created_at` |
| `passwords` | `password`, hashed. Built-in accounts only |
| `sessions` | Session token as the key. Built-in accounts only |
| `health_profiles` | `name`, `age`, `gender`, `height_cm`, `weight_kg`, `blood_group`, `heart_rate`, `blood_pressure`, `blood_oxygen`, `temperature_f`, `conditions`, `allergies` |
| `medications` | `name`, `dosage`, `time` (24-hour), `taken_dates` (last 90 days), `created_at` |
| `journal_entries` | `content`, `mood`, `created_at` |
| `documents` | `document_type` (`bill` or `consultation`), `name`, `date`, `amount`, `doctor`, `notes`, `created_at`, and where the file is stored |
| `chat_messages` | `role`, `content`, `created_at` |
| `family_members` | `name`, `relation`, `created_at` |
| `sharing_consents` | `created_at`. The record exists only while sharing is on |
| `feedback` | `rating`, `topic`, `message`, `reply`, `replied_at`, `created_at` |

`users`, `passwords` and `health_profiles` are keyed by the account or person's id.

## Storage

```mermaid
flowchart LR
    start["Server starts"] --> uri{"MONGODB_URI set?"}
    uri -->|no| file["Use the local JSON file"]
    uri -->|yes| connect{"Connected?"}
    connect -->|yes| memory["Load records into memory"]
    connect -->|no| must{"REQUIRE_MONGODB set?"}
    must -->|yes| stop["Stop"]
    must -->|no| file
    file --> memory
    memory --> change["Each change: update memory, write one record, undo if it fails"]
```

- **Reads** come from memory. **Writes** go straight to one MongoDB record.
- **The local file** is replaced in one step, so a crash can't leave it half written. A file that can't be read is kept aside, not overwritten.
- **Older data** still loads. "Morning - 10.00 a.m" becomes 10:00, and a profile value that today's rules reject is left blank.
- **Moving to the cloud:** `python -m scripts.migrate_to_cloud` copies local accounts to Atlas and makes older public files private.

## Security and privacy

- **Access:** each request is limited to the account's own records and its family members'. Anything else answers "not found".
- **Providers** are named by account ID in `PROVIDER_ACCOUNT_IDS`. They see only people who turned on sharing, and never journals, chats or bills. Turning sharing off takes effect at once.
- **Files** are private in Cloudinary. The API gives out links that work for five minutes, and never returns a file's storage location.
- **What Groq receives:** the message, recent chat, health details and medicines of the person asking. Voice recordings are sent for transcription and not stored by VitaSync.
- **Deleting an account** removes its records, its family members' records and all their files.
- **Built-in passwords** are hashed with PBKDF2-SHA256, 240,000 rounds and a random salt. With Clerk, VitaSync never sees a password.

## When something fails

| Problem | What happens |
| --- | --- |
| Session missing or expired | 401, and a built-in session returns to sign-in |
| Clerk's keys can't be fetched | 503, so nobody is signed out by an outage |
| Someone else's record | 404 |
| A field is wrong | 422 with one readable sentence |
| Wrong file type, or over 10 MB | 415 or 413 |
| MongoDB rejects a write | 503, and the change is undone |
| Cloudinary fails | 502, and nothing else is changed |
| Groq is unavailable | Chat says so. Safety replies and symptom urgency still work |
| The Groq model is retired | The default model is tried |
| The app is offline | The last loaded data stays, or a retry button shows |

## Settings

| Server | Purpose |
| --- | --- |
| `MONGODB_URI`, `MONGODB_DATABASE` | Database |
| `REQUIRE_MONGODB` | Stop if the database is unavailable |
| `CLERK_ISSUER`, `CLERK_JWKS_URL` or `CLERK_JWT_KEY` | Check Clerk sessions |
| `GROQ_API_KEY`, `GROQ_MODEL` | Chat and transcription |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Files |
| `PROVIDER_ACCOUNT_IDS` | Who can open the provider area |
| `CORS_ORIGINS` | Websites allowed to call the API. All by default |

| App | Purpose |
| --- | --- |
| `EXPO_PUBLIC_API_URL` | Address of the API |
| `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` | Turns on Clerk |

`EXPO_PUBLIC_` values are built into the app and can be read by anyone, so never put a secret in one.

## Testing

| Tests | Cover |
| --- | --- |
| `tests/test_api.py` | Accounts, records, uploads, chat safety, triage and deletion |
| `tests/test_mongo.py` | MongoDB storage, restarts, older formats and importing |
| `tests/test_people.py` | Clerk tokens, family, sharing, providers and feedback |

Server tests use a temporary file and an in-memory MongoDB, and never contact a real service. The app is checked with TypeScript and ESLint, and has no automated interface tests.

## Deployment

```mermaid
flowchart LR
    github["GitHub"] --> render["Render Blueprint"]
    render --> web["vitasync-web: static site"]
    render --> api["vitasync-api: Docker, one instance"]
    web --> api
    api --> atlas[("MongoDB Atlas")]
```

[`render.yaml`](render.yaml) defines both services. `REQUIRE_MONGODB=1` stops the API from starting without its database, because a file on Render's temporary disk would be lost.

## Decisions and limits

| Decision | Why | Limit |
| --- | --- | --- |
| Keep data in memory and write through to MongoDB | Fast reads and simple code | One API process only, and memory grows with the number of records |
| Fixed rules for urgency | The same answer every time, and testable | Covers common warning signs, not every condition |
| Schedule reminders on the phone | They work offline | None in the browser |
| Reuse one record shape for family members | No second set of endpoints | A family member can't sign in for themselves |
| Name providers in a setting | Nobody can sign themselves up as one | Adding a provider means changing the server's settings |

To run more than one API process, replace the in-memory copy in `storage.py` with direct database reads.
