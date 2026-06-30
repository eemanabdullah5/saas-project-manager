import uuid
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from fastapi import status as http_status
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser, get_db
from app.core.config import settings
from app.core.rate_limiter import get_redis, rate_limit
from app.models.enums import ProjectStatus
from app.schemas.project import (
    AttachmentResponse,
    ProjectCreate,
    ProjectListResponse,
    ProjectResponse,
    ProjectUpdate,
)
from app.services import project_service
from app.services.storage_service import storage_service

_ALLOWED_EXTENSIONS = frozenset({".jpg", ".jpeg", ".png", ".gif", ".webp", ".pdf"})

# Rate limit applied to every endpoint in this router (60 req/min per user).
router = APIRouter(
    prefix="/projects",
    tags=["projects"],
    dependencies=[Depends(rate_limit)],
)


async def _purge_project_cache(redis: Redis, org_id: uuid.UUID) -> None:
    """Delete all cached project list pages for an org after a mutation."""
    try:
        cursor = 0
        while True:
            cursor, keys = await redis.scan(
                cursor, match=f"cache:projects:{org_id}:*", count=100
            )
            if keys:
                await redis.delete(*keys)
            if cursor == 0:
                break
    except Exception:
        pass  # Non-fatal — stale cache expires on its own within 60 s


@router.get("", response_model=ProjectListResponse)
async def list_projects(
    user: CurrentUser,
    db: AsyncSession = Depends(get_db),
    redis: Redis = Depends(get_redis),
    skip: int = Query(default=0, ge=0, description="Records to skip"),
    limit: int = Query(default=100, ge=1, le=500, description="Page size"),
    project_status: Optional[ProjectStatus] = Query(default=None, alias="status"),
) -> ProjectListResponse:
    cache_key = f"cache:projects:{user.organization_id}:{skip}:{limit}:{project_status}"

    # Cache read — bypass PostgreSQL on hit
    try:
        cached = await redis.get(cache_key)
        if cached:
            return ProjectListResponse.model_validate_json(cached)
    except Exception:
        pass  # Fall through to DB on Redis failure

    projects, total = await project_service.list_projects(
        db,
        org_id=user.organization_id,
        skip=skip,
        limit=limit,
        project_status=project_status,
    )
    response = ProjectListResponse(items=projects, total=total, skip=skip, limit=limit)

    # Cache write — 60-second TTL
    try:
        await redis.set(cache_key, response.model_dump_json(), ex=60)
    except Exception:
        pass

    return response


@router.post("", response_model=ProjectResponse, status_code=http_status.HTTP_201_CREATED)
async def create_project(
    body: ProjectCreate,
    user: CurrentUser,
    db: AsyncSession = Depends(get_db),
    redis: Redis = Depends(get_redis),
) -> ProjectResponse:
    result = await project_service.create_project(
        db, data=body, owner_id=user.id, org_id=user.organization_id
    )
    await _purge_project_cache(redis, user.organization_id)
    return result


@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(
    project_id: uuid.UUID,
    user: CurrentUser,
    db: AsyncSession = Depends(get_db),
) -> ProjectResponse:
    return await project_service.get_project_or_404(db, project_id, user.organization_id)


@router.patch("/{project_id}", response_model=ProjectResponse)
async def update_project(
    project_id: uuid.UUID,
    body: ProjectUpdate,
    user: CurrentUser,
    db: AsyncSession = Depends(get_db),
    redis: Redis = Depends(get_redis),
) -> ProjectResponse:
    result = await project_service.update_project(
        db, project_id=project_id, data=body, org_id=user.organization_id
    )
    await _purge_project_cache(redis, user.organization_id)
    return result


@router.delete("/{project_id}", status_code=http_status.HTTP_204_NO_CONTENT)
async def delete_project(
    project_id: uuid.UUID,
    user: CurrentUser,
    db: AsyncSession = Depends(get_db),
    redis: Redis = Depends(get_redis),
) -> None:
    await project_service.delete_project(db, project_id, user.organization_id)
    await _purge_project_cache(redis, user.organization_id)


@router.post(
    "/{project_id}/attachments",
    response_model=AttachmentResponse,
    status_code=http_status.HTTP_201_CREATED,
    summary="Upload a file attachment to a project",
)
async def upload_attachment(
    project_id: uuid.UUID,
    user: CurrentUser,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
) -> AttachmentResponse:
    ext = Path(file.filename or "").suffix.lower()
    if ext not in _ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=http_status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=(
                f"File type '{ext or 'unknown'}' is not allowed. "
                f"Accepted extensions: {sorted(_ALLOWED_EXTENSIONS)}"
            ),
        )

    # Confirm the project belongs to this user's org before accepting bytes.
    await project_service.get_project_or_404(db, project_id, user.organization_id)

    prefix = f"attachments/{user.organization_id}/{project_id}"
    key = await storage_service.upload_file(file, prefix)
    url = (
        f"https://{settings.aws_storage_bucket_name}"
        f".s3.{settings.aws_region}.amazonaws.com/{key}"
    )
    return AttachmentResponse(key=key, url=url)
