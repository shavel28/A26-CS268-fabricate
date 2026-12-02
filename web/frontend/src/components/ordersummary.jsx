import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { DeadlineBadge, StatusSelect } from './Badges'
import { getDeadlineFlag } from '../lib/deadline'
import { formatTanggal } from '../lib/format'

function Tenggat({ order, today }) {
    const flag = getDeadlineFlag(order.deadline, order.status, today)
    const done = order.status === 'selesai'
    return (
        <div className="flex flex-col items-start gap-1">
            <span className={flag === 'terlambat' ? 'font-semibold text-late-text' : done ? 'text-primary/60' : ''}>
                {formatTanggal(order.deadline)}
            </span>
        <DeadlineBadge flag={flag} />
        </div>
    )
}

export default function OrderSummary({ orders, today, onStatusChange, updatingId }) {
    const status = (o) => (
    <StatusSelect
        value={o.status}
        disabled={updatingId === o.id}
        label={`Ubah status ${o.id}`}
        onChange={(s) => onStatusChange(o, s)}
    />
    )

    return (
    <section className="flex h-full flex-col rounded-card border border-border bg-card p-5 md:p-6">
        <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Ringkasan Pesanan</h2>
        <Link to="/pesanan" className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary hover:underline">
            Lihat semua <ArrowRight className="size-4" aria-hidden />
        </Link>
        </div>


        <div className="hidden md:block">
        <table className="w-full text-sm">
            <thead>
            <tr className="border-b border-border-strong text-left text-primary">
                <th className="px-3 py-3 font-semibold">No. Order</th>
                <th className="px-3 py-3 font-semibold">Nama Produk</th>
                <th className="px-3 py-3 text-center font-semibold">Jumlah</th>
                <th className="px-3 py-3 font-semibold">Tenggat</th>
                <th className="px-3 py-3 font-semibold">Status</th>
            </tr>
            </thead>
            <tbody>
            {orders.map((o) => (
                <tr key={o.id} className="border-b border-border last:border-0">
                    <td className="px-3 py-4">{o.id}</td>
                    <td className="px-3 py-4">{o.product_name}</td>
                    <td className="px-3 py-4 text-center">{o.quantity}</td>
                    <td className="px-3 py-3">
                    <Tenggat order={o} today={today} />
                    </td>
                    <td className="px-3 py-4">{status(o)}</td>
                </tr>
            ))}
            </tbody>
        </table>
        </div>


        <ul className="flex flex-col gap-3 md:hidden">
        {orders.map((o) => (
            <li key={o.id} className="rounded-field border border-border p-4">
            <div className="flex items-start justify-between gap-3">
                <div>
                <p className="text-xs text-primary">{o.id}</p>
                <p className="font-semibold">{o.product_name}</p>
                <p className="text-sm text-primary">{o.quantity} pcs</p>
                </div>
                {status(o)}
            </div>
            <div className="mt-3 text-sm">
                <span className="text-primary">Tenggat: </span>
                <Tenggat order={o} today={today} />
            </div>
            </li>
        ))}
        </ul>
    </section>
    )
}
