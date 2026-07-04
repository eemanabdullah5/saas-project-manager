from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser
from app.core.db import get_db
from app.schemas.auth import (
    GoogleAuthRequest,
    PasswordUpdate,
    TokenResponse,
    UserLoginRequest,
    UserRegisterRequest,
    UserResponse,
    UserUpdate,
)
from app.services import auth_service, user_service

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new organization and owner account",
)
async def register(
    body: UserRegisterRequest,
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    token = await auth_service.register_user(db, body)
    return TokenResponse(access_token=token)


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Authenticate and receive a JWT bearer token",
)
async def login(
    body: UserLoginRequest,
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    token = await auth_service.login_user(db, body.email, body.password)
    return TokenResponse(access_token=token)


@router.post(
    "/google",
    response_model=TokenResponse,
    summary="Sign in or provision an account via a Google ID token",
)
async def google_auth(
    body: GoogleAuthRequest,
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    token = await auth_service.google_login(db, body.id_token)
    return TokenResponse(access_token=token)


@router.get(
    "/me",
    response_model=UserResponse,
    summary="Get the current authenticated user's profile",
)
async def me(user: CurrentUser, db: AsyncSession = Depends(get_db)) -> UserResponse:
    return await user_service.build_profile(db, user)


@router.patch(
    "/me",
    response_model=UserResponse,
    summary="Update the current authenticated user's profile",
)
async def update_me(
    body: UserUpdate,
    user: CurrentUser,
    db: AsyncSession = Depends(get_db),
) -> UserResponse:
    user = await user_service.update_profile(db, user, body)
    return await user_service.build_profile(db, user)


@router.post(
    "/me/password",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Change the current authenticated user's password",
)
async def change_password(
    body: PasswordUpdate,
    user: CurrentUser,
    db: AsyncSession = Depends(get_db),
) -> None:
    await user_service.change_password(db, user, body)
