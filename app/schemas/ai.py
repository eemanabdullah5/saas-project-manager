from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field

from app.models.enums import TaskPriority, TaskStatus


class AITaskInput(BaseModel):
    title: str = Field(max_length=500)
    status: TaskStatus
    priority: TaskPriority
    due_date: Optional[datetime] = None


class AISummaryRequest(BaseModel):
    project_name: str = Field(min_length=1, max_length=255)
    project_description: Optional[str] = Field(default=None, max_length=5000)
    # Column states — task counts per kanban column, e.g. {"todo": 4, "done": 9}
    column_counts: dict[str, int] = Field(default_factory=dict)
    # Active (not-done) tasks; capped so a huge board can't blow up the prompt
    tasks: list[AITaskInput] = Field(default_factory=list, max_length=200)


class AISummaryResponse(BaseModel):
    summary: str
    model: str
