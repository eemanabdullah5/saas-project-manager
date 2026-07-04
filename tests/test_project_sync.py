"""
Regression tests for the projects dashboard sync bugs:

1. Project progress — list and detail responses must carry task counts
   (total_tasks / completed_tasks) computed from the tasks table.
2. Project deletion — deleting a project with tasks must cascade cleanly
   instead of failing on the tasks.project_id FK constraint.
"""
from httpx import AsyncClient

_ORG = {
    "email": "casey@sync.com",
    "password": "casey-pass-789",
    "full_name": "Casey Sync",
    "organization_name": "Sync Corp",
    "organization_slug": "sync-corp",
}


async def _register(client: AsyncClient, payload: dict) -> str:
    resp = await client.post("/api/v1/auth/register", json=payload)
    assert resp.status_code == 201, resp.text
    return resp.json()["access_token"]


def _auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


async def _create_project_with_tasks(
    client: AsyncClient, token: str, done: int, open_: int
) -> str:
    create = await client.post(
        "/api/v1/projects", json={"name": "Sync Project"}, headers=_auth(token)
    )
    assert create.status_code == 201, create.text
    project_id = create.json()["id"]

    for i in range(done):
        resp = await client.post(
            "/api/v1/tasks",
            json={"project_id": project_id, "title": f"done-{i}", "status": "done"},
            headers=_auth(token),
        )
        assert resp.status_code == 201, resp.text
    for i in range(open_):
        resp = await client.post(
            "/api/v1/tasks",
            json={"project_id": project_id, "title": f"open-{i}", "status": "todo"},
            headers=_auth(token),
        )
        assert resp.status_code == 201, resp.text
    return project_id


class TestProjectProgressCounts:
    async def test_list_includes_task_counts(self, client: AsyncClient) -> None:
        token = await _register(client, _ORG)
        await _create_project_with_tasks(client, token, done=2, open_=3)

        resp = await client.get("/api/v1/projects", headers=_auth(token))
        assert resp.status_code == 200
        item = resp.json()["items"][0]
        assert item["total_tasks"] == 5
        assert item["completed_tasks"] == 2

    async def test_detail_includes_task_counts(self, client: AsyncClient) -> None:
        token = await _register(client, _ORG)
        project_id = await _create_project_with_tasks(client, token, done=1, open_=1)

        resp = await client.get(f"/api/v1/projects/{project_id}", headers=_auth(token))
        assert resp.status_code == 200
        assert resp.json()["total_tasks"] == 2
        assert resp.json()["completed_tasks"] == 1

    async def test_counts_update_when_task_completed(self, client: AsyncClient) -> None:
        token = await _register(client, _ORG)
        project_id = await _create_project_with_tasks(client, token, done=0, open_=1)

        tasks = await client.get(
            f"/api/v1/tasks?project_id={project_id}", headers=_auth(token)
        )
        task_id = tasks.json()["items"][0]["id"]
        patch = await client.patch(
            f"/api/v1/tasks/{task_id}", json={"status": "done"}, headers=_auth(token)
        )
        assert patch.status_code == 200

        resp = await client.get(f"/api/v1/projects/{project_id}", headers=_auth(token))
        assert resp.json()["completed_tasks"] == 1

    async def test_project_without_tasks_reports_zero(self, client: AsyncClient) -> None:
        token = await _register(client, _ORG)
        create = await client.post(
            "/api/v1/projects", json={"name": "Empty"}, headers=_auth(token)
        )
        resp = await client.get(
            f"/api/v1/projects/{create.json()['id']}", headers=_auth(token)
        )
        assert resp.json()["total_tasks"] == 0
        assert resp.json()["completed_tasks"] == 0


class TestProjectCascadeDelete:
    async def test_delete_project_with_tasks_succeeds(self, client: AsyncClient) -> None:
        token = await _register(client, _ORG)
        project_id = await _create_project_with_tasks(client, token, done=1, open_=2)

        resp = await client.delete(
            f"/api/v1/projects/{project_id}", headers=_auth(token)
        )
        assert resp.status_code == 204, resp.text

        gone = await client.get(f"/api/v1/projects/{project_id}", headers=_auth(token))
        assert gone.status_code == 404

    async def test_delete_removes_child_tasks(self, client: AsyncClient) -> None:
        token = await _register(client, _ORG)
        project_id = await _create_project_with_tasks(client, token, done=1, open_=1)

        resp = await client.delete(
            f"/api/v1/projects/{project_id}", headers=_auth(token)
        )
        assert resp.status_code == 204

        # No orphaned tasks left behind for the org
        tasks = await client.get("/api/v1/tasks", headers=_auth(token))
        assert tasks.status_code == 200
        assert tasks.json()["total"] == 0
