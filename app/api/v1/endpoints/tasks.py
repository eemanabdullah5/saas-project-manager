import uuid
from typing import Optional

from fastapi import APIRouter, Depends, Query
from fastapi import status as http_status
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser, get_db
from app.core.cache import purge_project_cache
from app.core.rate_limiter import get_redis
from app.models.enums import TaskPriority, TaskStatus
from app.schemas.task import (
    TaskCreate,
    TaskListResponse,
    TaskResponse,
    TaskUpdate,
)
from app.services import task_service

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("", response_model=TaskListResponse)
async def list_tasks(
    user: CurrentUser,
    db: AsyncSession = Depends(get_db),
    project_id: Optional[uuid.UUID] = Query(default=None, description="Filter by project"),
    assignee_id: Optional[uuid.UUID] = Query(default=None, description="Filter by assignee"),
    task_status: Optional[TaskStatus] = Query(default=None, alias="status"),
    task_priority: Optional[TaskPriority] = Query(default=None, alias="priority"),
    skip: int = Query(default=0, ge=0, description="Records to skip"),
    limit: int = Query(default=100, ge=1, le=500, description="Page size"),
) -> TaskListResponse:
    tasks, total = await task_service.list_tasks(
        db,
        org_id=user.organization_id,
        project_id=project_id,
        assignee_id=assignee_id,
        task_status=task_status,
        task_priority=task_priority,
        skip=skip,
        limit=limit,
    )
    return TaskListResponse(items=tasks, total=total, skip=skip, limit=limit)


@router.get("/me", response_model=TaskListResponse)
async def list_my_tasks(
    user: CurrentUser,
    db: AsyncSession = Depends(get_db),
    task_status: Optional[TaskStatus] = Query(default=None, alias="status"),
    task_priority: Optional[TaskPriority] = Query(default=None, alias="priority"),
    skip: int = Query(default=0, ge=0, description="Records to skip"),
    limit: int = Query(default=100, ge=1, le=500, description="Page size"),
) -> TaskListResponse:
    """Tasks assigned to the current user, across every project in their org."""
    tasks, total = await task_service.list_tasks(
        db,
        org_id=user.organization_id,
        assignee_id=user.id,
        task_status=task_status,
        task_priority=task_priority,
        skip=skip,
        limit=limit,
    )
    return TaskListResponse(items=tasks, total=total, skip=skip, limit=limit)


@router.post("", response_model=TaskResponse, status_code=http_status.HTTP_201_CREATED)
async def create_task(
    body: TaskCreate,
    user: CurrentUser,
    db: AsyncSession = Depends(get_db),
    redis: Redis = Depends(get_redis),
) -> TaskResponse:
    task = await task_service.create_task(
        db, data=body, reporter_id=user.id, org_id=user.organization_id
    )
    # Cached project lists embed task counts — invalidate on task mutations
    await purge_project_cache(redis, user.organization_id)
    return task


@router.get("/{task_id}", response_model=TaskResponse)
async def get_task(
    task_id: uuid.UUID,
    user: CurrentUser,
    db: AsyncSession = Depends(get_db),
) -> TaskResponse:
    return await task_service.get_task_or_404(db, task_id, user.organization_id)


@router.patch("/{task_id}", response_model=TaskResponse)
async def update_task(
    task_id: uuid.UUID,
    body: TaskUpdate,
    user: CurrentUser,
    db: AsyncSession = Depends(get_db),
    redis: Redis = Depends(get_redis),
) -> TaskResponse:
    task = await task_service.update_task(
        db, task_id=task_id, data=body, org_id=user.organization_id
    )
    await purge_project_cache(redis, user.organization_id)
    return task


@router.delete("/{task_id}", status_code=http_status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: uuid.UUID,
    user: CurrentUser,
    db: AsyncSession = Depends(get_db),
    redis: Redis = Depends(get_redis),
) -> None:
    await task_service.delete_task(db, task_id, user.organization_id)
    await purge_project_cache(redis, user.organization_id)
