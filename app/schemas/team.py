import uuid
from typing import Optional

from pydantic import BaseModel, ConfigDict

from app.models.enums import UserRole


class TeamMemberResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    full_name: str
    email: str
    role: UserRole


class TeamResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    organization_id: uuid.UUID
    name: str
    description: Optional[str]
    members: list[TeamMemberResponse]


class TeamListResponse(BaseModel):
    items: list[TeamResponse]
    total: int
