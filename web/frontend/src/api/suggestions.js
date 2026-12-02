import { addDays } from '../lib/format'

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const FAIL_RATE = 0 // ubah ke 1 untuk mencoba tampilan "Saran belum tersedia"
const MEDIAN_DAYS = { kaos: 10, atasan_jersey: 7 }

export async function getDeadlineSuggestion({ product, quantity, order_date }) {
    await wait(900)
    if (Math.random() < FAIL_RATE) throw new Error('Saran belum tersedia.')
    const days = MEDIAN_DAYS[product]
  if (!days) return null // data produk belum cukup
    return { estimated_days: days, suggested_deadline: addDays(order_date, days), quantity }
}