import uuid
from typing import Optional

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.enums import ProjectStatus
from app.models.project import Project
from app.schemas.project import ProjectCreate, ProjectUpdate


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
    await db.delete(project)
    await db.commit()
