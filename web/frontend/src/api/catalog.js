import { useCallback, useEffect, useState } from 'react'
import { client, getErrorMessage } from './client'
import { formatRupiah } from '../lib/format'

export const CATEGORIES = ['Daster', 'Gamis', 'Kaos', 'Jersey', 'Seragam']
export const priceLabel = (p) => `${formatRupiah(p.price_min)} - ${formatRupiah(p.price_max)}`
export const saveProduct = (p) => (p.id ? client.put(`/api/catalog/${p.id}`, p) : client.post('/api/catalog', p))
export const deleteProduct = (id) => client.delete(`/api/catalog/${id}`)

export function useCatalog() {
    const [items, setItems] = useState([])
    const [state, setState] = useState('loading')
    const [error, setError] = useState('')
    const reload = useCallback(
        () => client.get('/api/catalog')
            .then((r) => { setItems(r.data.data); setState('ready') })
            .catch((e) => { setError(getErrorMessage(e)); setState('error') }),
        [],
    )
    useEffect(() => { reload() }, [reload])
    return { items, state, error, reload }
}
