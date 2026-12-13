from flask import Blueprint, request
from app import db
from app.models import (
    Customer,
    Product,
    Order,
    OrderDetail,
    OrderStatusHistory
)
from decimal import Decimal
from datetime import datetime, timedelta
from sqlalchemy import or_
import secrets
import os
from urllib.parse import quote
import csv
import io

from flask import send_file


order_bp = Blueprint("orders", __name__)


# ==================================================
# GET: Menampilkan semua pesanan + pencarian + filter
# ==================================================
@order_bp.route("/api/orders", methods=["GET"])
def get_orders():
    try:
        # Mengambil parameter filter dari URL
        search = request.args.get("search", "").strip()
        status = request.args.get("status", "").strip().lower()
        start_date = request.args.get("start_date", "").strip()
        end_date = request.args.get("end_date", "").strip()

        # Query dasar pesanan
        query = Order.query.join(Order.customer)

        # Filter berdasarkan kode pesanan atau nama pelanggan
        if search:
            keyword = f"%{search}%"

            query = query.filter(
                or_(
                    Order.order_code.ilike(keyword),
                    Customer.name.ilike(keyword)
                )
            )

        # Filter berdasarkan status
        if status:
            allowed_statuses = [
                "baru",
                "diproses",
                "selesai"
            ]

            if status not in allowed_statuses:
                return {
                    "success": False,
                    "message": "Status filter tidak valid"
                }, 400

            query = query.filter(Order.status == status)

        # Filter tanggal awal
        if start_date:
            try:
                start = datetime.strptime(
                    start_date, "%Y-%m-%d"
                )

                query = query.filter(
                    Order.order_date >= start
                )

            except ValueError:
                return {
                    "success": False,
                    "message": "Format start_date harus YYYY-MM-DD"
                }, 400

        # Filter tanggal akhir (inklusif)
        if end_date:
            try:
                end = datetime.strptime(
                    end_date, "%Y-%m-%d"
                ) + timedelta(days=1)

                query = query.filter(
                    Order.order_date < end
                )

            except ValueError:
                return {
                    "success": False,
                    "message": "Format end_date harus YYYY-MM-DD"
                }, 400

        # Validasi rentang tanggal
        if start_date and end_date:
            if start_date > end_date:
                return {
                    "success": False,
                    "message": "Tanggal awal tidak boleh melebihi tanggal akhir"
                }, 400

        # Mengambil hasil pesanan terbaru
        orders = query.order_by(
            Order.id.desc()
        ).all()

        data = [serialize(o) for o in orders]

        # Menghitung rekap berdasarkan hasil filter
        total_amount = sum(
            (order.total_amount or Decimal("0.00"))
            for order in orders
        )

        summary = {
            "total_orders": len(orders),
            "total_amount": float(total_amount)
        }

        return {
            "success": True,
            "message": "Data pesanan berhasil diambil",
            "data": data,
            "summary": summary
        }, 200

    except Exception as e:
        return {
            "success": False,
            "message": "Gagal mengambil data pesanan",
            "error": str(e)
        }, 500


# ==================================================
# POST/PUT/DELETE: Membuat, mengubah, menghapus pesanan
# ==================================================
KEYS = {"daster": "Daster", "gamis": "Gamis", "kaos": "Kaos", "atasan_jersey": "Atasan Jersey"}


def serialize(o):
    d = o.details[0] if o.details else None
    name = d.product.name if d and d.product else ""
    return {
        "id": o.id, "order_code": o.order_code,
        "customer": {"id": o.customer.id, "name": o.customer.name,
                     "whatsapp_number": o.customer.whatsapp_number},
        "customer_type": o.customer_type or "", "source": o.source or "", "notes": o.notes or "",
        "order_date": o.order_date.date().isoformat() if o.order_date else None,
        "target_date": o.target_date.isoformat() if o.target_date else None,
        "status": o.status, "total_amount": float(o.total_amount),
        "product": next((k for k, v in KEYS.items() if v == name), ""),
        "details": [{"product_name": x.product_name, "quantity": x.quantity,
                     "unit_price": float(x.unit_price), "subtotal": float(x.subtotal)}
                    for x in o.details],
    }


def save_order(order):
    data = request.get_json(silent=True) or {}
    try:
        name = str(data["customer_name"]).strip()
        product = Product.query.filter_by(name=KEYS[data["product"]]).first()
        qty, price = int(data["quantity"]), Decimal(str(data["unit_price"]))
        ordered = datetime.strptime(data["order_date"], "%Y-%m-%d")
        target = datetime.strptime(data["deadline"], "%Y-%m-%d").date()
        if not name or not product or qty <= 0 or not price.is_finite() or price <= 0 or target < ordered.date():
            raise ValueError
    except (KeyError, ValueError, TypeError, ArithmeticError):
        return {"success": False, "message": "Data pesanan belum lengkap atau tidak valid"}, 400

    new = order is None
    if new:
        order = Order(order_code=secrets.token_hex(8), tracking_token=secrets.token_hex(32),
                      status="baru", customer=Customer(name=name))
        order.status_history.append(OrderStatusHistory(status="baru", description="Pesanan berhasil dibuat"))
        db.session.add(order)
    with db.session.no_autoflush:
        order.customer.name = name
        order.customer_type = data.get("customer_type")
        order.source = data.get("source")
        order.notes = str(data.get("notes") or "").strip()
        order.order_date, order.target_date = ordered, target
        order.total_amount = qty * price
        order.details = [OrderDetail(product=product, quantity=qty, unit_price=price, subtotal=qty * price,
                                     product_name=str(data.get("model_name") or "").strip() or product.name)]
    try:
        db.session.flush()
        if new:
            order.order_code = f"ORD{order.id:03d}"
        db.session.commit()
    except Exception:
        db.session.rollback()
        return {"success": False, "message": "Pesanan belum tersimpan"}, 500
    return {"success": True, "data": serialize(order)}, 201 if new else 200


@order_bp.route("/api/orders", methods=["POST"])
def create_order():
    return save_order(None)


@order_bp.route("/api/orders/<int:order_id>", methods=["PUT", "DELETE"])
def change_order(order_id):
    order = db.session.get(Order, order_id)
    if order is None:
        return {"success": False, "message": "Pesanan tidak ditemukan"}, 404
    if request.method == "PUT":
        return save_order(order)
    db.session.delete(order)
    db.session.commit()
    return {"success": True}


# ==================================================
# PATCH: Mengubah status pesanan
# ==================================================
@order_bp.route("/api/orders/<int:order_id>/status", methods=["PATCH"])
def update_order_status(order_id):
    try:
        data = request.get_json(silent=True) or {}

        if not data or not data.get("status"):
            return {
                "success": False,
                "message": "Status pesanan wajib diisi"
            }, 400

        if not isinstance(data["status"], str):
            return {
                "success": False,
                "message": "Status harus berupa teks"
            }, 400

        new_status = data["status"].strip().lower()

        allowed_statuses = [
            "baru",
            "diproses",
            "selesai"
        ]

        if new_status not in allowed_statuses:
            return {
                "success": False,
                "message": "Status harus baru, diproses, atau selesai"
            }, 400

        order = db.session.get(Order, order_id)

        if not order:
            return {
                "success": False,
                "message": "Pesanan tidak ditemukan"
            }, 404

        if order.status == new_status:
            return {
                "success": False,
                "message": "Pesanan sudah memiliki status tersebut"
            }, 400

        description = data.get("description")

        order.status = new_status

        history = OrderStatusHistory(
            order_id=order.id,
            status=new_status,
            description=(
                description
                or f"Status pesanan diubah menjadi {new_status}"
            )
        )

        db.session.add(history)
        db.session.commit()

        return {
            "success": True,
            "message": "Status pesanan berhasil diperbarui",
            "data": {
                "id": order.id,
                "order_code": order.order_code,
                "status": order.status
            }
        }, 200

    except Exception as e:
        db.session.rollback()

        return {
            "success": False,
            "message": "Gagal memperbarui status pesanan",
            "error": str(e)
        }, 500


# ==================================================
# GET: Melihat riwayat status pesanan
# ==================================================
@order_bp.route("/api/orders/<int:order_id>/history", methods=["GET"])
def get_order_history(order_id):
    try:
        order = db.session.get(Order, order_id)

        if not order:
            return {
                "success": False,
                "message": "Pesanan tidak ditemukan"
            }, 404

        histories = (
            OrderStatusHistory.query
            .filter_by(order_id=order_id)
            .order_by(OrderStatusHistory.changed_at.asc())
            .all()
        )

        history_data = []

        for history in histories:
            history_data.append({
                "id": history.id,
                "status": history.status,
                "description": history.description,
                "changed_at": (
                    history.changed_at.isoformat()
                    if history.changed_at else None
                )
            })

        return {
            "success": True,
            "message": "Riwayat status pesanan berhasil diambil",
            "data": {
                "order_code": order.order_code,
                "current_status": order.status,
                "history": history_data
            }
        }, 200

    except Exception as e:
        return {
            "success": False,
            "message": "Gagal mengambil riwayat status pesanan",
            "error": str(e)
        }, 500


# ==================================================
# GET: Tracking pesanan pelanggan
# ==================================================
@order_bp.route("/api/track/<string:tracking_token>", methods=["GET"])
def track_order(tracking_token):
    try:
        order = Order.query.filter_by(
            tracking_token=tracking_token
        ).first()

        if not order:
            return {
                "success": False,
                "message": "Pesanan tidak ditemukan atau tautan tracking tidak valid"
            }, 404

        histories = (
            OrderStatusHistory.query
            .filter_by(order_id=order.id)
            .order_by(OrderStatusHistory.changed_at.asc())
            .all()
        )

        details = []

        for item in order.details:
            details.append({
                "product_name": item.product_name,
                "quantity": item.quantity
            })

        history_data = []

        for history in histories:
            history_data.append({
                "status": history.status,
                "description": history.description,
                "changed_at": (
                    history.changed_at.isoformat()
                    if history.changed_at else None
                )
            })

        return {
            "success": True,
            "message": "Data tracking pesanan berhasil diambil",
            "data": {
                "order_code": order.order_code,
                "order_date": (
                    order.order_date.isoformat()
                    if order.order_date else None
                ),
                "target_date": (
                    order.target_date.isoformat()
                    if order.target_date else None
                ),
                "status": order.status,
                "details": details,
                "history": history_data
            }
        }, 200

    except Exception as e:
        return {
            "success": False,
            "message": "Gagal mengambil data tracking pesanan",
            "error": str(e)
        }, 500


# ==================================================
# GET: Membuat tautan WhatsApp
# ==================================================
@order_bp.route("/api/orders/<int:order_id>/whatsapp-link", methods=["GET"])
def generate_whatsapp_link(order_id):
    try:
        order = db.session.get(Order, order_id)

        if not order:
            return {
                "success": False,
                "message": "Pesanan tidak ditemukan"
            }, 404

        customer = order.customer

        if not customer or not customer.whatsapp_number:
            return {
                "success": False,
                "message": "Nomor WhatsApp pelanggan tidak tersedia"
            }, 400

        # Normalisasi nomor WhatsApp
        phone = "".join(
            character for character in customer.whatsapp_number
            if character.isdigit()
        )

        if phone.startswith("0"):
            phone = "62" + phone[1:]
        elif phone.startswith("8"):
            phone = "62" + phone

        if not phone.startswith("62") or len(phone) < 10:
            return {
                "success": False,
                "message": "Format nomor WhatsApp pelanggan tidak valid"
            }, 400

        # URL frontend dari file .env
        frontend_url = os.getenv(
            "FRONTEND_URL",
            "http://localhost:5173"
        ).rstrip("/")

        tracking_url = (
            f"{frontend_url}/track/{order.tracking_token}"
        )

        # Membuat pesan WhatsApp
        message = (
            f"Halo {customer.name}, terima kasih telah memesan "
            f"di Ageng Konveksi.\n\n"
            f"Kode Pesanan: {order.order_code}\n"
            f"Status Pesanan: {order.status}\n"
            f"Target Selesai: "
            f"{order.target_date.strftime('%d-%m-%Y') if order.target_date else '-'}\n\n"
            f"Pantau pesanan Anda melalui tautan berikut:\n"
            f"{tracking_url}\n\n"
            f"Terima kasih."
        )

        whatsapp_url = (
            f"https://wa.me/{phone}?text={quote(message)}"
        )

        return {
            "success": True,
            "message": "Tautan WhatsApp berhasil dibuat",
            "data": {
                "customer_name": customer.name,
                "whatsapp_number": phone,
                "order_code": order.order_code,
                "tracking_url": tracking_url,
                "whatsapp_url": whatsapp_url
            }
        }, 200

    except Exception as e:
        return {
            "success": False,
            "message": "Gagal membuat tautan WhatsApp",
            "error": str(e)
        }, 500
        

@order_bp.route("/api/orders/export", methods=["GET"])
def export_orders():
    try:
        # Mengambil parameter filter
        search = request.args.get("search", "").strip()
        status = request.args.get("status", "").strip()
        start_date = request.args.get("start_date", "").strip()
        end_date = request.args.get("end_date", "").strip()

        # Query dasar pesanan
        query = Order.query.join(Order.customer)

        # Filter pencarian nama pelanggan atau kode pesanan
        if search:
            keyword = f"%{search}%"

            query = query.filter(
                or_(
                    Order.order_code.ilike(keyword),
                    Customer.name.ilike(keyword)
                )
            )

        # Filter status
        if status:
            valid_statuses = ["baru", "diproses", "selesai"]

            if status not in valid_statuses:
                return {
                    "success": False,
                    "message": "Status pesanan tidak valid"
                }, 400

            query = query.filter(Order.status == status)

        # Filter tanggal mulai
        if start_date:
            try:
                start = datetime.strptime(
                    start_date, "%Y-%m-%d"
                ).date()
            except ValueError:
                return {
                    "success": False,
                    "message": "Format start_date harus YYYY-MM-DD"
                }, 400

            query = query.filter(
                Order.order_date >= start
            )

        # Filter tanggal akhir
        if end_date:
            try:
                end = datetime.strptime(
                    end_date, "%Y-%m-%d"
                ).date()
            except ValueError:
                return {
                    "success": False,
                    "message": "Format end_date harus YYYY-MM-DD"
                }, 400

            query = query.filter(
                Order.order_date < end + timedelta(days=1)
            )

        # Validasi rentang tanggal
        if start_date and end_date:
            if start > end:
                return {
                    "success": False,
                    "message": "Tanggal mulai tidak boleh melebihi tanggal akhir"
                }, 400

        orders = query.order_by(Order.id.desc()).all()

        # Membuat file CSV sementara di memori
        output = io.StringIO()
        writer = csv.writer(output)

        # Header CSV
        writer.writerow([
            "Kode Pesanan",
            "Nama Pelanggan",
            "Nomor WhatsApp",
            "Tanggal Pesanan",
            "Target Selesai",
            "Produk",
            "Jumlah",
            "Harga Satuan",
            "Subtotal",
            "Total Pesanan",
            "Status"
        ])

        # Mengisi data CSV
        for order in orders:
            if order.details:
                for detail in order.details:
                    writer.writerow([
                        order.order_code,
                        order.customer.name if order.customer else "",
                        order.customer.whatsapp_number if order.customer else "",
                        order.order_date.strftime("%Y-%m-%d %H:%M:%S")
                        if order.order_date else "",
                        order.target_date.isoformat()
                        if order.target_date else "",
                        detail.product_name,
                        detail.quantity,
                        float(detail.unit_price or 0),
                        float(detail.subtotal or 0),
                        float(order.total_amount or 0),
                        order.status
                    ])
            else:
                writer.writerow([
                    order.order_code,
                    order.customer.name if order.customer else "",
                    order.customer.whatsapp_number if order.customer else "",
                    order.order_date.strftime("%Y-%m-%d %H:%M:%S")
                    if order.order_date else "",
                    order.target_date.isoformat()
                    if order.target_date else "",
                    "",
                    "",
                    "",
                    "",
                    float(order.total_amount or 0),
                    order.status
                ])

        # Mengubah CSV menjadi file dengan encoding UTF-8 BOM
        csv_data = io.BytesIO(
            output.getvalue().encode("utf-8-sig")
        )
        output.close()

        return send_file(
            csv_data,
            mimetype="text/csv",
            as_attachment=True,
            download_name="laporan_pesanan.csv"
        )

    except Exception as e:
        return {
            "success": False,
            "message": "Gagal mengekspor laporan pesanan",
            "error": str(e)
        }, 500
