"""Menyiapkan dan menjalankan Fabricate:  py jalankan.py  (Mac/Linux: python3 jalankan.py)"""
import os
import secrets
import subprocess
import sys
from pathlib import Path

BACKEND = Path(__file__).resolve().parent / "web" / "backend"
VENV = BACKEND / "venv"
PYTHON = VENV / ("Scripts/python.exe" if os.name == "nt" else "bin/python")

env = BACKEND / ".env"
if not env.exists():
    password = ""
    while len(password) < 8:
        password = input("Buat kata sandi admin (minimal 8 karakter): ").strip()
    wa = input("Nomor WhatsApp usaha (contoh 0812xxxx): ").strip()
    env.write_text(f"ADMIN_USERNAME=admin\nADMIN_PASSWORD='{password}'\n"
                   f"SECRET_KEY={secrets.token_hex(32)}\nWA_NUMBER={wa}\n", encoding="utf-8")

if not PYTHON.exists():
    subprocess.run([sys.executable, "-m", "venv", str(VENV)], check=True)
subprocess.run([str(PYTHON), "-m", "pip", "install", "-q", "-r", str(BACKEND / "requirements.txt")], check=True)
print("\nBuka http://localhost:5000  (berhenti: Ctrl+C)\n")
subprocess.run([str(PYTHON), "run.py"], cwd=BACKEND)
