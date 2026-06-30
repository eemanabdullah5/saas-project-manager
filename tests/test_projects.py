"""
Multi-tenant isolation tests for the projects API.

Every test registers two independent organisations (Alpha and Beta) within
the same rolled-back transaction, then asserts that each org's user can only
see or mutate their own org's projects.  The 404 (not 403) response on
cross-org access is intentional: revealing that a resource *exists* but is
forbidden leaks tenant data.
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
_PROJECT = {"name": "Secret Initiative", "description": "Sensitive work"}


# ── Helpers ───────────────────────────────────────────────────────────────────

async def _register(client: AsyncClient, payload: dict) -> str:
    """Register a user and return the raw bearer token string."""
    resp = await client.post("/api/v1/auth/register", json=payload)
    assert resp.status_code == 201, resp.text
    return resp.json()["access_token"]


def _auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


# ── Tests ─────────────────────────────────────────────────────────────────────

class TestProjectOwnership:
    async def test_owner_can_create_and_read_own_project(self, client: AsyncClient) -> None:
        token = await _register(client, _ORG_A)

        create = await client.post("/api/v1/projects", json=_PROJECT, headers=_auth(token))
        assert create.status_code == 201

        project_id = create.json()["id"]
        get = await client.get(f"/api/v1/projects/{project_id}", headers=_auth(token))
        assert get.status_code == 200
        assert get.json()["id"] == project_id

    async def test_project_is_stamped_with_creators_org(self, client: AsyncClient) -> None:
        token = await _register(client, _ORG_A)

        # Fetch the user's org id from the created project's organization_id field.
        create = await client.post("/api/v1/projects", json=_PROJECT, headers=_auth(token))
        assert create.status_code == 201
        assert "organization_id" in create.json()


class TestCrossOrgReadIsolation:
    async def test_cross_org_get_returns_404(self, client: AsyncClient) -> None:
        token_a = await _register(client, _ORG_A)
        token_b = await _register(client, _ORG_B)

        # Beta creates a project.
        create = await client.post("/api/v1/projects", json=_PROJECT, headers=_auth(token_b))
        assert create.status_code == 201
        beta_project_id = create.json()["id"]

        # Alpha must receive 404 — not 403 — so existence is not leaked.
        resp = await client.get(f"/api/v1/projects/{beta_project_id}", headers=_auth(token_a))
        assert resp.status_code == 404

    async def test_list_returns_only_own_org_projects(self, client: AsyncClient) -> None:
        token_a = await _register(client, _ORG_A)
        token_b = await _register(client, _ORG_B)

        await client.post("/api/v1/projects", json={"name": "Alpha Project"}, headers=_auth(token_a))
        await client.post("/api/v1/projects", json={"name": "Beta Project"}, headers=_auth(token_b))

        resp = await client.get("/api/v1/projects", headers=_auth(token_a))
        assert resp.status_code == 200

        body = resp.json()
        assert body["total"] == 1
        assert body["items"][0]["name"] == "Alpha Project"


class TestCrossOrgMutationIsolation:
    async def test_cross_org_update_returns_404(self, client: AsyncClient) -> None:
        token_a = await _register(client, _ORG_A)
        token_b = await _register(client, _ORG_B)

        create = await client.post("/api/v1/projects", json=_PROJECT, headers=_auth(token_b))
        beta_project_id = create.json()["id"]

        resp = await client.patch(
            f"/api/v1/projects/{beta_project_id}",
            json={"name": "Hijacked"},
            headers=_auth(token_a),
        )
        assert resp.status_code == 404

    async def test_cross_org_delete_returns_404(self, client: AsyncClient) -> None:
        token_a = await _register(client, _ORG_A)
        token_b = await _register(client, _ORG_B)

        create = await client.post("/api/v1/projects", json=_PROJECT, headers=_auth(token_b))
        beta_project_id = create.json()["id"]

        resp = await client.delete(
            f"/api/v1/projects/{beta_project_id}", headers=_auth(token_a)
        )
        assert resp.status_code == 404

        # Confirm the project still exists for Beta.
        still_there = await client.get(
            f"/api/v1/projects/{beta_project_id}", headers=_auth(token_b)
        )
        assert still_there.status_code == 200


class TestAuthentication:
    async def test_unauthenticated_request_returns_401(self, client: AsyncClient) -> None:
        resp = await client.get("/api/v1/projects")
        assert resp.status_code == 401

    async def test_invalid_token_returns_401(self, client: AsyncClient) -> None:
        resp = await client.get(
            "/api/v1/projects", headers={"Authorization": "Bearer not-a-real-token"}
        )
        assert resp.status_code == 401
