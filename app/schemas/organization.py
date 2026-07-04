import uuid
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class OrganizationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    slug: str
    is_active: bool


class OrganizationUpdate(BaseModel):
    """All fields optional — only supplied fields are written (PATCH semantics)."""

    name: Optional[str] = Field(default=None, min_length=1, max_length=255)
