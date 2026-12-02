import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, ChevronDown, Plus } from 'lucide-react'
import StatCard from '../components/statcard'
import OrderSummary from '../components/ordersummary'
import WeeklyChart from '../components/weeklychart'
import Skeleton from '../components/skeleton'
import EmptyState from '../components/EmptyState'
import Button from '../components/Button'
import { useToast } from '../components/useToast'
import { getDashboardSummary, getOrders, today, updateOrderStatus } from '../api/orders'
import { getErrorMessage } from '../api/client'
import { sortByDeadline } from '../lib/deadline'

function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat dashboard">
      <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-36 rounded-card" />
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <Skeleton className="h-96 rounded-card lg:col-span-8" />
        <Skeleton className="h-96 rounded-card lg:col-span-4" />
      </div>
    </div>
  )
}

export default function Dashboard() {
  const toast = useToast()
  const [state, setState] = useState('loading') // loading | ready | error
  const [error, setError] = useState('')
  const [summary, setSummary] = useState(null)
  const [orders, setOrders] = useState([])
  const [updatingId, setUpdatingId] = useState(null)

  const [reloadKey, setReloadKey] = useState(0)

  // Ambil data. Hanya memanggil setState di dalam callback (setelah data datang), bukan langsung di body effect.
  useEffect(() => {
    let cancelled = false
    Promise.all([getDashboardSummary(), getOrders()])
      .then(([s, o]) => {
        if (cancelled) return
        setSummary(s)
        setOrders(sortByDeadline(o))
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

  function retry() {
    setState('loading')
    setReloadKey((k) => k + 1)
  }

  async function handleStatusChange(order, status) {
    setUpdatingId(order.id)
    try {
      await updateOrderStatus(order.id, status)
      setOrders((list) => sortByDeadline(list.map((o) => (o.id === order.id ? { ...o, status } : o))))
      toast.success(`Status diubah menjadi ${status.charAt(0).toUpperCase() + status.slice(1)}`)
    } catch {
      toast.error('Status belum berubah. Coba lagi.')
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <main className="mx-auto max-w-[1440px] px-4 pb-28 pt-6 md:px-6 md:pb-10">
      <h1 className="sr-only">Dashboard</h1>

      {/* Filter tanggal. TODO: sambungkan ke kalender + parameter ?start=&end= saat API siap */}
      <div className="mb-6 flex justify-end">
        <button className="inline-flex min-h-11 items-center gap-3 rounded-field border border-border-strong bg-card px-4 text-sm font-medium text-primary hover:bg-hover">
          <CalendarDays className="size-5" aria-hidden />
          4 Feb 2026 - 5 Feb 2026
          <ChevronDown className="size-4" aria-hidden />
        </button>
      </div>

      {state === 'loading' && <DashboardSkeleton />}

      {state === 'error' && (
        <div role="alert" className="flex flex-col items-center gap-4 rounded-card border border-border bg-card px-6 py-16 text-center">
          <p className="text-lg font-semibold">{error}</p>
          <Button variant="outline" onClick={retry}>
            Coba lagi
          </Button>
        </div>
      )}

      {state === 'ready' && orders.length === 0 && (
        <EmptyState
          title="Belum ada pesanan. Catat pesanan pertama Anda."
          action={
            <Link to="/pesanan/baru" className="inline-flex min-h-11 items-center gap-2 rounded-field bg-primary px-4 text-sm font-semibold text-cream hover:bg-header">
              <Plus className="size-4" aria-hidden /> Catat Pesanan
            </Link>
          }
        />
      )}

      {state === 'ready' && orders.length > 0 && (
        <>
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            <StatCard label="Total Pesanan" value={summary.total_orders} />
            <StatCard label="Pesanan Aktif" value={summary.active_orders} />
            <StatCard label="Hampir Tenggat (H-3)" value={summary.near_deadline} tone="amber" />
            <StatCard label="Terlambat" value={summary.late} tone="red" />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <OrderSummary orders={orders} today={today()} onStatusChange={handleStatusChange} updatingId={updatingId} />
            </div>
            <section className="rounded-card border border-border bg-card p-5 md:p-6 lg:col-span-4">
              <h2 className="mb-6 text-xl font-semibold">Pesanan per Minggu</h2>
              <WeeklyChart values={summary.weekly} />
            </section>
          </div>
        </>
      )}

      {/* Tombol melayang (ponsel saja; di desktop tombolnya ada di header) */}
      <Link
        to="/pesanan/baru"
        className="fixed bottom-4 right-4 z-30 inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-cream shadow-md md:hidden"
      >
        <Plus className="size-5" aria-hidden /> Catat Pesanan
      </Link>
    </main>
  )
}
