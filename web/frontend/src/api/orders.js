import { mockOrders, mockSummary, TODAY } from '../mocks/orders'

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