"""Move local data to MongoDB Atlas and make files uploaded by earlier versions private.

Run from the server folder with the server stopped. It is safe to run again: accounts already in Atlas are left alone.

    python -m scripts.migrate_to_cloud
    python -m scripts.migrate_to_cloud path/to/vitasync.json
"""
import json
import sys
from pathlib import Path

from app import main  # noqa: F401  (loads the .env files before anything connects)
from app import storage
from app.services import media


def make_files_private() -> tuple[int, int]:
    done = failed = 0
    for person, documents in list(storage.documents.items()):
        for item in documents:
            if item.cloudinary_public_id and not item.file_kind:
                try:
                    storage.put("documents", person, item.model_copy(update=media.make_private(item.cloudinary_public_id)))
                    done += 1
                except Exception as error:
                    print(f"  Skipped one file: {type(error).__name__}")
                    failed += 1
    return done, failed


def run() -> int:
    source = Path(sys.argv[1]) if len(sys.argv) > 1 else storage.local_state_path
    if not storage.using_mongo():
        print("Not connected to MongoDB. Check MONGODB_URI and that this computer's address is allowed in Atlas.")
        return 1
    if source.exists():
        print(f"Accounts copied to Atlas: {storage.import_payload(json.loads(source.read_text(encoding='utf-8')))}. {source} was left in place.")
    else:
        print(f"No local data at {source}, so there was nothing to copy.")
    if not media.configured():
        print("Cloudinary is not set up, so files were not checked.")
        return 0
    done, failed = make_files_private()
    print(f"Files made private: {done}. Failed: {failed}.")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(run())
