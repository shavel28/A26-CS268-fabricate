import { client } from './client'
import { addDays } from '../lib/format'

export async function getDeadlineSuggestion({ product, quantity, order_date }) {
    const { data } = (await client.get('/api/suggestions', { params: { product, quantity } })).data
    return { ...data, suggested_deadline: addDays(order_date, data.estimated_days) }
}
