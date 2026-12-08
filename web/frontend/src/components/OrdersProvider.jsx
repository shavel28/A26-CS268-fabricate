import { useCallback, useEffect, useMemo, useState } from 'react'
import { createOrder, deleteOrder, getOrders, resetOrders, today, updateOrder, updateOrderStatus } from '../api/orders'
import { getErrorMessage } from '../api/client'
import { OrdersContext } from './useOrders'

// Menyimpan daftar pesanan satu kali untuk semua halaman (Dashboard, Pesanan, Rekap, penanda di menu).
export function OrdersProvider({ children }) {
    const [orders, setOrders] = useState([])
    const [state, setState] = useState('loading') // loading | ready | error
    const [error, setError] = useState('')
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
        let cancelled = false
        getOrders()
        .then((list) => {
            if (cancelled) return
            setOrders(list)
            setState('ready')
        })
        .catch((e) => {
            if (cancelled) return
            setError(getErrorMessage(e))
            setState('error')
        })
        return () => {
        cancelled = true
        }
    }, [reloadKey])

    const reload = useCallback(() => {
        setState('loading')
        setReloadKey((k) => k + 1)
    }, [])

    const add = useCallback(async (data) => {
        const order = await createOrder(data)
        setOrders((l) => [...l, order])
        return order
    }, [])

    const edit = useCallback(async (id, data) => {
        const order = await updateOrder(id, data)
        setOrders((l) => l.map((o) => (o.id === id ? order : o)))
        return order
    }, [])

    const changeStatus = useCallback(async (id, status) => {
        await updateOrderStatus(id, status)
        setOrders((l) => l.map((o) => (o.id === id ? { ...o, status } : o)))
    }, [])

    const remove = useCallback(async (id) => {
        await deleteOrder(id)
        setOrders((l) => l.filter((o) => o.id !== id))
    }, [])

    const resetDemo = useCallback(async () => {
        setOrders(await resetOrders())
    }, [])

    const value = useMemo(
        () => ({ orders, state, error, reload, add, edit, changeStatus, remove, resetDemo, today: today() }),
        [orders, state, error, reload, add, edit, changeStatus, remove, resetDemo],
    )

    return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>
}
