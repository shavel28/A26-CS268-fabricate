
from sqlalchemy import text, inspect
from flask import Flask
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from app.config import Config

db = SQLAlchemy()


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    db.init_app(app)

    # Mendaftarkan model database
    from app.models import (
        Customer,
        Product,
        Order,
        OrderDetail,
        OrderStatusHistory
    )

    # Mendaftarkan route API
    from app.routes.customers import customer_bp
    from app.routes.products import product_bp
    from app.routes.orders import order_bp
    from app.routes.dashboard import dashboard_bp
    from app.routes.ai import ai_bp

    app.register_blueprint(customer_bp)
    app.register_blueprint(product_bp)
    app.register_blueprint(order_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(ai_bp)

    # Konfigurasi CORS
    CORS(app, origins=[
        "http://localhost:3000",
        "http://localhost:5173"
    ])

    # 1. Memeriksa backend
    @app.route("/api/health", methods=["GET"])
    def health_check():
        return {
            "success": True,
            "message": "Fabricate Backend is running",
            "data": {
                "status": "healthy"
            }
        }, 200

    # 2. Memeriksa koneksi MySQL
    @app.route("/api/db-check", methods=["GET"])
    def database_check():
        try:
            db.session.execute(text("SELECT 1"))

            return {
                "success": True,
                "message": "Koneksi database Fabricate berhasil"
            }, 200

        except Exception as e:
            return {
                "success": False,
                "message": "Koneksi database gagal",
                "error": str(e)
            }, 500

    # 3. Memeriksa tabel database
    @app.route("/api/db-model-check", methods=["GET"])
    def db_model_check():
        try:
            inspector = inspect(db.engine)
            tables = inspector.get_table_names()

            required_tables = [
                "customers",
                "products",
                "orders",
                "order_details",
                "order_status_history"
            ]

            missing_tables = [
                table for table in required_tables
                if table not in tables
            ]

            return {
                "success": len(missing_tables) == 0,
                "message": (
                    "Semua tabel Fabricate berhasil terhubung"
                    if not missing_tables
                    else "Ada tabel yang belum ditemukan"
                ),
                "data": {
                    "tables": tables,
                    "missing_tables": missing_tables
                }
            }, 200 if not missing_tables else 500

        except Exception as e:
            return {
                "success": False,
                "message": "Gagal memeriksa model database",
                "error": str(e)
            }, 500

    return app
