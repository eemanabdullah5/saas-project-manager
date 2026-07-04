from pydantic import BaseModel


class DashboardSummary(BaseModel):
    active_projects: int
    total_tasks_assigned: int
    completed_tasks: int
