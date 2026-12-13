import csv
import os
import secrets
from datetime import date, datetime, timedelta
from pathlib import Path

from app import db
from app.models import CatalogItem, Customer, Order, OrderDetail, OrderStatusHistory, Product

CSV = Path(__file__).resolve().parents[3] / "data_science/data/data_nota_ageng_konveksi_bersih.csv"
NAMES = ["Daster", "Gamis", "Kaos", "Atasan Jersey"]


def tanggal(s):
    return datetime.strptime(s, "%m/%d/%Y" if "/" in s else "%Y-%m-%d")


def add(products, name, product, model, qty, price, ordered, target, status):
    total = qty * price
    order = Order(order_code=secrets.token_hex(8), tracking_token=secrets.token_hex(32),
                  customer=Customer(name=name), order_date=ordered, target_date=target,
                  status=status, total_amount=total)
    order.details.append(OrderDetail(product=products[product], product_name=model,
                                     quantity=qty, unit_price=price, subtotal=total))
    order.status_history.append(OrderStatusHistory(status=status))
    db.session.add(order)
    db.session.flush()
    order.order_code = f"ORD{order.id:03d}"


def seed():
    products = {p.name: p for p in Product.query.all()}
    for n in NAMES:
        if n not in products:
            products[n] = Product(name=n, price=0)
            db.session.add(products[n])
    if Order.query.count() == 0:
        with open(CSV, encoding="utf-8-sig", newline="") as f:
            for r in csv.DictReader(f):
                if r["sumber_data"] != "Asli":
                    continue
                kategori = r["kategori"]
                product = ("Atasan Jersey" if kategori == "Jersey" else
                           r["nama_produk"] if kategori == "Katun" else "Kaos")
                done = r["tanggal_selesai"]
                add(products, f"Nota #{r['no']}", product, r["nama_produk"], int(r["jumlah"]),
                    int(r["harga_satuan"]), tanggal(r["tanggal_pesan"]),
                    tanggal(done).date() if done else None,
                    "selesai" if r["status"] == "Selesai" else "diproses")
        if os.getenv("SEED_CONTOH") == "1":
            now = datetime.combine(date.today(), datetime.min.time())
            for i, days in enumerate([-2, 2, 9]):
                add(products, f"Contoh {i + 1}", "Kaos", "Pesanan contoh", 12, 55000,
                    now - timedelta(days=8), (now + timedelta(days=days)).date(), "diproses")
    if CatalogItem.query.count() == 0:
        # Contoh dari mockup. Ganti harga dan teks dengan data asli.
        for name, category, low, high, desc in [
            ("Daster Motif Bunga", "Daster", 75000, 95000, "Daster katun motif bunga, nyaman dipakai harian."),
            ("Gamis Pengajian", "Gamis", 150000, 185000, "Gamis jahit rapi untuk kegiatan pengajian."),
            ("Kaos Lengan Panjang", "Kaos", 65000, 80000, "Kaos lengan panjang berbahan cotton combed."),
            ("Jersey Sekolah", "Jersey", 85000, 110000, "Jersey olahraga, bisa sablon nama dan logo sekolah."),
            ("Seragam Batik", "Seragam", 120000, 150000, "Seragam batik untuk sekolah dan instansi."),
        ]:
            db.session.add(CatalogItem(name=name, category=category, price_min=low,
                                       price_max=high, description=desc, image_url=""))
    db.session.commit()
