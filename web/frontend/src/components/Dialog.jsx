import { useEffect, useRef } from 'react'

export default function Dialog({ open, onClose, label, side = 'center', children }) {

    const ref = useRef(null)

useEffect(() => {
    if (!open) return
    const previous = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    ref.current?.focus()
    return () => {
        document.body.style.overflow = overflow
        previous?.focus?.()
    }
}, [open])

if (!open) return null

function onKeyDown(e) {
    if (e.key === 'Escape') {
    e.stopPropagation()
    onClose()
    return
    }
    if (e.key !== 'Tab') return
    const items = ref.current.querySelectorAll('button:not([disabled]), [href], input, select, textarea')
    if (!items.length) return
    const first = items[0]
    const last = items[items.length - 1]
    const active = document.activeElement
    if (e.shiftKey && (active === first || active === ref.current)) {
        e.preventDefault()
        last.focus()
    } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first.focus()
    }
}

const wrap = side === 'right' ? 'flex justify-end' : 'grid place-items-center p-4'
const panel =
    side === 'right'
        ? 'flex h-full w-full max-w-md flex-col bg-card shadow-xl sm:rounded-l-card'
        : 'w-full max-w-sm rounded-card bg-card shadow-xl'

return (
    <div className={`fixed inset-0 z-40 bg-header/40 ${wrap}`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
        <div ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} onKeyDown={onKeyDown} className={`${panel} outline-none`}>
        {children}
    </div>
    </div>
)
}