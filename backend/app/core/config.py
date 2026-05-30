import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    GROQ_API_KEY: str     = os.getenv("GROQ_API_KEY", "")
    SECRET_KEY: str       = os.getenv("SECRET_KEY", "cureai_secret")
    DATABASE_URL: str     = os.getenv("DATABASE_URL", "sqlite:///./cureai.db")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7

settings = Settings()
