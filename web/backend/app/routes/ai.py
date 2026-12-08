
from flask import Blueprint, jsonify, request

from app import db
from app.models import Order
from app.services.ai_service import predict_production_duration

ai_bp = Blueprint("ai", __name__)


# Memeriksa endpoint integrasi AI
@ai_bp.route("/api/ai/health", methods=["GET"])
def ai_health_check():
    return jsonify({
        "success": True,
        "message": "AI integration endpoint is ready",
        "data": {
            "status": "waiting_for_ai_model"
        }
    }), 200


# Meminta estimasi durasi produksi berdasarkan pesanan
@ai_bp.route("/api/ai/production-estimate", methods=["POST"])
def production_estimate():
    try:
        # Mengambil data dari request frontend
        request_data = request.get_json(silent=True) or {}
        order_id = request_data.get("order_id")

        if order_id is None:
            return jsonify({
                "success": False,
                "message": "order_id wajib diisi"
            }), 400

        # Memvalidasi order_id
        try:
            order_id = int(order_id)
        except (ValueError, TypeError):
            return jsonify({
                "success": False,
                "message": "order_id harus berupa angka"
            }), 400

        # Mengambil pesanan dari database
        order = db.session.get(Order, order_id)

        if not order:
            return jsonify({
                "success": False,
                "message": "Pesanan tidak ditemukan"
            }), 404

        # Menyiapkan data pesanan untuk AI Service
        order_data = {
            "order_id": order.id,
            "order_code": order.order_code,
            "order_date": (
                order.order_date.isoformat()
                if order.order_date else None
            ),
            "target_date": (
                order.target_date.isoformat()
                if order.target_date else None
            ),
            "total_amount": float(order.total_amount or 0),
            "details": [
                {
                    "product_name": detail.product_name,
                    "quantity": detail.quantity,
                    "unit_price": float(detail.unit_price or 0),
                    "subtotal": float(detail.subtotal or 0)
                }
                for detail in order.details
            ]
        }

        # Memanggil AI Service
        result = predict_production_duration(order_data)

        if not result["success"]:
            return jsonify(result), 503

        return jsonify(result), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": "Gagal memproses estimasi durasi produksi",
            "error": str(e)
        }), 500
