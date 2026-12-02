import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Bell, CircleHelp, Layers, Menu, Plus, X } from 'lucide-react'

const MENU = [
    { to: '/', label: 'Dashboard', end: true },
    { to: '/pesanan', label: 'Pesanan' },
    { to: '/rekap', label: 'Rekap' },
    { to: '/katalog', label: 'Katalog' },
]

const linkCls = ({ isActive }) =>
    `relative flex h-16 items-center px-1 text-[15px] font-medium transition-colors ${
    isActive ? 'font-semibold text-cream after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-hover-blue' : 'text-cream/70 hover:text-cream'
    }`

export default function Navbar({ notifCount = 3 }) {
    const [open, setOpen] = useState(false)

    return (
    <header className="sticky top-0 z-40 bg-header text-cream">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 md:px-6">
        
        //kiri
        <div className="flex items-center gap-2">
            <button
            className="-ml-2 grid size-11 place-items-center rounded-field hover:bg-white/10 md:hidden"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            onClick={() => setOpen((v) => !v)}
            >
            {open ? <X /> : <Menu />}
            </button>
            <Link to="/" className="flex items-center gap-2 text-lg font-bold">
            <span className="grid size-8 place-items-center rounded-lg bg-cream text-header">
                <Layers className="size-5" aria-hidden />
            </span>
            Fabricate
            </Link>
        </div>

        //tengah
        <nav className="hidden items-center gap-8 md:flex" aria-label="Menu utama">
            {MENU.map((m) => (
            <NavLink key={m.to} to={m.to} end={m.end} className={linkCls}>
                {m.label}
            </NavLink>
            ))}
        </nav>

        /kanan
        <div className="flex items-center gap-1 sm:gap-3">
            <Link
            to="/pesanan/baru"
            className="hidden min-h-11 items-center gap-2 rounded-field border border-white/20 bg-primary px-4 text-sm font-semibold hover:bg-primary/80 md:inline-flex"
            >
            <Plus className="size-4" aria-hidden /> Catat Pesanan
            </Link>
            <button aria-label="Bantuan" className="hidden size-11 place-items-center rounded-field hover:bg-white/10 sm:grid">
            <CircleHelp />
            </button>
            <button aria-label={`Notifikasi, ${notifCount} pesanan perlu perhatian`} className="relative grid size-11 place-items-center rounded-field hover:bg-white/10">
            <Bell />
            {notifCount > 0 && (
                <span className="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-h3-bg text-[11px] font-bold text-h3-text">
                    {notifCount}
                </span>
            )}
            </button>
            <button aria-label="Profil" className="hidden size-10 rounded-full border border-white/30 bg-primary sm:block" />
            </div>
        </div>

        {open && (
        <nav className="border-t border-white/10 bg-header px-4 pb-3 md:hidden" aria-label="Menu utama">
            {MENU.map((m) => (
            <NavLink
                key={m.to}
                to={m.to}
                end={m.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                `flex min-h-11 items-center rounded-field px-3 text-base ${isActive ? 'bg-white/10 font-semibold' : 'text-cream/80'}`
                }
            >
                {m.label}
            </NavLink>
            ))}
        </nav>
        )}
    </header>
    )
}
