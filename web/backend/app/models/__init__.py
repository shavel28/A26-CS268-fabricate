from sqlalchemy.dialects.mysql import MEDIUMTEXT

from app import db

ID = db.BigInteger().with_variant(db.Integer, "sqlite")


# 1. MODEL CUSTOMERS
class Customer(db.Model):
    __tablename__ = "customers"

    id = db.Column(ID, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False)
    whatsapp_number = db.Column(db.String(20), nullable=True)
    created_at = db.Column(
        db.DateTime,
        server_default=db.func.current_timestamp()
    )

    orders = db.relationship("Order", back_populates="customer")


# 2. MODEL PRODUCTS
class Product(db.Model):
    __tablename__ = "products"

    id = db.Column(ID, primary_key=True, autoincrement=True)
    name = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=True)
    price = db.Column(db.Numeric(12, 2), nullable=False, default=0)
    image_url = db.Column(db.String(255), nullable=True)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(
        db.DateTime,
        server_default=db.func.current_timestamp()
    )

    order_details = db.relationship(
        "OrderDetail",
        back_populates="product"
    )


# 3. MODEL ORDERS
class Order(db.Model):
    __tablename__ = "orders"

    id = db.Column(ID, primary_key=True, autoincrement=True)
    order_code = db.Column(db.String(30), unique=True, nullable=False)
    customer_id = db.Column(
        ID,
        db.ForeignKey("customers.id"),
        nullable=False
    )
    tracking_token = db.Column(db.CHAR(64), unique=True, nullable=False)
    order_date = db.Column(
        db.DateTime,
        server_default=db.func.current_timestamp()
    )
    target_date = db.Column(db.Date, nullable=True)
    status = db.Column(db.String(30), nullable=False, default="baru")
    customer_type = db.Column(db.String(30))
    source = db.Column(db.String(30))
    notes = db.Column(db.Text, nullable=True)
    total_amount = db.Column(db.Numeric(12, 2), nullable=False, default=0)
    created_at = db.Column(
        db.DateTime,
        server_default=db.func.current_timestamp()
    )
    updated_at = db.Column(
        db.DateTime,
        server_default=db.func.current_timestamp(),
        onupdate=db.func.current_timestamp()
    )

    customer = db.relationship("Customer", back_populates="orders")
    details = db.relationship(
        "OrderDetail",
        back_populates="order",
        cascade="all, delete-orphan"
    )
    status_history = db.relationship(
        "OrderStatusHistory",
        back_populates="order",
        cascade="all, delete-orphan"
    )


# 4. MODEL ORDER DETAILS
class OrderDetail(db.Model):
    __tablename__ = "order_details"

    id = db.Column(ID, primary_key=True, autoincrement=True)
    order_id = db.Column(
        ID,
        db.ForeignKey("orders.id"),
        nullable=False
    )
    product_id = db.Column(
        ID,
        db.ForeignKey("products.id"),
        nullable=True
    )
    product_name = db.Column(db.String(150), nullable=False)
    quantity = db.Column(db.Integer, nullable=False, default=1)
    unit_price = db.Column(db.Numeric(12, 2), nullable=False, default=0)
    subtotal = db.Column(db.Numeric(12, 2), nullable=False, default=0)

    order = db.relationship("Order", back_populates="details")
    product = db.relationship("Product", back_populates="order_details")


# 5. MODEL ORDER STATUS HISTORY
class OrderStatusHistory(db.Model):
    __tablename__ = "order_status_history"

    id = db.Column(ID, primary_key=True, autoincrement=True)
    order_id = db.Column(
        ID,
        db.ForeignKey("orders.id"),
        nullable=False
    )
    status = db.Column(db.String(30), nullable=False)
    description = db.Column(db.Text, nullable=True)
    changed_at = db.Column(
        db.DateTime,
        server_default=db.func.current_timestamp()
    )

    order = db.relationship("Order", back_populates="status_history")

# 6. KATALOG (terpisah dari jenis produk pesanan)
class CatalogItem(db.Model):
    __tablename__ = "catalog_items"
    id = db.Column(ID, primary_key=True, autoincrement=True)
    name = db.Column(db.String(150), nullable=False)
    category = db.Column(db.String(50), nullable=False)
    description = db.Column(db.Text)
    price_min = db.Column(db.Integer, nullable=False)
    price_max = db.Column(db.Integer, nullable=False)
    image_url = db.Column(db.Text().with_variant(MEDIUMTEXT, "mysql"))
