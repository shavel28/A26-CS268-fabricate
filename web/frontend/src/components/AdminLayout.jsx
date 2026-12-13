import { useEffect } from 'react'
import { Outlet, useLocation, Navigate } from 'react-router-dom'
import { getToken } from '../lib/auth'
import Navbar from './navbar'
import BottomNav from './BottomNav'
import FloatingAdd from './FloatingAdd'
import { OrdersProvider } from './OrdersProvider'

export default function AdminLayout() {
    const { pathname } = useLocation()

    useEffect(() => {
        window.scrollTo(0, 0)
    }, [pathname])

    if (!getToken()) return <Navigate to="/masuk" replace />

    const isForm = pathname === '/pesanan/baru' || /^\/pesanan\/[^/]+\/ubah$/.test(pathname)
    const showFab = pathname === '/' || pathname === '/pesanan'

    return (
        <OrdersProvider>
        <Navbar />
        <Outlet />
        {!isForm && <BottomNav />}
        {showFab && <FloatingAdd />}
        </OrdersProvider>
    )
}