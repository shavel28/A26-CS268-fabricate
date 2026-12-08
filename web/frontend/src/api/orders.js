// Lapisan data pesanan.
// bentuk data dan nama fungsinya tidak perlu diubah, sehingga halaman tidak ikut berubah.
import { buildSeedOrders } from '../mocks/orders'
import { PRODUCTS, labelOf } from '../lib/options'
import { todayISO } from '../lib/format'

const KEY = 'fabricate.orders.v1'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

export const today = todayISO

let cache = null

function save() {
    try {
        localStorage.setItem(KEY, JSON.stringify(cache))
    } catch {
        // Penyimpanan penuh/diblokir: data tetap ada selama halaman terbuka.
    }
}

function load() {
    if (cache) return cache
    try {
        const parsed = JSON.parse(localStorage.getItem(KEY))
        if (Array.isArray(parsed)) {
        cache = parsed
        return cache
        }
    } catch {
        // JSON tidak valid: abaikan
    }
    cache = buildSeedOrders(today())
    save()
    return cache
}

function nextId(list) {
    const max = list.reduce((m, o) => Math.max(m, Number(String(o.id).replace(/\D/g, '')) || 0), 0)
    return `ORD${String(max + 1).padStart(3, '0')}`
}

function normalize(data) {
    return {
        customer_name: data.customer_name,
        customer_type: data.customer_type,
        source: data.source,
        product: data.product,
        product_name: (data.model_name || '').trim() || labelOf(PRODUCTS, data.product),
        quantity: Number(data.quantity),
        unit_price: Number(data.unit_price),
        order_date: data.order_date,
        deadline: data.deadline,
        notes: (data.notes || '').trim(),
    }
}

export async function getOrders() {
    await wait(500)
    return structuredClone(load())
}

export async function createOrder(data) {
    await wait(700)
    const list = load()
    const order = { id: nextId(list), status: 'baru', ...normalize(data) }
    list.push(order)
    save()
    return structuredClone(order)
}

export async function updateOrder(id, data) {
    await wait(700)
    const list = load()
    const i = list.findIndex((o) => o.id === id)
    if (i < 0) throw new Error('Pesanan tidak ditemukan.')
    list[i] = { ...list[i], ...normalize(data) }
    save()
    return structuredClone(list[i])
}

export async function updateOrderStatus(id, status) {
    await wait(300)
    const list = load()
    const i = list.findIndex((o) => o.id === id)
    if (i < 0) throw new Error('Pesanan tidak ditemukan.')
    list[i] = { ...list[i], status }
    save()
    return { id, status }
}

export async function deleteOrder(id) {
    await wait(400)
    const list = load()
    const i = list.findIndex((o) => o.id === id)
    if (i < 0) throw new Error('Pesanan tidak ditemukan.')
    list.splice(i, 1)
    save()
    return { id }
}

// Hapus semua pesanan dan buat ulang dari data demo.
export async function resetOrders() {
    await wait(300)
    cache = buildSeedOrders(today())
    save()
    return structuredClone(cache)
}
