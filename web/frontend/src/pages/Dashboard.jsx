import TipCard from '../components/TipCard'
import StatCard from '../components/statcard'
import AnalyticsEmbed from '../components/AnalyticsEmbed'
import Button from '../components/Button'
import { useOrders } from '../components/useOrders'
import { summarize } from '../lib/summary'

export default function Dashboard() {
    const { orders, state, error, reload, today } = useOrders()
    const s = summarize(orders, today)
    const show = (n) => (state === 'ready' ? n : '…')

    return (
        <main className="mx-auto max-w-360 px-4 pb-32 pt-6 md:px-6 md:pb-10">
            <h1 className="sr-only">Dashboard</h1>
            <TipCard />
            {state === 'error' && (
                <div role="alert" className="mb-6 flex items-center justify-between gap-4 rounded-card border border-border bg-card p-4">
                    <p>{error}</p>
                    <Button variant="outline" onClick={reload}>Coba lagi</Button>
                </div>
            )}
            <div className="mb-6 grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-4">
                <StatCard label="Total Pesanan" value={show(s.total)} />
                <StatCard label="Pesanan Aktif" value={show(s.active)} />
                <StatCard label="Hampir Tenggat (H-3)" value={show(s.near)} tone="amber" />
                <StatCard label="Terlambat" value={show(s.late)} tone="red" />
            </div>
            <AnalyticsEmbed />
        </main>
    )
}
