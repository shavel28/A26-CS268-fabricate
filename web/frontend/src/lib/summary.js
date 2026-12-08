import { addDays, formatBulan } from './format'
import { getDeadlineFlag } from './deadline'
import { PRODUCTS, labelOf } from './options'

export function summarize(orders, today) {
    let active = 0
    let near = 0
    let late = 0
    for (const o of orders) {
        if (o.status !== 'selesai') active++
        const flag = getDeadlineFlag(o.deadline, o.status, today)
        if (flag === 'h3') near++
        if (flag === 'terlambat') late++
    }
    return { total: orders.length, active, near, late }
}

// Senin dari minggu yang memuat tanggal iso
function mondayOf(iso) {
    const [y, m, d] = iso.split('-').map(Number)
    const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay() // 0 = Minggu
    return addDays(iso, -((dow + 6) % 7))
}

// Jumlah pesanan baru per minggu (menurut tanggal pesan), minggu terbaru di paling kanan.
export function weeklyCounts(orders, today, weeks = 4) {
    const thisMonday = mondayOf(today)
    const starts = Array.from({ length: weeks }, (_, i) => addDays(thisMonday, -7 * (weeks - 1 - i)))
    const counts = starts.map(() => 0)
    for (const o of orders) {
        const start = mondayOf(o.order_date)
        const idx = starts.indexOf(start)
        if (idx >= 0) counts[idx]++
    }
    return starts.map((start, i) => {
        const [, m, d] = start.split('-').map(Number)
        return { start, label: `${d}/${m}`, count: counts[i] }
    })
}

export const monthOf = (iso) => iso.slice(0, 7)

// Daftar bulan yang punya pesanan, terbaru dulu: [{ value: '2026-10', label: 'Oktober 2026' }]
export function monthOptions(orders) {
    const set = new Set(orders.map((o) => monthOf(o.order_date)))
    return [...set].sort().reverse().map((value) => ({ value, label: formatBulan(value) }))
}

const sumValue = (o) => o.quantity * o.unit_price

// Rekap per produk. "Terlaris" = paling sering dipesan (jumlah pesanan), seri dilihat dari total pcs.
export function recapByProduct(orders) {
    const map = new Map()
    for (const o of orders) {
        const row = map.get(o.product) || { product: o.product, label: labelOf(PRODUCTS, o.product), orders: 0, pcs: 0, value: 0 }
        row.orders += 1
        row.pcs += o.quantity
        row.value += sumValue(o)
        map.set(o.product, row)
    }
    return [...map.values()].sort((a, b) => b.orders - a.orders || b.pcs - a.pcs)
}

// Rekap per bulan (menurut tanggal pesan), terbaru dulu.
export function recapByMonth(orders) {
    const map = new Map()
    for (const o of orders) {
        const key = monthOf(o.order_date)
        const row = map.get(key) || { key, label: formatBulan(key), orders: 0, pcs: 0, value: 0 }
        row.orders += 1
        row.pcs += o.quantity
        row.value += sumValue(o)
        map.set(key, row)
    }
    return [...map.values()].sort((a, b) => (a.key < b.key ? 1 : -1))
}

export function totals(orders) {
    return orders.reduce(
        (t, o) => ({ orders: t.orders + 1, pcs: t.pcs + o.quantity, value: t.value + sumValue(o) }),
        { orders: 0, pcs: 0, value: 0 },
    )
}
