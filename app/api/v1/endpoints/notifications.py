from fastapi import APIRouter

from app.api.deps import CurrentUser
from app.schemas.notification import NotificationListResponse

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get(
    "",
    response_model=NotificationListResponse,
    summary="List notifications for the current user",
)
async def list_notifications(user: CurrentUser) -> NotificationListResponse:
    # No Notification model/table yet — returns an empty feed so the frontend
    # has a stable contract to build against until the feature is implemented.
    return NotificationListResponse(items=[], total=0)
