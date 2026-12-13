import hmac
import os
import secrets
import time

from flask import Blueprint, current_app, request
from itsdangerous import BadSignature, URLSafeTimedSerializer

auth_bp = Blueprint("auth", __name__)
PUBLIC = ("/api/login", "/api/health", "/api/track/")
MASA_BERLAKU = 7 * 24 * 3600


def signer():
    if not current_app.config.get("SECRET_KEY"):
        current_app.config["SECRET_KEY"] = secrets.token_hex(32)
    return URLSafeTimedSerializer(current_app.config["SECRET_KEY"], salt="login")


@auth_bp.before_app_request
def wajib_login():
    if request.method == "OPTIONS" or not request.path.startswith("/api/") or request.path.startswith(PUBLIC) or (
            request.method in ("GET", "HEAD") and request.path == "/api/catalog"):
        return None
    try:
        signer().loads(request.headers.get("Authorization", "").removeprefix("Bearer "), max_age=MASA_BERLAKU)
    except BadSignature:
        return {"success": False, "message": "Silakan masuk kembali"}, 401


@auth_bp.route("/api/login", methods=["POST"])
def login():
    password = os.getenv("ADMIN_PASSWORD")
    if not password:
        return {"success": False, "message": "ADMIN_PASSWORD belum diatur di server"}, 503
    data = request.get_json(silent=True) or {}
    user_ok = hmac.compare_digest(str(data.get("username", "")).encode(), os.getenv("ADMIN_USERNAME", "admin").encode())
    pass_ok = hmac.compare_digest(str(data.get("password", "")).encode(), password.encode())
    if not (user_ok and pass_ok):
        time.sleep(1)
        return {"success": False, "message": "Nama pengguna atau kata sandi salah"}, 401
    return {"success": True, "data": {"token": signer().dumps("admin")}}
