import { createContext, useCallback, useContext, useState } from 'react'
import { CheckCircle2, XCircle, Loader2, X } from 'lucide-react'
import { ToastContext } from './useToast'

const STYLE = {
    success: { cls: 'bg-done-bg text-done-text', Icon: CheckCircle2 },
    error: { cls: 'bg-late-bg text-late-text', Icon: XCircle },
    loading: { cls: 'bg-new-bg text-new-text', Icon: Loader2 },
}


export function ToastProvider({ children }) {
    const [items, setItems] = useState([])

    const remove = useCallback((id) => setItems((l) => l.filter((t) => t.id !== id)), [])
    const push = useCallback(
    (type, message) => {
        const id = Date.now() + Math.random()
        setItems((l) => [...l, { id, type, message }])
        if (type !== 'loading') setTimeout(() => remove(id), 4000)
        return id
    },
    [remove],
    )

    const api = {
    success: (m) => push('success', m),
    error: (m) => push('error', m),
    loading: (m) => push('loading', m),
    dismiss: remove,
    }

    return (
    <ToastContext.Provider value={api}>
        {children}
        <div className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2 sm:left-auto sm:right-6 sm:bottom-6">
        {items.map(({ id, type, message }) => {
            const { cls, Icon } = STYLE[type]
            return (
            <div
                key={id}
                role={type === 'error' ? 'alert' : 'status'}
                className={`pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-field border border-border-strong px-4 py-3 text-sm font-medium shadow-sm ${cls}`}
            >
                <Icon className={`size-5 shrink-0 ${type === 'loading' ? 'animate-spin' : ''}`} aria-hidden />
                <span className="flex-1">{message}</span>
                <button onClick={() => remove(id)} aria-label="Tutup" className="rounded p-1 hover:bg-black/5">
                <X className="size-4" />
                </button>
            </div>
            )
        })}
        </div>
    </ToastContext.Provider>
    )
}
