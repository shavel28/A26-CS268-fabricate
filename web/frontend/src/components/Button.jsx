import { Loader2 } from 'lucide-react'


const VARIANTS = {
    primary: 'bg-primary text-cream hover:bg-header',
    outline: 'border border-primary text-primary hover:bg-hover',
    text: 'text-primary hover:bg-hover',
}

export default function Button({ variant = 'primary', loading = false, disabled, children, className = '', ...props }) {
    return (
    <button
        disabled={disabled || loading}
        className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-field px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
        {...props}
    >
        {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {children}
    </button>
    )
}