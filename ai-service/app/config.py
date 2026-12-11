"""Configuration management using Pydantic Settings."""
from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    """Application settings loaded from .env or environment variables."""
    
    # Server
    PORT: int = 8000
    HOST: str = "0.0.0.0"
    LOG_LEVEL: str = "info"
    
    # Groq LLM
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "llama-3.3-70b-versatile"
    GROQ_TIMEOUT_SECONDS: int = 30
    GROQ_MAX_TOKENS: int = 1024
    
    # Backend
    BACKEND_URL: str = "http://localhost:5000"
    AI_SERVICE_KEY: str = "kotravai_internal_service_key_change_in_production"
    
    # CORS
    ALLOWED_ORIGINS: str = "http://localhost:5173,http://localhost:5000"
    
    # Cache
    CATALOGUE_CACHE_TTL: int = 120
    
    # Pricing (must match backend)
    DEFAULT_GST_RATE: int = 18
    DEFAULT_SHIPPING: int = 2500
    DEFAULT_CUSTOMISATION: int = 1500
    BULK_DISCOUNT_THRESHOLD: int = 50
    BULK_DISCOUNT_RATE: int = 5
    
    @property
    def origins_list(self) -> List[str]:
        """Parse comma-separated ALLOWED_ORIGINS into a list."""
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",")]
    
    model_config = {"env_file": ".env", "case_sensitive": True}


settings = Settings()
