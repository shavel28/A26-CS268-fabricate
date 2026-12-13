"""Titik masuk Vercel."""
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / "web" / "backend"))

for name in ("DATABASE_URL", "ADMIN_PASSWORD", "SECRET_KEY"):
    if not os.getenv(name):
        raise RuntimeError(f"Environment variable {name} belum diisi di Vercel")

from app import create_app  # noqa: E402

app = create_app()
