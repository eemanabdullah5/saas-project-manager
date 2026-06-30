from fastapi import HTTPException, Request
from fastapi import status as http_status
from redis.asyncio import Redis

# Atomic fixed-window counter.
# KEYS[1] = per-user key    ARGV[1] = max_requests    ARGV[2] = window_seconds
# Returns current count, or -1 when the limit is exceeded.
_RATE_LIMIT_SCRIPT = """
local current = tonumber(redis.call('INCR', KEYS[1]))
if current == 1 then
    redis.call('EXPIRE', KEYS[1], tonumber(ARGV[2]))
end
if current > tonumber(ARGV[1]) then
    return -1
end
return current
"""


async def get_redis(request: Request) -> Redis:
    """FastAPI dependency — returns the shared Redis client from app.state."""
    return request.app.state.redis


def make_rate_limiter(max_requests: int = 60, window_seconds: int = 60):
    """
    Factory that returns a FastAPI dependency enforcing a per-user fixed-window
    rate limit.  The import of CurrentUser is deferred to avoid a top-level
    app.core → app.api import cycle.
    """
    from app.api.deps import CurrentUser  # deferred: safe, not circular

    async def _rate_limit(request: Request, user: CurrentUser) -> None:  # type: ignore[valid-type]
        redis: Redis = request.app.state.redis
        key = f"rl:{user.id}"
        try:
            result = await redis.eval(
                _RATE_LIMIT_SCRIPT,
                1,              # numkeys
                key,            # KEYS[1]
                max_requests,   # ARGV[1]
                window_seconds, # ARGV[2]
            )
            if result == -1:
                raise HTTPException(
                    status_code=http_status.HTTP_429_TOO_MANY_REQUESTS,
                    detail=(
                        f"Rate limit exceeded: {max_requests} requests "
                        f"per {window_seconds}s. Try again later."
                    ),
                    headers={"Retry-After": str(window_seconds)},
                )
        except HTTPException:
            raise
        except Exception:
            pass  # Fail open — Redis outage must not block legitimate requests

    return _rate_limit


# Default: 60 requests per 60-second window, used across all project routes.
rate_limit = make_rate_limiter(max_requests=60, window_seconds=60)
