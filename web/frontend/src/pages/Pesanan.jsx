import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, Search } from 'lucide-react'
import OrderList from '../components/OrderList'
import OrderDetail from '../components/OrderDetail'
import Dialog from '../components/Dialog'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import Skeleton from '../components/skeleton'
import Button from '../components/Button'
import { useToast } from '../components/useToast'
import { useOrders } from '../components/useOrders'
import { getDeadlineFlag, sortByDeadline } from '../lib/deadline'
import { PRODUCTS, labelOf } from '../lib/options'

const FILTERS = [
    { value: 'semua', label: 'Semua' },
    { value: 'aktif', label: 'Aktif' },
    { value: 'perhatian', label: 'Perlu perhatian' },
    { value: 'selesai', label: 'Selesai' },
]

const statusLabel = (s) => s.charAt(0).toUpperCase() + s.slice(1)

export default function Pesanan() {
    const toast = useToast()
    const navigate = useNavigate()
    const { orders, state, error, reload, changeStatus, remove, today } = useOrders()
    const [params, setParams] = useSearchParams()
    const [query, setQuery] = useState('')
    const [openId, setOpenId] = useState(null)
    const [confirmDelete, setConfirmDelete] = useState(false)
    const [busy, setBusy] = useState(false)
    const [updatingId, setUpdatingId] = useState(null)

    const requested = params.get('tampil')
    const filter = FILTERS.some((f) => f.value === requested) ? requested : 'semua'

    const counts = useMemo(() => {
        const c = { semua: orders.length, aktif: 0, perhatian: 0, selesai: 0 }
        for (const o of orders) {
        if (o.status === 'selesai') c.selesai++
        else c.aktif++
        if (getDeadlineFlag(o.deadline, o.status, today)) c.perhatian++
        }
        return c
    }, [orders, today])

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase()
        const list = orders.filter((o) => {
        if (filter === 'aktif' && o.status === 'selesai') return false
        if (filter === 'selesai' && o.status !== 'selesai') return false
        if (filter === 'perhatian' && !getDeadlineFlag(o.deadline, o.status, today)) return false
        if (!q) return true
        return [o.id, o.customer_name, o.product_name, labelOf(PRODUCTS, o.product)].some((v) => String(v || '').toLowerCase().includes(q))
        })
        return sortByDeadline(list)
    }, [orders, filter, query, today])

    const opened = orders.find((o) => o.id === openId) || null

    function setFilter(value) {
        setParams(value === 'semua' ? {} : { tampil: value }, { replace: true })
    }

    async function handleStatusChange(order, status) {
        setUpdatingId(order.id)
        try {
        await changeStatus(order.id, status)
        toast.success(`Status ${order.id} diubah menjadi ${statusLabel(status)}`)
        } catch {
        toast.error('Status belum berubah. Coba lagi.')
        } finally {
        setUpdatingId(null)
        }
    }

    async function handleDelete() {
        setBusy(true)
        try {
        await remove(opened.id)
        toast.success(`Pesanan ${opened.id} dihapus`)
        setConfirmDelete(false)
        setOpenId(null)
        } catch {
        toast.error('Pesanan belum terhapus. Coba lagi.')
        } finally {
        setBusy(false)
        }
    }

    return (
        <main className="mx-auto max-w-[1440px] px-4 pb-32 pt-6 md:px-6 md:pb-10">
        <h1 className="mb-4 text-2xl font-semibold">Pesanan</h1>

        <div className="mb-4 flex flex-col gap-3">
            <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-primary/60" aria-hidden />
            <label htmlFor="cari-pesanan" className="sr-only">
                Cari pesanan
            </label>
            <input
                id="cari-pesanan"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama pemesan, produk, atau nomor order"
                className="min-h-11 w-full rounded-field border border-border-strong bg-white/40 pl-11 pr-4 text-base text-header outline-none placeholder:text-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/30"
            />
            </div>

            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0" role="group" aria-label="Filter pesanan">
            {FILTERS.map((f) => {
                const active = filter === f.value
                return (
                <button
                    key={f.value}
                    onClick={() => setFilter(f.value)}
                    aria-pressed={active}
                    className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium ${
                    active ? 'border-primary bg-primary text-cream' : 'border-border-strong bg-card text-primary hover:bg-hover'
                    }`}
                >
                    {f.label}
                    <span className={`text-xs ${active ? 'text-cream/80' : 'text-primary/70'}`}>{counts[f.value]}</span>
                </button>
                )
            })}
            </div>
        </div>

        {state === 'loading' && (
            <div aria-busy="true" aria-label="Memuat pesanan" className="flex flex-col gap-3">
            {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-28 rounded-card" />
            ))}
            </div>
        )}

        {state === 'error' && (
            <div role="alert" className="flex flex-col items-center gap-4 rounded-card border border-border bg-card px-6 py-16 text-center">
            <p className="text-lg font-semibold">{error}</p>
            <Button variant="outline" onClick={reload}>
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

        {state === 'ready' && orders.length > 0 && visible.length === 0 && (
            <EmptyState
            title="Tidak ada pesanan yang cocok."
            action={
                <Button
                variant="outline"
                onClick={() => {
                    setQuery('')
                    setFilter('semua')
                }}
                >
                Tampilkan semua pesanan
                </Button>
            }
            />
        )}

        {state === 'ready' && visible.length > 0 && (
            <OrderList orders={visible} today={today} onOpen={(o) => setOpenId(o.id)} onStatusChange={handleStatusChange} updatingId={updatingId} />
        )}

        <Dialog open={!!opened && !confirmDelete} onClose={() => setOpenId(null)} label="Detail pesanan" side="right">
            {opened && (
            <OrderDetail
                order={opened}
                today={today}
                onClose={() => setOpenId(null)}
                updating={updatingId === opened.id}
                onStatusChange={(s) => handleStatusChange(opened, s)}
                onEdit={() => navigate(`/pesanan/${opened.id}/ubah`)}
                onDelete={() => setConfirmDelete(true)}
            />
            )}
        </Dialog>

        <ConfirmDialog
            open={confirmDelete && !!opened}
            title={opened ? `Hapus pesanan ${opened.id}?` : ''}
            message="Pesanan yang dihapus tidak bisa dikembalikan."
            loading={busy}
            onConfirm={handleDelete}
            onClose={() => setConfirmDelete(false)}
        />
        </main>
    )
}
