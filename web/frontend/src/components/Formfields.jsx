import { CircleAlert } from 'lucide-react'

const base =
    'min-h-11 w-full rounded-field border bg-white/40 px-4 text-base text-header placeholder:text-primary/50 outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/30 disabled:opacity-60'


function Shell({ id, label, required, error, children }) {
    return (
    <div>
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
        {required && <span aria-hidden> *</span>}
        </label>
        {children}
        {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm text-late-text">
            <CircleAlert className="size-4 shrink-0" aria-hidden /> {error}
        </p>
        )}
    </div>
    )
}

const aria = (id, error) => ({ id, 'aria-invalid': !!error, 'aria-describedby': error ? `${id}-error` : undefined })
const border = (error) => (error ? 'border-late-text' : 'border-border-strong')

export function TextField({ id, label, required, error, ...props }) {
    return (
    <Shell id={id} label={label} required={required} error={error}>
        <input {...aria(id, error)} className={`${base} ${border(error)}`} {...props} />
    </Shell>
    )
}

export function SelectField({ id, label, required, error, options, placeholder, ...props }) {
    return (
    <Shell id={id} label={label} required={required} error={error}>
        <select {...aria(id, error)} className={`${base} ${border(error)} cursor-pointer ${props.value === '' ? 'text-primary/50' : ''}`} {...props}>
        <option value="" disabled>
            {placeholder}
        </option>
        {options.map((o) => (
            <option key={o.value} value={o.value} className="text-header">
            {o.label}
            </option>
        ))}
        </select>
    </Shell>
    )
}

export function DateField({ id, label, required, error, ...props }) {
    return (
    <Shell id={id} label={label} required={required} error={error}>
        <input type="date" {...aria(id, error)} className={`${base} ${border(error)}`} {...props} />
    </Shell>
    )
}

export function TextAreaField({ id, label, error, ...props }) {
    return (
    <Shell id={id} label={label} error={error}>
        <textarea {...aria(id, error)} rows={4} className={`${base} ${border(error)} resize-y py-3`} {...props} />
    </Shell>
    )
}
