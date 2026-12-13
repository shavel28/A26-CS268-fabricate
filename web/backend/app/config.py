import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.getenv("SECRET_KEY")

    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL") or "sqlite:///fabricate.db"

    SQLALCHEMY_TRACK_MODIFICATIONS = False

# Neon memberi URL "postgresql://"; SQLAlchemy perlu nama drivernya.
if Config.SQLALCHEMY_DATABASE_URI.startswith(("postgres://", "postgresql://")):
    Config.SQLALCHEMY_DATABASE_URI = "postgresql+psycopg://" + Config.SQLALCHEMY_DATABASE_URI.split("://", 1)[1]
    Config.SQLALCHEMY_ENGINE_OPTIONS = {"pool_pre_ping": True, "connect_args": {"prepare_threshold": None}}
