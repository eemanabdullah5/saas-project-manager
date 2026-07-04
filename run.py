"""Dev server entrypoint.

On Windows, asyncio's default ProactorEventLoop is incompatible with
psycopg's async mode. The event loop policy must be switched to the
selector-based loop before uvicorn (via asyncio.run) creates the loop,
so this has to happen here rather than in app/main.py — by the time
that module is imported, the loop already exists.
"""
import asyncio
import sys

if sys.platform == "win32":
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())

import uvicorn

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
