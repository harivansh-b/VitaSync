from __future__ import annotations

import os
from typing import BinaryIO

import cloudinary
import cloudinary.uploader


def configured() -> bool:
    return all(os.getenv(name) for name in ("CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"))


def upload(file: BinaryIO, *, filename: str, user_id: str) -> dict[str, str]:
    if not configured():
        raise RuntimeError("Cloudinary is not configured")
    cloudinary.config(
        cloud_name=os.environ["CLOUDINARY_CLOUD_NAME"],
        api_key=os.environ["CLOUDINARY_API_KEY"],
        api_secret=os.environ["CLOUDINARY_API_SECRET"],
        secure=True,
    )
    result = cloudinary.uploader.upload(
        file,
        resource_type="auto",
        folder=f"vitasync/{user_id}",
        public_id=filename.rsplit(".", 1)[0][:120],
        use_filename=True,
        unique_filename=True,
    )
    return {"url": result["secure_url"], "public_id": result["public_id"]}


def delete(public_id: str) -> None:
    if not configured():
        return
    cloudinary.config(
        cloud_name=os.environ["CLOUDINARY_CLOUD_NAME"],
        api_key=os.environ["CLOUDINARY_API_KEY"],
        api_secret=os.environ["CLOUDINARY_API_SECRET"],
        secure=True,
    )
    cloudinary.uploader.destroy(public_id, resource_type="auto", invalidate=True)
