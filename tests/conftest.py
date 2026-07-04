"""
Shared test infrastructure.
"""
import sys
from collections.abc import AsyncGenerator
from unittest.mock import AsyncMock, MagicMock, patch

import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.pool import StaticPool

from app.core.config import settings
from app.core.db import Base, get_db
from app.main import app

# ── Force Windows Selector Event Loop Policy ─────────────────────────────────
if sys.platform == "win32":
    import asyncio
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
# ─────────────────────────────────────────────────────────────────────────────

# Instant local SQLite instance for high-speed offline testing
_TEST_DB_URL = "sqlite+aiosqlite:///./test.db"
_test_engine = create_async_engine(
    _TEST_DB_URL, 
    echo=False,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool
)


def _make_mock_redis() -> MagicMock:
    """Return a MagicMock that satisfies every Redis call made by the app."""
    m = MagicMock()
    m.get = AsyncMock(return_value=None)
    m.set = AsyncMock(return_value=True)
    m.eval = AsyncMock(return_value=1)
    m.scan = AsyncMock(return_value=(0, []))
    m.delete = AsyncMock(return_value=1)
    m.aclose = AsyncMock()
    return m


# ── Schema lifecycle ──────────────────────────────────────────────────────────

@pytest_asyncio.fixture(scope="session", autouse=True)
async def _create_tables() -> AsyncGenerator[None, None]:
    """Drop-and-recreate the full schema once per test session."""
    # Ensure app state has redis available globally right from the start
    app.state.redis = _make_mock_redis()
    
    async with _test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
    yield
    # ── Commented out below to preserve test.db on your hard drive ───────────
    # async with _test_engine.begin() as conn:
    #     await conn.run_sync(Base.metadata.drop_all)
    # await _test_engine.dispose()


# ── Per-test DB session ───────────────────────────────────────────────────────

@pytest_asyncio.fixture(autouse=True)
async def db_session() -> AsyncGenerator[AsyncSession, None]:
    """Yield a fresh isolated AsyncSession and force schema cleaning for SQLite."""
    async with _test_engine.connect() as conn:
        session = AsyncSession(bind=conn, expire_on_commit=False)
        try:
            yield session
        finally:
            await session.close()
            
    # Clean the tables explicitly between runs to guarantee isolation on SQLite
    async with _test_engine.begin() as conn:
        for table in reversed(Base.metadata.sorted_tables):
            await conn.execute(table.delete())


# ── HTTP client ───────────────────────────────────────────────────────────────

@pytest_asyncio.fixture
async def client(db_session: AsyncSession) -> AsyncGenerator[AsyncClient, None]:
    """AsyncClient wired to the test DB and a fully mocked Redis."""
    mock_redis = app.state.redis

    async def _override_get_db() -> AsyncGenerator[AsyncSession, None]:
        yield db_session

    app.dependency_overrides[get_db] = _override_get_db

    with (
        patch("app.main.ConnectionPool"),
        patch("app.main.Redis", return_value=mock_redis),
        patch("app.services.auth_service.send_welcome_email"),
    ):
        async with AsyncClient(
            transport=ASGITransport(app=app), base_url="http://test"
        ) as ac:
            yield ac

    app.dependency_overrides.clear()