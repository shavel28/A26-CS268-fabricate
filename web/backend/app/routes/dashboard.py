
from datetime import date, timedelta

from flask import Blueprint
from sqlalchemy import func

from app import db
from app.models import Order, OrderDetail

dashboard_bp = Blueprint("dashboard", __name__)


@dashboard_bp.route("/api/dashboard", methods=["GET"])
def get_dashboard():
    try:
        today = date.today()
        three_days_later = today + timedelta(days=3)

        # Menghitung jumlah seluruh pesanan
        total_orders = Order.query.count()

        # Menghitung pesanan berdasarkan status
        waiting_orders = Order.query.filter_by(
            status="menunggu"
        ).count()

        processing_orders = Order.query.filter_by(
            status="diproses"
        ).count()

        completed_orders = Order.query.filter_by(
            status="selesai"
        ).count()

        # Pesanan dengan target selesai hari ini sampai 3 hari ke depan
        approaching_query = Order.query.filter(
            Order.target_date >= today,
            Order.target_date <= three_days_later,
            Order.status != "selesai"
        )

        approaching_count = approaching_query.count()

        # Pesanan yang sudah melewati target selesai
        overdue_query = Order.query.filter(
            Order.target_date < today,
            Order.status != "selesai"
        )

        overdue_count = overdue_query.count()

        # Mengambil daftar pesanan mendekati target
        approaching_orders = approaching_query.order_by(
            Order.target_date.asc()
        ).all()

        # Mengambil daftar pesanan terlambat
        overdue_orders = overdue_query.order_by(
            Order.target_date.asc()
        ).all()

        def format_order(order):
            return {
                "id": order.id,
                "order_code": order.order_code,
                "customer_name": (
                    order.customer.name if order.customer else None
                ),
                "status": order.status,
                "target_date": (
                    order.target_date.isoformat()
                    if order.target_date else None
                ),
                "total_amount": float(order.total_amount)
            }

        return {
            "success": True,
            "message": "Data dashboard berhasil diambil",
            "data": {
                "summary": {
                    "total_orders": total_orders,
                    "waiting_orders": waiting_orders,
                    "processing_orders": processing_orders,
                    "completed_orders": completed_orders,
                    "approaching_deadline": approaching_count,
                    "overdue_orders": overdue_count
                },
                "approaching_orders": [
                    format_order(order)
                    for order in approaching_orders
                ],
                "overdue_orders": [
                    format_order(order)
                    for order in overdue_orders
                ]
            }
        }, 200

    except Exception as e:
        return {
            "success": False,
            "message": "Gagal mengambil data dashboard",
            "error": str(e)
        }, 500


# ==========================================
# STATISTIK PRODUK TERLARIS (BESTSELLER)
# ==========================================

@dashboard_bp.route("/api/dashboard/bestsellers", methods=["GET"])
def get_bestsellers():
    try:
        # Mengelompokkan produk dan menghitung jumlah penjualannya
        results = db.session.query(
            OrderDetail.product_name.label("product_name"),
            func.sum(OrderDetail.quantity).label("total_sold"),
            func.sum(OrderDetail.subtotal).label("total_revenue")
        ).group_by(
            OrderDetail.product_name
        ).order_by(
            func.sum(OrderDetail.quantity).desc()
        ).limit(5).all()

        data = []

        for item in results:
            data.append({
                "product_name": item.product_name,
                "total_sold": int(item.total_sold or 0),
                "total_revenue": float(item.total_revenue or 0)
            })

        return {
            "success": True,
            "message": "Statistik produk terlaris berhasil diambil",
            "data": data
        }, 200

    except Exception as e:
        return {
            "success": False,
            "message": "Gagal mengambil statistik produk terlaris",
            "error": str(e)
        }, 500
