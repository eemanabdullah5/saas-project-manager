from fastapi import APIRouter

from app.api.deps import CurrentUser
from app.schemas.ai import AISummaryRequest, AISummaryResponse
from app.services import ai_service

router = APIRouter(prefix="/ai", tags=["ai"])


@router.post(
    "/summary",
    response_model=AISummaryResponse,
    summary="Generate an executive project health summary with Claude",
)
async def generate_summary(body: AISummaryRequest, user: CurrentUser) -> AISummaryResponse:
    summary, model = await ai_service.generate_project_summary(body)
    return AISummaryResponse(summary=summary, model=model)
