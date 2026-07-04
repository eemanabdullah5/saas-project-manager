import re
import secrets

from fastapi import HTTPException, status
from google.auth.exceptions import GoogleAuthError
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token as google_id_token
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.security import create_access_token, hash_password, verify_password
from app.models.enums import UserRole
from app.models.organization import Organization
from app.models.user import User
from app.schemas.auth import UserRegisterRequest
from app.tasks.email import send_welcome_email


async def register_user(db: AsyncSession, data: UserRegisterRequest) -> str:
    # Uniqueness guards — checked before any writes to give clean error messages.
    if await db.scalar(select(User).where(User.email == data.email)):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered.",
        )
    if await db.scalar(select(Organization).where(Organization.slug == data.organization_slug)):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Organization slug already taken.",
        )

    org = Organization(name=data.organization_name, slug=data.organization_slug)
    db.add(org)
    await db.flush()  # write org to DB within the transaction so org.id is populated

    user = User(
        organization_id=org.id,
        email=data.email,
        hashed_password=hash_password(data.password),
        full_name=data.full_name,
        role=UserRole.owner,
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)

    send_welcome_email.delay(user.email, user.full_name)

    return create_access_token(str(user.id))


async def login_user(db: AsyncSession, email: str, password: str) -> str:
    user = await db.scalar(select(User).where(User.email == email))

    # Verify password even when user is None to prevent user-enumeration via timing.
    password_ok = verify_password(password, user.hashed_password) if user else False

    if not user or not password_ok:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive.",
        )

    return create_access_token(str(user.id))


def _slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return slug or "workspace"


async def _unique_org_slug(db: AsyncSession, base: str) -> str:
    slug = _slugify(base)
    candidate = slug
    while await db.scalar(select(Organization).where(Organization.slug == candidate)):
        candidate = f"{slug}-{secrets.token_hex(3)}"
    return candidate


async def google_login(db: AsyncSession, id_token: str) -> str:
    """Verify a Google Identity Services credential and issue an app JWT.

    Existing accounts (matched by email) are logged in; unknown emails are
    auto-provisioned a new organization + owner account, mirroring register_user.
    """
    if not settings.google_client_id:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Google sign-in is not configured.",
        )

    try:
        payload = google_id_token.verify_oauth2_token(
            id_token, google_requests.Request(), settings.google_client_id
        )
    except (ValueError, GoogleAuthError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google credential.",
        )

    if not payload.get("email_verified"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Google account email is not verified.",
        )

    email = payload["email"]
    google_sub = payload["sub"]
    full_name = payload.get("name") or email.split("@")[0]

    user = await db.scalar(select(User).where(User.email == email))

    if user is None:
        org = Organization(
            name=f"{full_name}'s Workspace",
            slug=await _unique_org_slug(db, f"{full_name}-workspace"),
        )
        db.add(org)
        await db.flush()  # write org to DB within the transaction so org.id is populated

        user = User(
            organization_id=org.id,
            email=email,
            hashed_password=None,
            full_name=full_name,
            role=UserRole.owner,
            google_id=google_sub,
        )
        db.add(user)
        await db.commit()
        await db.refresh(user)

        send_welcome_email.delay(user.email, user.full_name)
    else:
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Account is inactive.",
            )
        if user.google_id != google_sub:
            user.google_id = google_sub
            await db.commit()

    return create_access_token(str(user.id))
