from pathlib import Path

import joblib
from flask import Blueprint, request

from app.models import Order, OrderDetail, Product

suggestion_bp = Blueprint("suggestions", __name__)
MODEL = Path(__file__).resolve().parents[4] / "data_science/hasil/model_estimasi.joblib"
NAMES = {"daster": "Daster", "gamis": "Gamis", "kaos": "Kaos", "atasan_jersey": "Atasan Jersey"}


@suggestion_bp.route("/api/suggestions")
def suggest():
    qty = request.args.get("quantity", type=int)
    product = NAMES.get(request.args.get("product"))
    if not qty or qty < 1 or not product:
        return {"success": False, "message": "Produk dan jumlah wajib diisi"}, 400
    m = joblib.load(MODEL)
    size = "kecil" if qty <= m["batas"] else "besar"
    samples = (OrderDetail.query.join(Order).join(Product)
               .filter(Product.name == product, Order.status == "selesai").count())
    return {"success": True, "data": {
        "estimated_days": round(float(m[f"median_{size}"])),
        "range": [float(x) for x in m[f"kisaran_{size}"]],
        "samples": samples}}
