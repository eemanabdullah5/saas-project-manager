"""
Multi-tenant isolation tests for the dashboard summary endpoint.
"""
from httpx import AsyncClient

_ORG_A = {
    "email": "alice@alpha.com",
    "password": "alice-pass-123",
    "full_name": "Alice Alpha",
    "organization_name": "Alpha Corp",
    "organization_slug": "alpha-corp",
}
_ORG_B = {
    "email": "bob@beta.com",
    "password": "bob-pass-456",
    "full_name": "Bob Beta",
    "organization_name": "Beta Corp",
    "organization_slug": "beta-corp",
}


async def _register(client: AsyncClient, payload: dict) -> str:
    resp = await client.post("/api/v1/auth/register", json=payload)
    assert resp.status_code == 201, resp.text
    return resp.json()["access_token"]


def _auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


class TestDashboardSummary:
    async def test_empty_workspace_returns_zero_counts(self, client: AsyncClient) -> None:
        token = await _register(client, _ORG_A)

        resp = await client.get("/api/v1/dashboard/summary", headers=_auth(token))
        assert resp.status_code == 200
        assert resp.json() == {
            "active_projects": 0,
            "total_tasks_assigned": 0,
            "completed_tasks": 0,
        }

    async def test_counts_reflect_own_projects_and_tasks(self, client: AsyncClient) -> None:
        token = await _register(client, _ORG_A)

        project = await client.post(
            "/api/v1/projects", json={"name": "Launch"}, headers=_auth(token)
        )
        project_id = project.json()["id"]

        me = await client.get("/api/v1/auth/me", headers=_auth(token))
        user_id = me.json()["id"]

        await client.post(
            "/api/v1/tasks",
            json={"project_id": project_id, "title": "Write docs", "assignee_id": user_id},
            headers=_auth(token),
        )
        done_task = await client.post(
            "/api/v1/tasks",
            json={"project_id": project_id, "title": "Ship it", "assignee_id": user_id},
            headers=_auth(token),
        )
        await client.patch(
            f"/api/v1/tasks/{done_task.json()['id']}",
            json={"status": "done"},
            headers=_auth(token),
        )

        resp = await client.get("/api/v1/dashboard/summary", headers=_auth(token))
        assert resp.status_code == 200
        assert resp.json() == {
            "active_projects": 1,
            "total_tasks_assigned": 2,
            "completed_tasks": 1,
        }

    async def test_cross_org_data_is_not_counted(self, client: AsyncClient) -> None:
        token_a = await _register(client, _ORG_A)
        token_b = await _register(client, _ORG_B)

        project = await client.post(
            "/api/v1/projects", json={"name": "Beta Project"}, headers=_auth(token_b)
        )
        project_id = project.json()["id"]

        me_b = await client.get("/api/v1/auth/me", headers=_auth(token_b))
        user_b_id = me_b.json()["id"]

        await client.post(
            "/api/v1/tasks",
            json={"project_id": project_id, "title": "Beta task", "assignee_id": user_b_id},
            headers=_auth(token_b),
        )

        resp = await client.get("/api/v1/dashboard/summary", headers=_auth(token_a))
        assert resp.status_code == 200
        assert resp.json() == {
            "active_projects": 0,
            "total_tasks_assigned": 0,
            "completed_tasks": 0,
        }
