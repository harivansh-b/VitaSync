FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 VITASYNC_STATE_FILE=/app/data/vitasync.json
WORKDIR /app

COPY server/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY server/app ./app
RUN mkdir -p /app/data

EXPOSE 8000
# Hosts such as Render choose the port. One process only: each keeps its own copy of the data in memory.
CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
