import uuid
from typing import Optional

from fastapi import HTTPException, status
from sqlalchemy import case, delete as sql_delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.enums import ProjectStatus, TaskStatus
from app.models.project import Project
from app.models.task import Task
from app.schemas.project import ProjectCreate, ProjectUpdate


async def attach_task_counts(db: AsyncSession, projects: list[Project]) -> list[Project]:
    """Annotate each project with total_tasks / completed_tasks in one grouped query.

    The attributes are plain instance attrs (not columns); ProjectResponse picks
    them up via from_attributes, defaulting to 0 for projects without tasks.
    """
    ids = [p.id for p in projects]
    if not ids:
        return projects

    rows = await db.execute(
        select(
            Task.project_id,
            func.count(Task.id),
            func.count(case((Task.status == TaskStatus.done, 1))),
        )
        .where(Task.project_id.in_(ids))
        .group_by(Task.project_id)
    )
    counts = {project_id: (total, done) for project_id, total, done in rows}

    for project in projects:
        total, done = counts.get(project.id, (0, 0))
        project.total_tasks = total
        project.completed_tasks = done
    return projects


async def get_project_or_404(
    db: AsyncSession,
    project_id: uuid.UUID,
    org_id: uuid.UUID,
) -> Project:
    project = await db.scalar(
        select(Project).where(
            Project.id == project_id,
            Project.organization_id == org_id,  # ← tenant gate
        )
    )
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found.")
    return project


async def list_projects(
    db: AsyncSession,
    org_id: uuid.UUID,
    skip: int = 0,
    limit: int = 100,
    project_status: Optional[ProjectStatus] = None,
) -> tuple[list[Project], int]:
    conditions = [Project.organization_id == org_id]  # ← tenant gate — always first
    if project_status is not None:
        conditions.append(Project.status == project_status)

    total: int = await db.scalar(select(func.count(Project.id)).where(*conditions)) or 0
    rows = list(
        await db.scalars(
            select(Project)
            .where(*conditions)
            .order_by(Project.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
    )
    await attach_task_counts(db, rows)
    return rows, total


async def create_project(
    db: AsyncSession,
    data: ProjectCreate,
    owner_id: uuid.UUID,
    org_id: uuid.UUID,
) -> Project:
    project = Project(
        **data.model_dump(),
        owner_id=owner_id,
        organization_id=org_id,  # ← always stamped from the authenticated user's org
    )
    db.add(project)
    await db.commit()
    await db.refresh(project)
    return project


async def update_project(
    db: AsyncSession,
    project_id: uuid.UUID,
    data: ProjectUpdate,
    org_id: uuid.UUID,
) -> Project:
    project = await get_project_or_404(db, project_id, org_id)
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(project, field, value)
    await db.commit()
    await db.refresh(project)
    return project


async def delete_project(
    db: AsyncSession,
    project_id: uuid.UUID,
    org_id: uuid.UUID,
) -> None:
    project = await get_project_or_404(db, project_id, org_id)
    # Explicit bulk delete of child tasks — one statement, works regardless of
    # whether the DB enforces the FK's ON DELETE CASCADE (SQLite tests don't).
    await db.execute(sql_delete(Task).where(Task.project_id == project.id))
    await db.delete(project)
    await db.commit()
