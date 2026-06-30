import uuid
from typing import Optional

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.enums import TaskPriority, TaskStatus
from app.models.project import Project
from app.models.task import Task
from app.schemas.task import TaskCreate, TaskUpdate


async def get_task_or_404(
    db: AsyncSession,
    task_id: uuid.UUID,
    org_id: uuid.UUID,
) -> Task:
    task = await db.scalar(
        select(Task).where(
            Task.id == task_id,
            Task.organization_id == org_id,  # ← tenant gate
        )
    )
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found.")
    return task


async def list_tasks(
    db: AsyncSession,
    org_id: uuid.UUID,
    project_id: Optional[uuid.UUID] = None,
    assignee_id: Optional[uuid.UUID] = None,
    task_status: Optional[TaskStatus] = None,
    task_priority: Optional[TaskPriority] = None,
    skip: int = 0,
    limit: int = 100,
) -> tuple[list[Task], int]:
    conditions = [Task.organization_id == org_id]  # ← tenant gate — always first
    if project_id is not None:
        conditions.append(Task.project_id == project_id)
    if assignee_id is not None:
        conditions.append(Task.assignee_id == assignee_id)
    if task_status is not None:
        conditions.append(Task.status == task_status)
    if task_priority is not None:
        conditions.append(Task.priority == task_priority)

    total: int = await db.scalar(select(func.count(Task.id)).where(*conditions)) or 0
    rows = list(
        await db.scalars(
            select(Task)
            .where(*conditions)
            .order_by(Task.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
    )
    return rows, total


async def create_task(
    db: AsyncSession,
    data: TaskCreate,
    reporter_id: uuid.UUID,
    org_id: uuid.UUID,
) -> Task:
    # Cross-tenant guard: the target project must belong to the same org.
    project_exists = await db.scalar(
        select(Project.id).where(
            Project.id == data.project_id,
            Project.organization_id == org_id,  # ← tenant gate
        )
    )
    if not project_exists:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found.")

    task = Task(
        **data.model_dump(),
        reporter_id=reporter_id,
        organization_id=org_id,  # ← always stamped from the authenticated user's org
    )
    db.add(task)
    await db.commit()
    await db.refresh(task)
    return task


async def update_task(
    db: AsyncSession,
    task_id: uuid.UUID,
    data: TaskUpdate,
    org_id: uuid.UUID,
) -> Task:
    task = await get_task_or_404(db, task_id, org_id)
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(task, field, value)
    await db.commit()
    await db.refresh(task)
    return task


async def delete_task(
    db: AsyncSession,
    task_id: uuid.UUID,
    org_id: uuid.UUID,
) -> None:
    task = await get_task_or_404(db, task_id, org_id)
    await db.delete(task)
    await db.commit()
