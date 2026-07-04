import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser
from app.core.db import get_db
from app.schemas.team import TeamListResponse, TeamResponse
from app.services import team_service

router = APIRouter(prefix="/teams", tags=["teams"])


@router.get("", response_model=TeamListResponse)
async def list_teams(
    user: CurrentUser,
    db: AsyncSession = Depends(get_db),
) -> TeamListResponse:
    teams, total = await team_service.list_teams(db, org_id=user.organization_id)
    return TeamListResponse(items=teams, total=total)


@router.get("/{team_id}", response_model=TeamResponse)
async def get_team(
    team_id: uuid.UUID,
    user: CurrentUser,
    db: AsyncSession = Depends(get_db),
) -> TeamResponse:
    return await team_service.get_team_or_404(db, team_id, user.organization_id)
