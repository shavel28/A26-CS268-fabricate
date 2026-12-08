
from flask import Blueprint, request
from app import db
from app.models import Customer

customer_bp = Blueprint("customers", __name__)


# GET: Menampilkan semua pelanggan
@customer_bp.route("/api/customers", methods=["GET"])
def get_customers():
    customers = Customer.query.order_by(Customer.id.desc()).all()

    data = [
        {
            "id": customer.id,
            "name": customer.name,
            "whatsapp_number": customer.whatsapp_number,
            "created_at": (
                customer.created_at.isoformat()
                if customer.created_at else None
            )
        }
        for customer in customers
    ]

    return {
        "success": True,
        "message": "Data pelanggan berhasil diambil",
        "data": data
    }, 200


# POST: Menambahkan pelanggan
@customer_bp.route("/api/customers", methods=["POST"])
def create_customer():
    data = request.get_json(silent=True) or {}

    name = data.get("name")
    whatsapp_number = data.get("whatsapp_number")

    if not name or not name.strip():
        return {
            "success": False,
            "message": "Nama pelanggan wajib diisi"
        }, 400

    if not whatsapp_number or not whatsapp_number.strip():
        return {
            "success": False,
            "message": "Nomor WhatsApp wajib diisi"
        }, 400

    customer = Customer(
        name=name.strip(),
        whatsapp_number=whatsapp_number.strip()
    )

    try:
        db.session.add(customer)
        db.session.commit()

        return {
            "success": True,
            "message": "Pelanggan berhasil ditambahkan",
            "data": {
                "id": customer.id,
                "name": customer.name,
                "whatsapp_number": customer.whatsapp_number
            }
        }, 201

    except Exception:
        db.session.rollback()

        return {
            "success": False,
            "message": "Gagal menambahkan pelanggan"
        }, 500


# PUT: Memperbarui pelanggan
@customer_bp.route("/api/customers/<int:customer_id>", methods=["PUT"])
def update_customer(customer_id):
    customer = db.session.get(Customer, customer_id)

    if customer is None:
        return {
            "success": False,
            "message": "Pelanggan tidak ditemukan"
        }, 404

    data = request.get_json(silent=True) or {}

    if "name" in data:
        if not isinstance(data["name"], str) or not data["name"].strip():
            return {
                "success": False,
                "message": "Nama pelanggan tidak boleh kosong"
            }, 400
        customer.name = data["name"].strip()

    if "whatsapp_number" in data:
        if (
            not isinstance(data["whatsapp_number"], str)
            or not data["whatsapp_number"].strip()
        ):
            return {
                "success": False,
                "message": "Nomor WhatsApp tidak boleh kosong"
            }, 400
        customer.whatsapp_number = data["whatsapp_number"].strip()

    try:
        db.session.commit()

        return {
            "success": True,
            "message": "Data pelanggan berhasil diperbarui",
            "data": {
                "id": customer.id,
                "name": customer.name,
                "whatsapp_number": customer.whatsapp_number
            }
        }, 200

    except Exception:
        db.session.rollback()

        return {
            "success": False,
            "message": "Gagal memperbarui pelanggan"
        }, 500
