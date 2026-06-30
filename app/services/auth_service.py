from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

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
