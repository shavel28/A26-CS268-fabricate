// Grafik batang sederhana tanpa library
export default function WeeklyChart({ values, max = 6, ticks = [0, 2, 4, 6] }) {
    return (
    <div className="flex h-64 gap-3" role="img" aria-label={`Pesanan per minggu: ${values.map((v, i) => `Minggu ${i + 1} ${v}`).join(', ')}`}>

        <div className="flex flex-col-reverse justify-between pb-6 text-xs text-primary">
        {ticks.map((t) => (
            <span key={t}>{t}</span>
        ))}
        </div>
        <div className="relative flex flex-1 items-end gap-3 pb-6">

        <div className="pointer-events-none absolute inset-x-0 top-0 bottom-6">
            {ticks.map((t) => (
            <div key={t} className="absolute inset-x-0 border-t border-border" style={{ bottom: `${(t / max) * 100}%` }} />
            ))}
        </div>
        {values.map((v, i) => (
            <div key={i} className="relative flex h-full flex-1 flex-col justify-end">
            <div className="relative w-full rounded-t-md bg-primary" style={{ height: `${(v / max) * 100}%` }}>
                <span className="absolute -top-5 inset-x-0 text-center text-xs font-medium">{v}</span>
            </div>
            <span className="absolute -bottom-6 inset-x-0 text-center text-xs text-primary">Minggu {i + 1}</span>
            </div>
        ))}
        </div>
    </div>
    )
}
