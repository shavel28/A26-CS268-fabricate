-- Hanya jika tabel MySQL versi lama sudah ada
ALTER TABLE orders ADD COLUMN customer_type VARCHAR(30), ADD COLUMN source VARCHAR(30);
ALTER TABLE customers MODIFY whatsapp_number VARCHAR(20) NULL;
UPDATE orders SET status = 'baru' WHERE status = 'menunggu';
