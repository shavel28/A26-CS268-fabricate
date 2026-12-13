import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Bell, Clock, LogOut, TriangleAlert, User } from 'lucide-react'
import { DeadlineBadge } from './Badges'
import { useOrders } from './useOrders'
import { getDeadlineFlag, sortByDeadline } from '../lib/deadline'
import { formatTanggal } from '../lib/format'
import { logout } from '../lib/auth'

const trigger = 'relative grid size-11 place-items-center rounded-field hover:bg-white/10'
const panel = 'absolute right-2 top-16 z-50 rounded-card border border-border bg-card text-header shadow-lg'

export default function HeaderMenus() {
    const { orders, today } = useOrders()
    const { pathname } = useLocation()
    const [open, setOpen] = useState(null) // { name, pathname }
    const active = open?.pathname === pathname ? open.name : null
    const toggle = (name) => setOpen(active === name ? null : { name, pathname })
    const list = sortByDeadline(orders)
        .map((o) => ({ ...o, flag: getDeadlineFlag(o.deadline, o.status, today) }))
        .filter((o) => o.flag)

    useEffect(() => {
        const close = (e) => e.key === 'Escape' && setOpen(null)
        window.addEventListener('keydown', close)
        return () => window.removeEventListener('keydown', close)
    }, [])

    return (
        <>
            <button aria-label={`Notifikasi, ${list.length} pesanan perlu perhatian`} aria-expanded={active === 'notif'} onClick={() => toggle('notif')} className={trigger}>
                <Bell />
                {list.length > 0 && <span className="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-h3-bg text-[11px] font-bold text-h3-text">{list.length}</span>}
            </button>
            <button aria-label="Akun" aria-expanded={active === 'akun'} onClick={() => toggle('akun')} className={`${trigger} rounded-full border border-white/30 bg-primary`}>
                <User className="size-5" />
            </button>
            {active === 'notif' && (
                <div className={`${panel} w-[calc(100vw-1rem)] max-w-sm`}>
                    <div className="border-b border-border p-4">
                        <p className="flex justify-between text-lg font-semibold">Notifikasi <span className="text-sm font-normal">{list.length} pesanan</span></p>
                        <p className="text-sm text-primary">{list.length ? 'Pesanan yang perlu perhatian segera.' : 'Tidak ada pesanan yang mendesak.'}</p>
                    </div>
                    <ul className="max-h-[60svh] overflow-y-auto">
                        {list.map((o) => {
                            const Icon = o.flag === 'terlambat' ? TriangleAlert : Clock
                            return (
                                <li key={o.id} className="border-b border-border last:border-0">
                                    <Link to="/pesanan?tampil=perhatian" onClick={() => setOpen(null)} className="flex gap-3 p-4 hover:bg-hover">
                                        <span className={`grid size-9 shrink-0 place-items-center rounded-full ${o.flag === 'terlambat' ? 'bg-late-bg text-late-text' : 'bg-h3-bg text-h3-text'}`}><Icon className="size-4" aria-hidden /></span>
                                        <span className="flex-1 text-sm"><b className="block">{o.id}</b>{o.product_name}<span className="block">Tenggat {formatTanggal(o.deadline)}</span></span>
                                        <span><DeadlineBadge flag={o.flag} /></span>
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                </div>
            )}
            {active === 'akun' && (
                <div className={`${panel} p-2`}>
                    <button onClick={logout} className="flex min-h-11 items-center gap-2 rounded-field px-4 text-sm font-semibold hover:bg-hover">
                        <LogOut className="size-4" aria-hidden /> Keluar
                    </button>
                </div>
            )}
        </>
    )
}
