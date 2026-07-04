import uuid

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.team import Team


async def list_teams(db: AsyncSession, org_id: uuid.UUID) -> tuple[list[Team], int]:
    conditions = [Team.organization_id == org_id]  # ← tenant gate — always first

    total: int = await db.scalar(select(func.count(Team.id)).where(*conditions)) or 0
    rows = list(
        await db.scalars(
            select(Team)
            .where(*conditions)
            .options(selectinload(Team.members))
            .order_by(Team.created_at.desc())
        )
    )
    return rows, total


async def get_team_or_404(db: AsyncSession, team_id: uuid.UUID, org_id: uuid.UUID) -> Team:
    team = await db.scalar(
        select(Team)
        .where(Team.id == team_id, Team.organization_id == org_id)  # ← tenant gate
        .options(selectinload(Team.members))
    )
    if not team:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Team not found.")
    return team
