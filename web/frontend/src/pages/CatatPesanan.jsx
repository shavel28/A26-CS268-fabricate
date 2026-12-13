import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Button from '../components/Button'
import SaranTenggat from '../components/SaranTenggat'
import { DateField, SelectField, TextAreaField, TextField } from '../components/Formfields'
import { useToast } from '../components/useToast'
import Skeleton from '../components/skeleton'
import { useOrders } from '../components/useOrders'
import { today } from '../api/orders'
import { getDeadlineSuggestion } from '../api/suggestions'
import { formatRibuan, formatRupiah } from '../lib/format'
import { CUSTOMER_TYPES, PRODUCTS, SOURCES } from '../lib/options'

const FIELD_ORDER = ['customer_name', 'customer_type', 'source', 'product', 'quantity', 'unit_price', 'order_date', 'deadline']

function validate(f) {
    const e = {}
    if (!f.customer_name.trim()) e.customer_name = 'Isi nama pemesan'
    if (!f.customer_type) e.customer_type = 'Pilih jenis pelanggan'
    if (!f.source) e.source = 'Pilih sumber pesanan'
    if (!f.product) e.product = 'Pilih produk'
    if (!(Number(f.quantity) > 0)) e.quantity = 'Jumlah harus lebih dari 0'
    if (!(Number(f.unit_price) > 0)) e.unit_price = 'Harga harus lebih dari 0'
    if (!f.order_date) e.order_date = 'Isi tanggal pesan'
    if (!f.deadline) e.deadline = 'Isi tenggat'
    else if (f.order_date && f.deadline < f.order_date) e.deadline = 'Tenggat tidak boleh sebelum tanggal pesan'
    return e
}

const digitsOnly = (v) => v.replace(/\D/g, '')

export default function CatatPesanan() {
    const { id } = useParams()
    const { orders, state, error } = useOrders()
    if (!id) return <OrderForm />
    const order = orders.find((o) => o.id === id)
    if (order) return <OrderForm key={id} order={order} />
    if (state === 'loading') return <Skeleton className="m-6 h-96" />
    return <p className="p-6">{error || 'Pesanan tidak ditemukan.'}</p>
}

function OrderForm({ order: existing }) {
    const { add, edit } = useOrders()
    const toast = useToast()
    const navigate = useNavigate()
    const [form, setForm] = useState(() => existing ? { ...existing, model_name: existing.product_name, quantity: String(existing.quantity), unit_price: String(existing.unit_price) } : {
    customer_name: '',
    customer_type: '',
    source: '',
    product: '',
    model_name: '',
    quantity: '',
    unit_price: '',
    order_date: today(), // default: hari ini
    deadline: '',
    notes: '',
    })
    const [errors, setErrors] = useState({})
    const [saving, setSaving] = useState(false)

    function setField(name, value) {
        const next = { ...form, [name]: value }
        setForm(next)
        // Bila kolom ini sebelumnya salah, cek ulang agar pesan hilang begitu sudah benar.
        setErrors((prev) => {
        if (!Object.keys(prev).length) return prev
        const all = validate(next)
        const out = {}
        for (const k of Object.keys(prev)) if (all[k]) out[k] = all[k]
        return out
        })
    }
    const bind = (name) => ({ value: form[name], onChange: (e) => setField(name, e.target.value) })
    const bindDigits = (name) => ({ value: form[name], onChange: (e) => setField(name, digitsOnly(e.target.value)) })

    const quantity = Number(form.quantity)
    const total = quantity * Number(form.unit_price)

  //Saran tenggat (otomatis muncul, tapi TIDAK mengisi tenggat)
    const canSuggest = !!form.product && quantity > 0 && !!form.order_date
    const [retry, setRetry] = useState(0)
    const key = `${form.product}|${quantity}|${form.order_date}|${retry}`
    const [result, setResult] = useState({ key: '', status: 'idle' })

    useEffect(() => {
        if (!canSuggest) return
        let cancelled = false
        const t = setTimeout(async () => {
        try {
            const data = await getDeadlineSuggestion({ product: form.product, quantity, order_date: form.order_date })
            if (!cancelled) setResult({ key, status: data ? 'success' : 'nodata', data })
        } catch {
            if (!cancelled) setResult({ key, status: 'error' })
        }
        }, 400)
        return () => {
        cancelled = true
        clearTimeout(t)
        }
    }, [key, canSuggest, form.product, quantity, form.order_date])

    const suggestion = !canSuggest ? { status: 'idle' } : result.key === key ? result : { status: 'loading' }

    function useSuggestion() {
    setField('deadline', suggestion.data.suggested_deadline)
    }

    async function handleSubmit(e) {
        e.preventDefault()
        const errs = validate(form)
        setErrors(errs)
        const first = FIELD_ORDER.find((k) => errs[k])
        if (first) {
        document.getElementById(first)?.focus()
        return
    }
    setSaving(true)
    try {
        const payload = {
        ...form,
        customer_name: form.customer_name.trim(),
        quantity,
        unit_price: Number(form.unit_price),
        }
        const order = existing ? await edit(existing.id, payload) : await add(payload)
        toast.success(`Pesanan ${order.id} tersimpan`)
        navigate('/pesanan')
    } catch {
        toast.error('Pesanan belum tersimpan. Coba lagi.')
        setSaving(false)
        }
    }

    return (
    <main className="mx-auto max-w-[1232px] px-4 pb-32 pt-4 md:px-6 lg:pb-10">
        <Link to="/pesanan" className="inline-flex min-h-11 items-center gap-2 text-sm text-primary hover:underline">
            <ArrowLeft className="size-4" aria-hidden /> Kembali ke daftar pesanan
        </Link>
        <h1 className="mb-4 text-2xl font-semibold">{existing ? 'Ubah Pesanan' : 'Catat Pesanan'}</h1>

        <div className="grid items-start gap-6 lg:grid-cols-[2fr_1fr]">
            <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5 rounded-card border border-border bg-card p-5 md:p-6">
            <TextField id="customer_name" label="Nama pemesan" required error={errors.customer_name} placeholder="Nama pemesan" {...bind('customer_name')} />

            <div className="grid gap-5 sm:grid-cols-2">
                <SelectField id="customer_type" label="Jenis pelanggan" required error={errors.customer_type} options={CUSTOMER_TYPES} placeholder="Pilih jenis pelanggan" {...bind('customer_type')} />
                <SelectField id="source" label="Sumber pesanan" required error={errors.source} options={SOURCES} placeholder="Pilih sumber pesanan" {...bind('source')} />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <SelectField id="product" label="Produk" required error={errors.product} options={PRODUCTS} placeholder="Pilih produk" {...bind('product')} />
                <TextField id="model_name" label="Nama atau model" placeholder="Contoh: Kaos Lengan Pendek" {...bind('model_name')} />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <TextField id="quantity" label="Jumlah (pcs)" required error={errors.quantity} inputMode="numeric" placeholder="0" {...bindDigits('quantity')} />
                <TextField
                id="unit_price"
                label="Harga per pcs (Rp)"
                required
                error={errors.unit_price}
                inputMode="numeric"
                placeholder="0"
                value={formatRibuan(form.unit_price)}
                onChange={(e) => setField('unit_price', digitsOnly(e.target.value))}
                />
        </div>

        <p className="text-xl font-bold" aria-live="polite">
            Total: {formatRupiah(total)}
        </p>

        <SaranTenggat state={suggestion} onUse={useSuggestion} onRetry={() => setRetry((r) => r + 1)} className="lg:hidden" />

        <div className="grid gap-5 sm:grid-cols-2">
            <DateField id="order_date" label="Tanggal pesan" required error={errors.order_date} {...bind('order_date')} />
            <DateField id="deadline" label="Tenggat" required error={errors.deadline} {...bind('deadline')} />
        </div>

        <TextAreaField id="notes" label="Catatan" placeholder="Contoh: warna kancing hitam, bordir nama sekolah" {...bind('notes')} />

        <div className="flex items-center justify-end gap-3 max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-30 max-lg:border-t max-lg:border-border-strong max-lg:bg-card max-lg:p-4 lg:pt-4">
            <Link to="/pesanan" className="inline-flex min-h-11 items-center px-4 text-base font-medium text-primary hover:underline">
            Batal
            </Link>
            <Button type="submit" loading={saving} className="min-w-44 max-lg:flex-1">
            {saving ? 'Menyimpan...' : 'Simpan Pesanan'}
            </Button>
        </div>
        </form>

        <SaranTenggat state={suggestion} onUse={useSuggestion} onRetry={() => setRetry((r) => r + 1)} className="hidden lg:sticky lg:top-24 lg:block" />
    </div>
    </main>
    )
}
