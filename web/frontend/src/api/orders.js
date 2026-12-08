import { mockOrders, mockSummary, TODAY } from '../mocks/orders'
import { PRODUCTS, labelOf } from '../lib/options'


const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const FAIL_RATE = 0

async function simulate(value, ms = 700) {
    await wait(ms)
    if (Math.random() < FAIL_RATE) throw new Error('Terjadi masalah. Periksa koneksi lalu coba lagi.')
    return structuredClone(value)
}

export const today = () => TODAY // nanti: new Date().toISOString().slice(0, 10)

export const getOrders = () => simulate(mockOrders)
export const getDashboardSummary = () => simulate(mockSummary)
export async function updateOrderStatus(id, status) {
    await simulate(null, 400)
    return { id, status }
}

export async function createOrder(data) {
    await simulate(null, 1000)
    const id = `ORD${String(mockOrders.length + 1).padStart(3, '0')}`
    const order = {
    id,
    product_name: data.model_name || labelOf(PRODUCTS, data.product),
    quantity: data.quantity,
    deadline: data.deadline,
    status: 'baru',
    }
    mockOrders.push(order)
    return order
}

const initialOrders = structuredClone(mockOrders)

export async function updateOrder(id, data) {
    await simulate(null, 800)
    const i = mockOrders.findIndex((o) => o.id === id)
    if (i === -1) throw new Error('Pesanan tidak ditemukan.')
    mockOrders[i] = {
        ...mockOrders[i],
        product_name: data.model_name || labelOf(PRODUCTS, data.product),
        quantity: data.quantity,
        deadline: data.deadline,
    }
    return structuredClone(mockOrders[i])
}

export async function deleteOrder(id) {
    await simulate(null, 500)
    const i = mockOrders.findIndex((o) => o.id === id)
    if (i !== -1) mockOrders.splice(i, 1)
    return { id }
}

export async function resetOrders() {
    await simulate(null, 500)
    mockOrders.splice(0, mockOrders.length, ...structuredClone(initialOrders))
    return structuredClone(mockOrders)
}