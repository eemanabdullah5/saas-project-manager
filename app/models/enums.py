import enum


class UserRole(str, enum.Enum):
    owner = "owner"
    admin = "admin"
    member = "member"


class ProjectStatus(str, enum.Enum):
    active = "active"
    archived = "archived"
    completed = "completed"


class TaskStatus(str, enum.Enum):
    todo = "todo"
    in_progress = "in_progress"
    in_review = "in_review"
    done = "done"


class TaskPriority(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"


class NotificationPreference(str, enum.Enum):
    none = "none"
    at_deadline = "at_deadline"
    one_day_before = "one_day_before"
    daily = "daily"
