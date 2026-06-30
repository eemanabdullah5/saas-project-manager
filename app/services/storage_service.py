import asyncio
import re
import uuid as _uuid
from pathlib import Path

import boto3
from fastapi import UploadFile

from app.core.config import settings


def _make_key(filename: str | None, prefix: str) -> str:
    """Return a unique, path-safe S3 object key under *prefix*.

    Strips directory components, collapses unsafe characters in the stem to
    underscores, and prepends a UUID hex so concurrent uploads of identically
    named files never collide.
    """
    name = Path(filename or "upload")
    safe_stem = re.sub(r"[^\w\-]", "_", name.stem)[:100]
    suffix = name.suffix.lower()
    return f"{prefix}/{_uuid.uuid4().hex}_{safe_stem}{suffix}"


class S3StorageService:
    def __init__(self) -> None:
        self._client = boto3.client(
            "s3",
            aws_access_key_id=settings.aws_access_key_id,
            aws_secret_access_key=settings.aws_secret_access_key,
            region_name=settings.aws_region,
        )
        self._bucket = settings.aws_storage_bucket_name

    async def upload_file(self, file: UploadFile, prefix: str) -> str:
        """Upload *file* to S3 under *prefix* and return the resulting object key."""
        key = _make_key(file.filename, prefix)
        content = await file.read()
        await asyncio.to_thread(
            self._client.put_object,
            Bucket=self._bucket,
            Key=key,
            Body=content,
            ContentType=file.content_type or "application/octet-stream",
        )
        return key


storage_service = S3StorageService()
