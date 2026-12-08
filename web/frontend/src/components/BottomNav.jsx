import { NavLink } from 'react-router-dom'
import { ChartColumn, ClipboardList, LayoutDashboard, Store } from 'lucide-react'

const ITEMS = [
    { to: '/', label: 'Dashboard', end: true, Icon: LayoutDashboard },
    { to: '/pesanan', label: 'Pesanan', Icon: ClipboardList },
    { to: '/rekap', label: 'Rekap', Icon: ChartColumn },
    { to: '/katalog', label: 'Katalog', Icon: Store },
]

// Menu bawah, hanya tampil di layar ponsel.
export default function BottomNav() {
    return (
    <nav
        aria-label="Menu utama"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border-strong bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
    >
        <ul className="grid grid-cols-4">
        {ITEMS.map(({ to, label, end, Icon }) => (
            <li key={to}>
            <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                `flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium ${isActive ? 'font-semibold text-header' : 'text-primary/70'}`
                }
            >
                {({ isActive }) => (
                <>
                    <span className={`grid h-7 w-14 place-items-center rounded-full ${isActive ? 'bg-hover-blue' : ''}`}>
                    <Icon className="size-5" aria-hidden />
                    </span>
                    {label}
                </>
                )}
            </NavLink>
            </li>
        ))}
        </ul>
    </nav>
    )
}
