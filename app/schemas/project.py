import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from app.models.enums import ProjectStatus


class ProjectCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    description: Optional[str] = None
    team_id: Optional[uuid.UUID] = None
    status: ProjectStatus = ProjectStatus.active


class ProjectUpdate(BaseModel):
    """All fields optional — only supplied fields are written (PATCH semantics)."""

    name: Optional[str] = Field(default=None, min_length=1, max_length=255)
    description: Optional[str] = None
    team_id: Optional[uuid.UUID] = None
    owner_id: Optional[uuid.UUID] = None
    status: Optional[ProjectStatus] = None


class ProjectResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    organization_id: uuid.UUID
    team_id: Optional[uuid.UUID]
    owner_id: Optional[uuid.UUID]
    name: str
    description: Optional[str]
    status: ProjectStatus
    created_at: datetime
    updated_at: datetime
    # Computed from tasks at read time — not columns on the projects table
    total_tasks: int = 0
    completed_tasks: int = 0


class ProjectListResponse(BaseModel):
    items: list[ProjectResponse]
    total: int
    skip: int
    limit: int


class AttachmentResponse(BaseModel):
    key: str
    url: str
