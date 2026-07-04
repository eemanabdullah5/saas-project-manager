import uuid

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.enums import ProjectStatus, TaskStatus
from app.models.project import Project
from app.models.task import Task
from app.schemas.dashboard import DashboardSummary


async def get_summary(
    db: AsyncSession,
    org_id: uuid.UUID,
    user_id: uuid.UUID,
) -> DashboardSummary:
    active_projects: int = (
        await db.scalar(
            select(func.count(Project.id)).where(
                Project.organization_id == org_id,  # ← tenant gate
                Project.status == ProjectStatus.active,
            )
        )
        or 0
    )

    total_tasks_assigned: int = (
        await db.scalar(
            select(func.count(Task.id)).where(
                Task.organization_id == org_id,  # ← tenant gate
                Task.assignee_id == user_id,
            )
        )
        or 0
    )

    completed_tasks: int = (
        await db.scalar(
            select(func.count(Task.id)).where(
                Task.organization_id == org_id,  # ← tenant gate
                Task.assignee_id == user_id,
                Task.status == TaskStatus.done,
            )
        )
        or 0
    )

    return DashboardSummary(
        active_projects=active_projects,
        total_tasks_assigned=total_tasks_assigned,
        completed_tasks=completed_tasks,
    )
