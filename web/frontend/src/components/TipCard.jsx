import { useState } from 'react'
import { Lightbulb, X } from 'lucide-react'
import Button from './Button'

const KEY = 'fabricate.tips'
const STEPS = [
    ['Catat pesanan', 'Masukkan pesanan baru dari pelanggan.'],
    ['Pantau tenggat', 'Cek pesanan yang hampir tenggat di notifikasi.'],
    ['Ubah status', 'Perbarui status dari Baru, Diproses, hingga Selesai.'],
    ['Lihat rekap', 'Periksa ringkasan dan unduh data dalam format CSV.'],
]
const seen = () => { try { return !!localStorage.getItem(KEY) } catch { return false } }

export default function TipCard() {
    const [hidden, setHidden] = useState(seen)
    if (hidden) return null
    const dismiss = () => {
        try { localStorage.setItem(KEY, '1') } catch { /* diblokir: cukup sembunyikan */ }
        setHidden(true)
    }
    return (
        <section className="mb-6 rounded-card border border-border bg-card p-5">
            <div className="flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-lg font-semibold"><Lightbulb className="size-5" aria-hidden /> Mulai dengan 4 langkah</h2>
                <button onClick={dismiss} aria-label="Tutup panduan" className="grid size-11 place-items-center"><X className="size-5" /></button>
            </div>
            <ol className="my-3 grid list-inside list-decimal gap-3 md:grid-cols-4">
                {STEPS.map(([title, body]) => (
                    <li key={title} className="font-semibold">{title}<p className="text-sm font-normal text-primary">{body}</p></li>
                ))}
            </ol>
            <Button variant="outline" onClick={dismiss}>Mengerti</Button>
        </section>
    )
}
