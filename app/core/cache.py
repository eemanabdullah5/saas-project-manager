import uuid

from redis.asyncio import Redis


async def purge_project_cache(redis: Redis, org_id: uuid.UUID) -> None:
    """Delete all cached project list pages for an org.

    Called after project mutations AND task mutations — the cached list payload
    embeds per-project task counts, so task changes invalidate it too.
    """
    try:
        cursor = 0
        while True:
            cursor, keys = await redis.scan(
                cursor, match=f"cache:projects:{org_id}:*", count=100
            )
            if keys:
                await redis.delete(*keys)
            if cursor == 0:
                break
    except Exception:
        pass  # Non-fatal — stale cache expires on its own within 60 s
