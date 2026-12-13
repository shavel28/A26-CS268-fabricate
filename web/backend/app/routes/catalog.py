from flask import Blueprint, request

from app import db
from app.models import CatalogItem

catalog_bp = Blueprint("catalog", __name__)
FIELDS = ("id", "name", "category", "description", "price_min", "price_max", "image_url")


def as_dict(item):
    return {k: getattr(item, k) for k in FIELDS}


def save(item):
    d = request.get_json(silent=True) or {}
    try:
        name, category = str(d["name"]).strip(), str(d["category"]).strip()
        low, high = int(d["price_min"]), int(d["price_max"])
        image = str(d.get("image_url") or "")
        if not name or not category or not 0 < low <= high < 2_000_000_000:
            raise ValueError
        if image and (not image.startswith("data:image/") or len(image) > 2_000_000):
            raise ValueError
    except (KeyError, ValueError, TypeError):
        return {"success": False, "message": "Data produk belum lengkap atau tidak valid"}, 400
    item.name, item.category, item.price_min, item.price_max = name, category, low, high
    item.description, item.image_url = str(d.get("description") or "").strip(), image
    db.session.add(item)
    db.session.commit()
    return {"success": True, "data": as_dict(item)}


@catalog_bp.route("/api/catalog", methods=["GET", "POST"])
def catalog():
    if request.method == "POST":
        return save(CatalogItem())
    return {"success": True, "data": [as_dict(i) for i in CatalogItem.query.order_by(CatalogItem.id)]}


@catalog_bp.route("/api/catalog/<int:item_id>", methods=["PUT", "DELETE"])
def change(item_id):
    item = db.session.get(CatalogItem, item_id)
    if item is None:
        return {"success": False, "message": "Produk tidak ditemukan"}, 404
    if request.method == "PUT":
        return save(item)
    db.session.delete(item)
    db.session.commit()
    return {"success": True}
