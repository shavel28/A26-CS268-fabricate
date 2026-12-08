import { ChevronRight } from 'lucide-react'
import { StatusSelect } from './Badges'
import TenggatCell from './TenggatCell'
import { formatRupiah } from '../lib/format'

// Daftar lengkap di halaman Pesanan: tabel di layar lebar, kartu di ponsel.
export default function OrderList({ orders, today, onOpen, onStatusChange, updatingId }) {
    const status = (o) => (
        <StatusSelect value={o.status} disabled={updatingId === o.id} label={`Ubah status ${o.id}`} onChange={(s) => onStatusChange(o, s)} />
    )

    return (
        <>
        <div className="hidden overflow-x-auto rounded-card border border-border bg-card md:block">
            <table className="w-full text-sm">
            <thead>
                <tr className="border-b border-border-strong text-left text-primary">
                <th className="px-4 py-3 font-semibold">No. Order</th>
                <th className="px-4 py-3 font-semibold">Pemesan</th>
                <th className="px-4 py-3 font-semibold">Produk</th>
                <th className="px-4 py-3 text-center font-semibold">Jumlah</th>
                <th className="px-4 py-3 font-semibold">Tenggat</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-2 py-3">
                    <span className="sr-only">Detail</span>
                    </th>
                    </tr>
                </thead>
                
                <tbody>
                    {orders.map((o) => (
                    <tr key={o.id} className="border-b border-border last:border-0">
                        <td className="px-4 py-4">{o.id}</td>
                        <td className="px-4 py-4">{o.customer_name}</td>
                        <td className="px-4 py-4">{o.product_name}</td>
                        <td className="px-4 py-4 text-center">{o.quantity}</td>
                        <td className="px-4 py-3">
                        <TenggatCell order={o} today={today} />
                        </td>
                        <td className="px-4 py-4">{status(o)}</td>
                        <td className="px-2 py-2">
                        <button
                            onClick={() => onOpen(o)}
                            aria-label={`Lihat detail ${o.id}`}
                            className="grid size-11 place-items-center rounded-field text-primary hover:bg-hover"
                        >
                            <ChevronRight />
                        </button>
                        </td>
                    </tr>
                    ))}
                </tbody>
                </table>
            </div>

            <ul className="flex flex-col gap-3 md:hidden">
                {orders.map((o) => (
                <li key={o.id} className="rounded-card border border-border bg-card p-4">
                    <div className="flex items-start justify-between gap-3">
                    <button onClick={() => onOpen(o)} className="min-w-0 text-left" aria-label={`Lihat detail ${o.id}, ${o.product_name}`}>
                        <p className="text-xs text-primary">{o.id}</p>
                        <p className="font-semibold">{o.product_name}</p>
                        <p className="text-sm text-primary">
                        {o.customer_name} · {o.quantity} pcs
                        </p>
                        <p className="text-sm text-primary">{formatRupiah(o.quantity * o.unit_price)}</p>
                    </button>
                    {status(o)}
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3 text-sm">
                    <div className="flex items-center gap-2">
                        <span className="text-primary">Tenggat:</span>
                        <TenggatCell order={o} today={today} inline />
                    </div>
                    <button onClick={() => onOpen(o)} className="inline-flex min-h-11 items-center gap-1 font-medium text-primary">
                        Detail <ChevronRight className="size-4" aria-hidden />
                    </button>
                    </div>
                </li>
                ))}
            </ul>
            </>
        )
}
