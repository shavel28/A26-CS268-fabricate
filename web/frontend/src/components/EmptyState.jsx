export default function EmptyState({ title, action }) {
    return (
    <div className="flex flex-col items-center gap-4 rounded-card border border-border bg-card px-6 py-16 text-center">
        <p className="text-lg font-semibold">{title}</p>
        {action}
    </div>
    )
}
