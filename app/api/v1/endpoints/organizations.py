from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser
from app.core.db import get_db
from app.models.enums import UserRole
from app.schemas.organization import OrganizationResponse, OrganizationUpdate
from app.services import organization_service

router = APIRouter(prefix="/organizations", tags=["organizations"])


@router.get(
    "/me",
    response_model=OrganizationResponse,
    summary="Get the current user's organization",
)
async def get_my_organization(
    user: CurrentUser,
    db: AsyncSession = Depends(get_db),
) -> OrganizationResponse:
    return await organization_service.get_organization_or_404(db, user.organization_id)


@router.patch(
    "/me",
    response_model=OrganizationResponse,
    summary="Update the current user's organization (owner/admin only)",
)
async def update_my_organization(
    body: OrganizationUpdate,
    user: CurrentUser,
    db: AsyncSession = Depends(get_db),
) -> OrganizationResponse:
    if user.role not in (UserRole.owner, UserRole.admin):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only owners and admins can update organization settings.",
        )
    return await organization_service.update_organization(db, user.organization_id, body)
