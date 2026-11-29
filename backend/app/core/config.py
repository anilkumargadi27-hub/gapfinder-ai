import os
from typing import List
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "GapFinder AI"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    
    # Environment & Secrets
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-2.5-flash"
    EMBEDDING_MODEL: str = "text-embedding-004"
    JWT_SECRET_KEY: str = "gapfinder_super_secret_jwt_key_hackathon_2026_x89f"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # Storage Paths
    DATABASE_URL: str = "sqlite:///./storage/gapfinder.db"
    CHROMA_DB_PATH: str = "./storage/chroma_db"
    UPLOAD_DIR: str = "./storage/uploads"
    SAMPLE_DATA_DIR: str = "./sample_data"
    
    # App Settings
    FRONTEND_URL: str = "http://localhost:5173"
    DEMO_MODE: bool = True
    DEBUG: bool = True
    
    # RAG Settings
    CHUNK_SIZE: int = 700
    CHUNK_OVERLAP: int = 120
    SIMILARITY_THRESHOLD: float = 0.55
    TOP_K_RETRIEVAL: int = 4
    
    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ]

    class Config:
        env_file = ".env"
        extra = "allow"

settings = Settings()

# Ensure directories exist
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.CHROMA_DB_PATH, exist_ok=True)
os.makedirs(os.path.dirname(settings.DATABASE_URL.replace("sqlite:///", "")), exist_ok=True)
