from pydantic_settings import BaseSettings
from pathlib import Path

# Absolute path to .env: subscription-tracker/.env
_env_path = Path(__file__).resolve().parent.parent / ".env"

class Settings(BaseSettings):
    database_url: str
    secret_key: str
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 15
    refresh_token_expire_days: int = 7
    redis_url: str = "redis://localhost:6379"
    allowed_origins: str = "http://localhost:5173"
    environment: str = "development"
    google_client_id: str = ""
    google_client_secret: str = ""
    gmail_redirect_uri: str = "http://localhost:8000/api/v1/gmail/callback"
    frontend_url: str = "http://localhost:5173"
    tmdb_api_key: str = ""
    youtube_api_key: str = ""
    razorpay_key_id: str = ""
    razorpay_key_secret: str = ""
    razorpay_webhook_secret: str = ""

    @property
    def origins_list(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",")]

    model_config = {
        "env_file": str(_env_path),
        "extra": "ignore"
    }

settings = Settings()
