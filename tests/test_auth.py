"""Integration tests for POST /api/v1/auth/register and /api/v1/auth/login."""
from httpx import AsyncClient

# Baseline payload reused (with overrides) across tests.
# Because each test gets its own rolled-back transaction, all tests start
# with an empty database so the same email/slug can be registered freely.
_USER = {
    "email": "alice@example.com",
    "password": "strongpass123",
    "full_name": "Alice Example",
    "organization_name": "Example Corp",
    "organization_slug": "example-corp",
}


class TestRegister:
    async def test_success_returns_201_and_bearer_token(self, client: AsyncClient) -> None:
        resp = await client.post("/api/v1/auth/register", json=_USER)

        assert resp.status_code == 201
        body = resp.json()
        assert body["token_type"] == "bearer"
        assert len(body["access_token"]) > 0

    async def test_duplicate_email_returns_409(self, client: AsyncClient) -> None:
        await client.post("/api/v1/auth/register", json=_USER)

        # Same email, different org slug — uniqueness check is on the email.
        duplicate = {**_USER, "organization_slug": "other-corp", "organization_name": "Other Corp"}
        resp = await client.post("/api/v1/auth/register", json=duplicate)

        assert resp.status_code == 409
        assert "Email" in resp.json()["detail"]

    async def test_duplicate_org_slug_returns_409(self, client: AsyncClient) -> None:
        await client.post("/api/v1/auth/register", json=_USER)

        # Same slug, different email.
        duplicate = {**_USER, "email": "bob@example.com"}
        resp = await client.post("/api/v1/auth/register", json=duplicate)

        assert resp.status_code == 409
        assert "slug" in resp.json()["detail"]

    async def test_password_too_short_returns_422(self, client: AsyncClient) -> None:
        payload = {**_USER, "password": "short", "email": "c@c.com", "organization_slug": "another-co"}
        resp = await client.post("/api/v1/auth/register", json=payload)

        assert resp.status_code == 422

    async def test_invalid_slug_format_returns_422(self, client: AsyncClient) -> None:
        # Slug must match ^[a-z0-9][a-z0-9-]*[a-z0-9]$ — uppercase is invalid.
        payload = {**_USER, "email": "d@d.com", "organization_slug": "UPPER_CASE"}
        resp = await client.post("/api/v1/auth/register", json=payload)

        assert resp.status_code == 422

    async def test_missing_required_field_returns_422(self, client: AsyncClient) -> None:
        payload = {k: v for k, v in _USER.items() if k != "full_name"}
        resp = await client.post("/api/v1/auth/register", json=payload)

        assert resp.status_code == 422


class TestLogin:
    async def test_valid_credentials_return_200_and_token(self, client: AsyncClient) -> None:
        await client.post("/api/v1/auth/register", json=_USER)

        resp = await client.post(
            "/api/v1/auth/login",
            json={"email": _USER["email"], "password": _USER["password"]},
        )

        assert resp.status_code == 200
        body = resp.json()
        assert "access_token" in body
        assert body["token_type"] == "bearer"

    async def test_wrong_password_returns_401(self, client: AsyncClient) -> None:
        await client.post("/api/v1/auth/register", json=_USER)

        resp = await client.post(
            "/api/v1/auth/login",
            json={"email": _USER["email"], "password": "totally-wrong"},
        )

        assert resp.status_code == 401

    async def test_unknown_email_returns_401(self, client: AsyncClient) -> None:
        resp = await client.post(
            "/api/v1/auth/login",
            json={"email": "nobody@nowhere.com", "password": "irrelevant"},
        )

        assert resp.status_code == 401

    async def test_unknown_and_wrong_password_return_same_status(self, client: AsyncClient) -> None:
        """Both cases must return 401 with the same detail to prevent user enumeration."""
        await client.post("/api/v1/auth/register", json=_USER)

        known_wrong = await client.post(
            "/api/v1/auth/login",
            json={"email": _USER["email"], "password": "wrong"},
        )
        unknown = await client.post(
            "/api/v1/auth/login",
            json={"email": "ghost@ghost.com", "password": "wrong"},
        )

        assert known_wrong.status_code == unknown.status_code == 401
        assert known_wrong.json()["detail"] == unknown.json()["detail"]
