from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )

    # Application
    app_env: str = "development"
    secret_key: str

    # Database — keep as str; pydantic Url objects need str() for SQLAlchemy
    database_url: str

    # Redis
    redis_url: str = "redis://localhost:6379/0"

    # JWT
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30

    # Celery
    celery_broker_url: str = "redis://localhost:6379/0"
    celery_result_backend: str = "redis://localhost:6379/1"

    # AWS S3
    aws_access_key_id: str | None = None
    aws_secret_access_key: str | None = None
    aws_storage_bucket_name: str = "your-s3-bucket"
    aws_region: str = "us-east-1"

    # Google OAuth
    google_client_id: str | None = None
    google_client_secret: str | None = None

    # Google Stitch (design import — used by one-off design-fetch scripts, not the API itself)
    stitch_api_key: str | None = None

    # Google Gemini (AI project summaries) — reads the GEMINI_API_KEY env var
    gemini_api_key: str | None = None

    @property
    def is_development(self) -> bool:
        return self.app_env == "development"

    @property
    def is_production(self) -> bool:
        return self.app_env == "production"


settings = Settings()
