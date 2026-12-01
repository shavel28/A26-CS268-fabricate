const TONES = {
    default: 'bg-card border-border',
    amber: 'bg-h3-bg border-h3-bg text-h3-text',
    red: 'bg-late-bg border-late-bg text-late-text',
}

export default function StatCard({ label, value, tone = 'default' }) {
    return (
    <div className={`flex min-h-36 flex-col rounded-card border p-5 ${TONES[tone]}`}>
        <p className="text-sm font-medium">{label}</p>
        <p className="flex flex-1 items-center justify-center text-4xl font-semibold">{value}</p>
    </div>
    )
}
