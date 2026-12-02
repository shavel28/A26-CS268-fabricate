import { X } from 'lucide-react'
import Button from './Button'
import { StatusSelect } from './Badges'
import TenggatCell from './TenggatCell'
import { formatRupiah, formatTanggal } from '../lib/format'
import { CUSTOMER_TYPES, PRODUCTS, SOURCES, labelOf } from '../lib/options'

function Row({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border py-3 text-sm last:border-0">
      <dt className="shrink-0 text-primary">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  )
}

// Isi panel detail
export default function OrderDetail({ order, today, onClose, onStatusChange, updating, onEdit, onDelete }) {
  return (
    <>
      <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4 md:px-6">
        <div>
          <h2 className="text-xl font-semibold">Detail Pesanan</h2>
          <p className="text-sm text-primary">{order.id}</p>
        </div>
        <button onClick={onClose} aria-label="Tutup" className="-mr-2 grid size-11 place-items-center rounded-field text-primary hover:bg-hover">
          <X />
        </button>
      </div>

      <dl className="flex-1 overflow-y-auto px-5 py-2 md:px-6">
        <Row label="Pemesan">{order.customer_name}</Row>
        <Row label="Jenis pelanggan">{labelOf(CUSTOMER_TYPES, order.customer_type)}</Row>
        <Row label="Sumber pesanan">{labelOf(SOURCES, order.source)}</Row>
        <Row label="Produk">{labelOf(PRODUCTS, order.product)}</Row>
        <Row label="Nama atau model">{order.product_name}</Row>
        <Row label="Jumlah">{order.quantity} pcs</Row>
        <Row label="Harga per pcs">{formatRupiah(order.unit_price)}</Row>
        <Row label="Total">{formatRupiah(order.quantity * order.unit_price)}</Row>
        <Row label="Tanggal pesan">{formatTanggal(order.order_date)}</Row>
        <Row label="Tenggat">
          <TenggatCell order={order} today={today} />
        </Row>
        <div className="border-b border-border py-3 text-sm">
          <dt className="mb-1 text-primary">Catatan</dt>
          <dd className="font-medium">{order.notes || '-'}</dd>
        </div>
        <Row label="Status">
          <StatusSelect value={order.status} disabled={updating} label={`Ubah status ${order.id}`} onChange={onStatusChange} />
        </Row>
      </dl>

      <div className="grid grid-cols-2 gap-3 border-t border-border px-5 py-4 md:px-6">
        <Button variant="outline" onClick={onEdit}>
          Ubah
        </Button>
        <Button variant="danger" onClick={onDelete}>
          Hapus
        </Button>
      </div>
    </>
  )
}
