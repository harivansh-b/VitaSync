"""Attached files, kept in Cloudinary as `authenticated` assets that open only through a signed link."""
from __future__ import annotations

import os
import time
from typing import BinaryIO
from uuid import uuid4

import cloudinary
import cloudinary.uploader
import cloudinary.utils

LINK_SECONDS = 300
KINDS = ("image", "raw", "video")


def configured() -> bool:
    return all(os.getenv(name) for name in ("CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"))


def _configure() -> None:
    if not configured():
        raise RuntimeError("Cloudinary is not configured")
    cloudinary.config(
        cloud_name=os.environ["CLOUDINARY_CLOUD_NAME"],
        api_key=os.environ["CLOUDINARY_API_KEY"],
        api_secret=os.environ["CLOUDINARY_API_SECRET"],
        secure=True,
    )


def _location(result: dict) -> dict[str, str | None]:
    return {"cloudinary_public_id": result["public_id"], "file_kind": result["resource_type"], "file_format": result.get("format"), "file_url": None}


def upload(file: BinaryIO, *, user_id: str) -> dict[str, str | None]:
    """Store a file and return the document fields that locate it."""
    _configure()
    # A random id: two files with the same name must not overwrite each other.
    return _location(cloudinary.uploader.upload(file, type="authenticated", resource_type="auto", folder=f"vitasync/{user_id}", public_id=uuid4().hex))


def link(public_id: str, kind: str, file_format: str | None) -> str:
    """A link that stops working after a few minutes."""
    _configure()
    return cloudinary.utils.private_download_url(public_id, file_format or "", resource_type=kind, type="authenticated", expires_at=int(time.time()) + LINK_SECONDS)


def make_private(public_id: str) -> dict[str, str | None]:
    """Turn a file stored publicly by an earlier version into a private one."""
    _configure()
    for kind in KINDS:
        try:
            return _location(cloudinary.uploader.rename(public_id, public_id, resource_type=kind, type="upload", to_type="authenticated", invalidate=True))
        except cloudinary.exceptions.NotFound:
            continue
    raise LookupError("The file is not in Cloudinary")


def delete(public_id: str) -> bool:
    """`auto` is only valid for uploads, so try each concrete type until one matches. Files from earlier versions are public."""
    _configure()
    return any(
        cloudinary.uploader.destroy(public_id, resource_type=kind, type=access, invalidate=True).get("result") == "ok"
        for access in ("authenticated", "upload")
        for kind in KINDS
    )
