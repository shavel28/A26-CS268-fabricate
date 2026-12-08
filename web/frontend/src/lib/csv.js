import { CUSTOMER_TYPES, PRODUCTS, SOURCES, labelOf } from './options'

const STATUS_LABEL = { baru: 'Baru', diproses: 'Diproses', selesai: 'Selesai' }

// Sel yang diawali = + - @ diberi tanda petik agar tidak dibaca sebagai rumus di spreadsheet.
function cell(v) {
    let s = v == null ? '' : String(v)
    if (/^[=+\-@]/.test(s)) s = `'${s}`
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function ordersToCsv(orders) {
    const head = ['No. Order', 'Pemesan', 'Jenis Pelanggan', 'Sumber', 'Produk', 'Nama/Model', 'Jumlah (pcs)', 'Harga per pcs', 'Total', 'Tanggal Pesan', 'Tenggat', 'Status', 'Catatan']
    const rows = orders.map((o) => [
        o.id,
        o.customer_name,
        labelOf(CUSTOMER_TYPES, o.customer_type) || '',
        labelOf(SOURCES, o.source) || '',
        labelOf(PRODUCTS, o.product),
        o.product_name,
        o.quantity,
        o.unit_price,
        o.quantity * o.unit_price,
        o.order_date,
        o.deadline,
        STATUS_LABEL[o.status] || o.status,
        o.notes || '',
    ])

    return '\uFEFF' + [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n')
}

export function downloadCsv(filename, text) {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}
