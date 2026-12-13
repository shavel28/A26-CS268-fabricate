import { client } from './client'
import { todayISO } from '../lib/format'

export const today = todayISO
const ids = new Map() // kode pesanan -> id database

function toOrder(o) {
    const d = o.details[0] || {}
    ids.set(o.order_code, o.id)
    return {
        id: o.order_code,
        customer_name: o.customer.name,
        customer_type: o.customer_type,
        source: o.source,
        product: o.product,
        product_name: d.product_name,
        quantity: d.quantity,
        unit_price: d.unit_price,
        order_date: o.order_date,
        deadline: o.target_date || o.order_date,
        status: o.status,
        notes: o.notes,
    }
}

export const getOrders = async () => (await client.get('/api/orders')).data.data.map(toOrder)
export const createOrder = async (data) => toOrder((await client.post('/api/orders', data)).data.data)
export const updateOrder = async (id, data) => toOrder((await client.put(`/api/orders/${ids.get(id)}`, data)).data.data)
export const updateOrderStatus = (id, status) => client.patch(`/api/orders/${ids.get(id)}/status`, { status })
export const deleteOrder = (id) => client.delete(`/api/orders/${ids.get(id)}`)
