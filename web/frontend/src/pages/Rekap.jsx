import { useMemo, useState } from 'react'
import { Download } from 'lucide-react'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import Skeleton from '../components/skeleton'
import { useToast } from '../components/useToast'
import { useOrders } from '../components/useOrders'
import { downloadCsv, ordersToCsv } from '../lib/csv'
import { formatRupiah } from '../lib/format'
import { monthOf, monthOptions, recapByMonth, recapByProduct, totals } from '../lib/summary'

const nf = (n) => Number(n).toLocaleString('id-ID')

function Metric({ label, value, hint }) {
    return (
        <div className="flex min-h-28 flex-col justify-between rounded-card border border-border bg-card p-4 md:p-5">
        <p className="text-sm font-medium">{label}</p>
        <div>
            <p className="text-2xl font-semibold leading-tight md:text-3xl">{value}</p>
            {hint && <p className="mt-1 text-xs text-primary">{hint}</p>}
        </div>
        </div>
    )
    }

    function RecapTable({ title, firstCol, rows, highlightFirst = false }) {
    return (
        <section className="rounded-card border border-border bg-card p-4 md:p-6">
        <h2 className="mb-4 text-xl font-semibold">{title}</h2>
        <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-sm">
            <thead>
                <tr className="border-b border-border-strong text-left text-primary">
                <th className="py-3 pr-3 font-semibold">{firstCol}</th>
                <th className="px-3 py-3 text-right font-semibold">Pesanan</th>
                <th className="px-3 py-3 text-right font-semibold">Jumlah (pcs)</th>
                <th className="py-3 pl-3 text-right font-semibold">Nilai</th>
                </tr>
            </thead>
            <tbody>
                {rows.map((r, i) => (
                <tr key={r.key || r.product} className="border-b border-border last:border-0">
                    <td className="py-3 pr-3 font-medium">
                    {r.label}
                    {highlightFirst && i === 0 && (
                        <span className="ml-2 inline-block rounded-full bg-done-bg px-2 py-0.5 text-xs font-semibold text-done-text">Terlaris</span>
                    )}
                    </td>
                    <td className="px-3 py-3 text-right">{nf(r.orders)}</td>
                    <td className="px-3 py-3 text-right">{nf(r.pcs)}</td>
                    <td className="py-3 pl-3 text-right">{formatRupiah(r.value)}</td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
        </section>
    )
    }

    export default function Rekap() {
    const toast = useToast()
    const { orders, state, error, reload, today } = useOrders()
    const [period, setPeriod] = useState('semua')

    const months = useMemo(() => monthOptions(orders), [orders])
    // "semua" atau bulan yang ada di daftar bulan. Jika tidak, default ke "semua"  
    const activePeriod = period === 'semua' || months.some((m) => m.value === period) ? period : 'semua'

    const filtered = useMemo(
        () => (activePeriod === 'semua' ? orders : orders.filter((o) => monthOf(o.order_date) === activePeriod)),
        [orders, activePeriod],
    )
    const total = useMemo(() => totals(filtered), [filtered])
    const byProduct = useMemo(() => recapByProduct(filtered), [filtered])
    const byMonth = useMemo(() => recapByMonth(filtered), [filtered])
    const best = byProduct[0]

    function handleExport() {
        try {
        const rows = [...filtered].sort((a, b) => (a.order_date < b.order_date ? -1 : a.order_date > b.order_date ? 1 : a.id.localeCompare(b.id)))
        downloadCsv(`pesanan-fabricate-${activePeriod === 'semua' ? 'semua' : activePeriod}-${today}.csv`, ordersToCsv(rows))
        toast.success(`File CSV diunduh (${rows.length} pesanan)`)
        } catch {
        toast.error('File CSV belum terunduh. Coba lagi.')
        }
    }

    return (
        <main className="mx-auto max-w-[1440px] px-4 pb-32 pt-6 md:px-6 md:pb-10">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <h1 className="text-2xl font-semibold">Rekap Pesanan</h1>
            <div className="flex flex-wrap items-end gap-3">
            <div>
                <label htmlFor="periode-rekap" className="mb-1 block text-sm font-medium">
                Periode
                </label>
                <select
                id="periode-rekap"
                value={activePeriod}
                onChange={(e) => setPeriod(e.target.value)}
                disabled={state !== 'ready'}
                className="min-h-11 rounded-field border border-border-strong bg-white/40 px-3 text-base text-header outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
                >
                <option value="semua">Semua waktu</option>
                {months.map((m) => (
                    <option key={m.value} value={m.value}>
                    {m.label}
                    </option>
                ))}
                </select>
            </div>
            <Button variant="outline" onClick={handleExport} disabled={state !== 'ready' || filtered.length === 0}>
                <Download className="size-4" aria-hidden /> Unduh CSV
            </Button>
            </div>
        </div>

        {state === 'loading' && (
            <div aria-busy="true" aria-label="Memuat rekap" className="flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-28 rounded-card" />
                ))}
            </div>
            <Skeleton className="h-72 rounded-card" />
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

        {state === 'ready' && filtered.length === 0 && <EmptyState title="Belum ada pesanan untuk direkap." />}

        {state === 'ready' && filtered.length > 0 && (
            <div className="flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-4">
                <Metric label="Jumlah Pesanan" value={nf(total.orders)} />
                <Metric label="Total Pcs" value={nf(total.pcs)} />
                <Metric label="Total Nilai" value={formatRupiah(total.value)} />
                <Metric label="Produk Terlaris" value={best.label} hint={`${nf(best.orders)} pesanan, ${formatRupiah(best.value)}`} />
            </div>

            <RecapTable title="Rekap per Produk" firstCol="Produk" rows={byProduct} highlightFirst />
            {activePeriod === 'semua' && byMonth.length > 1 && <RecapTable title="Rekap per Bulan" firstCol="Bulan" rows={byMonth} />}

            <p className="text-sm text-primary">
                Dihitung dari semua pesanan menurut tanggal pesan, termasuk yang belum selesai. Produk terlaris adalah yang paling sering dipesan. Nilai = jumlah x harga per pcs.
            </p>
            </div>
        )}
        </main>
    )
}
