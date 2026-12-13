import { useState } from 'react'
import { Copy, MessageCircle, WandSparkles, X } from 'lucide-react'
import Button from './Button'
import ProductVisual from './ProductVisual'
import { TextField } from './Formfields'
import { useToast } from './useToast'
import { generateCaption, STYLES } from '../api/captions'
import { priceLabel } from '../api/catalog'
import { copyText } from '../lib/copy'

const chip = (on) => `min-h-11 rounded-field border px-3 text-sm ${on ? 'border-primary bg-primary text-cream' : 'border-border-strong'}`

export default function CaptionPanel({ product, others, onClose }) {
    const toast = useToast()
    const [style, setStyle] = useState('Santai')
    const [goal, setGoal] = useState('')
    const [extra, setExtra] = useState([])
    const [text, setText] = useState('')
    const flip = (id) => setExtra(extra.includes(id) ? extra.filter((x) => x !== id) : [...extra, id])
    const make = () => setText(generateCaption([product, ...others.filter((p) => extra.includes(p.id))], style, goal, text))
    const copy = async () => ((await copyText(text)) ? toast.success('Caption disalin') : toast.error('Tekan lama teks lalu pilih Salin.'))

    return (
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Buat Caption</h2>
                <button onClick={onClose} aria-label="Tutup" className="grid size-11 place-items-center"><X /></button>
            </div>
            <div className="flex gap-3">
                <ProductVisual product={product} className="size-16 shrink-0 rounded-field" />
                <p className="font-semibold">{product.name}<span className="block text-sm font-normal">{priceLabel(product)}</span></p>
            </div>
            <div>
                <p className="mb-2 text-sm font-medium">Gaya tulisan</p>
                <div className="flex flex-wrap gap-2">{STYLES.map((s) => <button key={s} aria-pressed={style === s} onClick={() => setStyle(s)} className={chip(style === s)}>{s}</button>)}</div>
            </div>
            <TextField id="goal" label="Tujuan" placeholder="Contoh: Promo seragam sekolah" value={goal} onChange={(e) => setGoal(e.target.value)} />
            {others.length > 0 && (
                <div>
                    <p className="mb-2 text-sm font-medium">Tambah produk lain (opsional)</p>
                    <div className="flex flex-wrap gap-2">{others.map((p) => <button key={p.id} aria-pressed={extra.includes(p.id)} onClick={() => flip(p.id)} className={chip(extra.includes(p.id))}>{p.name}</button>)}</div>
                </div>
            )}
            <Button className="w-full" onClick={make}><WandSparkles className="size-4" aria-hidden /> {text ? 'Ganti Draf' : 'Buat Draf'}</Button>
            {text && (
                <>
                    <label className="block text-sm font-medium">Draf caption
                        <textarea rows={9} value={text} onChange={(e) => setText(e.target.value)} className="mt-2 w-full rounded-field border border-border-strong bg-white/40 p-3 text-base font-normal" />
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" onClick={copy}><Copy className="size-4" aria-hidden /> Salin Caption</Button>
                        <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-field border border-primary text-sm font-semibold text-primary"><MessageCircle className="size-4" aria-hidden /> Bagikan</a>
                    </div>
                </>
            )}
        </div>
    )
}
