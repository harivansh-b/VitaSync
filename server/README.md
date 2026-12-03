# VitaSync API

The first backend slice is a local-development FastAPI service. It provides typed endpoints for authentication, health profile data, medications, journal entries, documents, and guarded chat responses.

## Run

```powershell
cd server
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Open `http://127.0.0.1:8000/docs` for the interactive API documentation. For a physical phone, keep the computer and phone on the same Wi-Fi network and use the computer's LAN address, for example `http://192.168.1.5:8000`.

Set `MONGODB_URI` in `.env` to use MongoDB Atlas. The Atlas database now uses separate collections: `users`, `passwords`, `sessions`, `health_profiles`, `medications`, `journal_entries`, and `documents`. Existing `app_state` data is read once and migrated into the normalized collections without deleting the legacy collection. Without a URI, it falls back to `server/data/vitasync.json` for local development. In the deployment configuration, Clerk session tokens are verified by FastAPI, MongoDB Atlas stores application data, and Cloudinary stores uploaded health documents. The local email/password flow remains available only when Clerk is not configured.

For Docker/Render, the repository includes `server/Dockerfile`, `server/render.yaml`, and a root `docker-compose.yml`. Copy `.env.example` to `.env` before running Compose.
