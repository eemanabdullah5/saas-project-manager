from datetime import datetime, timezone

from fastapi import HTTPException, status
from google import genai
from google.genai import errors as genai_errors
from google.genai import types as genai_types

from app.core.config import settings
from app.schemas.ai import AISummaryRequest

MODEL = "gemini-2.5-flash"

# Stable system instruction — the Markdown section contract below is what the
# frontend's ReactMarkdown component mapping is styled against; keep in sync.
SYSTEM_PROMPT = """\
You are a senior program manager writing an executive project health summary for \
leadership. You will receive a snapshot of one project: its description, kanban \
column states, and the list of active tasks with priorities and deadlines.

Write a professional, concise summary in Markdown with exactly these sections:

## Health
One line: **On track**, **At risk**, or **Off track**, followed by a one-sentence rationale.

## Progress
2-3 sentences on completion state and momentum, grounded in the column counts.

## Risks & Blockers
Bullet list. Call out overdue tasks by name, deadline clustering, and any pile-up \
of high/critical priority work. If there are no material risks, say so in one line.

## Recommended Next Steps
2-3 specific, actionable bullets.

Rules: stay under 250 words; reference only tasks and numbers present in the data — \
never invent facts; use plain business language, no filler; output raw Markdown only, \
with no code fences around the document.\
"""


def build_snapshot(data: AISummaryRequest, now: datetime) -> str:
    """Render the request payload as a plain-text snapshot for the model."""
    lines = [
        f"Report date: {now:%Y-%m-%d}",
        f"Project: {data.project_name}",
        f"Description: {data.project_description or '(none provided)'}",
        "",
        "Column states (tasks per kanban column):",
    ]
    if data.column_counts:
        lines += [f"- {column}: {count}" for column, count in data.column_counts.items()]
    else:
        lines.append("- (no tasks)")

    lines += ["", f"Active tasks ({len(data.tasks)}):"]
    if data.tasks:
        for task in data.tasks:
            due = "no deadline"
            if task.due_date:
                delta_days = (task.due_date - now).days
                state = "OVERDUE" if task.due_date < now else f"due in {delta_days}d"
                due = f"due {task.due_date:%Y-%m-%d} ({state})"
            lines.append(
                f'- "{task.title}" — {task.status.value}, {task.priority.value} priority, {due}'
            )
    else:
        lines.append("- (none)")

    return "\n".join(lines)


def _clean_markdown(text: str) -> str:
    """Strip a wrapping ```markdown fence if the model adds one despite instructions."""
    text = text.strip()
    if text.startswith("```"):
        first_newline = text.find("\n")
        if first_newline != -1 and text.endswith("```"):
            text = text[first_newline + 1 : -3].strip()
    return text


async def generate_project_summary(data: AISummaryRequest) -> tuple[str, str]:
    """Call Gemini and return (summary_markdown, model_id)."""
    if not settings.gemini_api_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI summaries are not configured. Set GEMINI_API_KEY on the server.",
        )

    client = genai.Client(api_key=settings.gemini_api_key)
    snapshot = build_snapshot(data, now=datetime.now(timezone.utc))

    try:
        # client.aio is the async surface of client.models.generate_content —
        # same call shape, but it doesn't block the FastAPI event loop.
        response = await client.aio.models.generate_content(
            model=MODEL,
            contents=snapshot,
            config=genai_types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
            ),
        )
    except genai_errors.APIError as exc:
        if exc.code == 429:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="AI service is rate limited. Try again in a minute.",
            )
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"AI service error ({exc.code}).",
        )

    summary = _clean_markdown(response.text or "")
    if not summary:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="AI service returned an empty summary.",
        )
    return summary, MODEL
