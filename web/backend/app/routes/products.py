
from flask import Blueprint, request
from decimal import Decimal, InvalidOperation
from app import db
from app.models import Product

product_bp = Blueprint("products", __name__)


def product_to_dict(product):
    return {
        "id": product.id,
        "name": product.name,
        "description": product.description,
        "price": float(product.price),
        "image_url": product.image_url,
        "is_active": product.is_active,
        "created_at": (
            product.created_at.isoformat()
            if product.created_at else None
        )
    }


# GET: Menampilkan produk aktif
@product_bp.route("/api/products", methods=["GET"])
def get_products():
    products = Product.query.filter_by(
        is_active=True
    ).order_by(Product.id.desc()).all()

    return {
        "success": True,
        "message": "Data produk berhasil diambil",
        "data": [product_to_dict(p) for p in products]
    }, 200


# GET: Menampilkan detail satu produk
@product_bp.route("/api/products/<int:product_id>", methods=["GET"])
def get_product(product_id):
    product = db.session.get(Product, product_id)

    if product is None or not product.is_active:
        return {
            "success": False,
            "message": "Produk tidak ditemukan"
        }, 404

    return {
        "success": True,
        "message": "Detail produk berhasil diambil",
        "data": product_to_dict(product)
    }, 200


# POST: Menambahkan produk
@product_bp.route("/api/products", methods=["POST"])
def create_product():
    data = request.get_json(silent=True) or {}

    name = data.get("name")
    description = data.get("description")
    image_url = data.get("image_url")
    price = data.get("price", 0)

    if not isinstance(name, str) or not name.strip():
        return {
            "success": False,
            "message": "Nama produk wajib diisi"
        }, 400

    try:
        price = Decimal(str(price))
        if not price.is_finite() or price < 0:
            raise InvalidOperation
    except (InvalidOperation, ValueError, TypeError):
        return {
            "success": False,
            "message": "Harga produk harus berupa angka positif"
        }, 400

    product = Product(
        name=name.strip(),
        description=description,
        price=price,
        image_url=image_url,
        is_active=True
    )

    try:
        db.session.add(product)
        db.session.commit()

        return {
            "success": True,
            "message": "Produk berhasil ditambahkan",
            "data": product_to_dict(product)
        }, 201

    except Exception:
        db.session.rollback()

        return {
            "success": False,
            "message": "Gagal menambahkan produk"
        }, 500


# PUT: Memperbarui produk
@product_bp.route("/api/products/<int:product_id>", methods=["PUT"])
def update_product(product_id):
    product = db.session.get(Product, product_id)

    if product is None:
        return {
            "success": False,
            "message": "Produk tidak ditemukan"
        }, 404

    data = request.get_json(silent=True) or {}

    if "name" in data:
        if not isinstance(data["name"], str) or not data["name"].strip():
            return {
                "success": False,
                "message": "Nama produk tidak boleh kosong"
            }, 400
        product.name = data["name"].strip()

    if "description" in data:
        product.description = data["description"]

    if "image_url" in data:
        product.image_url = data["image_url"]

    if "price" in data:
        try:
            price = Decimal(str(data["price"]))
            if not price.is_finite() or price < 0:
                raise InvalidOperation
            product.price = price
        except (InvalidOperation, ValueError, TypeError):
            return {
                "success": False,
                "message": "Harga produk harus berupa angka positif"
            }, 400

    try:
        db.session.commit()

        return {
            "success": True,
            "message": "Produk berhasil diperbarui",
            "data": product_to_dict(product)
        }, 200

    except Exception:
        db.session.rollback()

        return {
            "success": False,
            "message": "Gagal memperbarui produk"
        }, 500


# PATCH: Menonaktifkan produk tanpa menghapus riwayatnya
@product_bp.route("/api/products/<int:product_id>/deactivate", methods=["PATCH"])
def deactivate_product(product_id):
    product = db.session.get(Product, product_id)

    if product is None:
        return {
            "success": False,
            "message": "Produk tidak ditemukan"
        }, 404

    product.is_active = False

    try:
        db.session.commit()

        return {
            "success": True,
            "message": "Produk berhasil dinonaktifkan"
        }, 200

    except Exception:
        db.session.rollback()

        return {
            "success": False,
            "message": "Gagal menonaktifkan produk"
        }, 500
