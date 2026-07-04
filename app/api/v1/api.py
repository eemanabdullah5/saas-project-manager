from fastapi import APIRouter

from app.api.v1.endpoints import (
    ai,
    auth,
    dashboard,
    notifications,
    organizations,
    projects,
    tasks,
    teams,
)

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(auth.router)
api_router.include_router(ai.router)
api_router.include_router(projects.router)
api_router.include_router(tasks.router)
api_router.include_router(teams.router)
api_router.include_router(organizations.router)
api_router.include_router(notifications.router)
api_router.include_router(dashboard.router)
