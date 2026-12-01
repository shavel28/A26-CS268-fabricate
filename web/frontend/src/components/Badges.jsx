const STATUS = {
    baru: { label: 'Baru', cls: 'bg-new-bg text-new-text' },
    diproses: { label: 'Diproses', cls: 'bg-primary text-cream' },
    selesai: { label: 'Selesai', cls: 'bg-done-bg text-done-text' },
}

const STATUS_OPTIONS = Object.entries(STATUS).map(([value, v]) => ({ value, label: v.label }))
export function StatusSelect({ value, onChange, disabled, label }) {
    const s = STATUS[value]
    return (
    <select
        aria-label={label || 'Ubah status pesanan'}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={`min-h-9 cursor-pointer rounded-full px-3 py-1.5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-60 ${s.cls}`}
    >
        {STATUS_OPTIONS.map((o) => (
        <option key={o.value} value={o.value} className="bg-card text-header">
            {o.label}
        </option>
        ))}
    </select>
    )
}

const DEADLINE = {
    h3: { label: 'H-3', cls: 'bg-h3-bg text-h3-text' },
    terlambat: { label: 'Terlambat', cls: 'bg-late-bg text-late-text' },
}

export function DeadlineBadge({ flag }) {
    if (!flag) return null
    const d = DEADLINE[flag]
    return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${d.cls}`}>{d.label}</span>
}
