# VitaSync API

FastAPI service for accounts, health details, medicines, journal entries, records, chat, voice and symptom checks. Interactive docs are at `/docs` while it runs. See [ARCHITECTURE.md](../ARCHITECTURE.md) for how it fits together.

## Run

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Copy `.env.example` to `.env.local` and fill in what you need. `GET /health` shows which services are configured and whether data is going to MongoDB or the local file.

| Without | The server |
| --- | --- |
| `MONGODB_URI` | saves to `server/data/vitasync.json` |
| `GROQ_API_KEY` | says the assistant is unavailable; symptom checks still work |
| Clerk settings | uses its own email and password accounts |
| Cloudinary settings | saves records without attached files |

To open the provider area to someone, add the account ID from the bottom of their Settings screen to `PROVIDER_ACCOUNT_IDS`.

If `GROQ_MODEL` names a model Groq has retired, the server logs it and uses `openai/gpt-oss-20b`.

## Storage

Data is loaded into memory at startup and each change is written straight through to one MongoDB record. Run a single server process: two would not see each other's changes. If MongoDB can't be reached at startup, the server logs the error and uses the local file, so check `/health` after deploying. With `REQUIRE_MONGODB=1` it refuses to start instead.

Collections: `users`, `passwords`, `sessions`, `health_profiles`, `medications`, `journal_entries`, `documents`, `chat_messages`, `family_members`, `feedback`, `sharing_consents`. A family member's records are stored under that person's own id.

Records from earlier versions still load. A time like "Morning - 10.00 a.m" becomes 10:00. An old tick had no date, so it is kept against the day the medicine was added.

Attached files are private in Cloudinary. The API hands out links that expire after five minutes.

## Test

```powershell
python -m pytest
```

Tests use a temporary file and an in-memory MongoDB, and never contact a real service.

## Move to the cloud

With `MONGODB_URI` and the Cloudinary settings in `.env.local`, stop the server and run:

```powershell
python -m scripts.migrate_to_cloud
```

It copies accounts from `server/data/vitasync.json` that aren't in Atlas yet, and makes files uploaded by earlier versions private. It never deletes the local file, and running it again is safe.

## Deploy

[`render.yaml`](../render.yaml) and the `Dockerfile` cover Render. For Docker Compose, put the settings in `server/.env` and run `docker compose up` from the repository root.
