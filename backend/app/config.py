import os
from pydantic import field_validator
from pydantic_settings import BaseSettings
from functools import lru_cache


def _normalize_api_key(value: str) -> str:
    if not value:
        return ""
    lower = value.lower()
    if "your_" in lower and "key" in lower:
        return ""
    return value


class Settings(BaseSettings):
    PROJECT_NAME: str = "FoodTrail AI"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"

    # Database - SQLite default, switch to MySQL via .env
    DATABASE_URL: str = "sqlite+aiosqlite:///./foodtrail_ai.db"

    # Auth
    SECRET_KEY: str = "foodtrail-ai-super-secret-key-change-in-production-2026"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days for dev
    REFRESH_TOKEN_EXPIRE_DAYS: int = 30

    # External APIs
    GROQ_API_KEY: str = ""
    GEOAPIFY_API_KEY: str = ""
    OPENTRIPMAP_API_KEY: str = ""
    UNSPLASH_ACCESS_KEY: str = ""

    # Google OAuth
    GOOGLE_CLIENT_ID: str = ""
    GOOGLE_CLIENT_SECRET: str = ""

    # Rate limiting
    RATE_LIMIT: str = "100/minute"

    @field_validator("GEOAPIFY_API_KEY", "OPENTRIPMAP_API_KEY", mode="before")
    @classmethod
    def validate_api_key(cls, value: str) -> str:
        return _normalize_api_key(value)

    class Config:
        env_file = ".env"
        case_sensitive = True


@lru_cache()
def get_settings():
    return Settings()


settings = get_settings()
