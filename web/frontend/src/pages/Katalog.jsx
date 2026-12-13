import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, Pencil, Plus, Share2, WandSparkles } from 'lucide-react'
import Button from '../components/Button'
import CaptionPanel from '../components/CaptionPanel'
import Dialog from '../components/Dialog'
import ProductForm from '../components/ProductForm'
import ProductVisual from '../components/ProductVisual'
import { priceLabel, useCatalog } from '../api/catalog'

export default function Katalog() {
    const { items, state, error, reload } = useCatalog()
    const [panel, setPanel] = useState(null) // { type, product }
    const close = () => setPanel(null)
    const share = `Katalog Ageng Konveksi: ${window.location.origin}/katalog/publik`

    return (
        <main className="mx-auto max-w-360 px-4 pb-32 pt-6 md:px-6 md:pb-10">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-semibold">Katalog Produk</h1>
                <div className="flex flex-wrap gap-2">
                    <Link to="/katalog/publik" target="_blank" className="inline-flex min-h-11 items-center gap-2 px-3 text-sm font-semibold text-primary">Lihat sebagai pelanggan <ExternalLink className="size-4" aria-hidden /></Link>
                    <a href={`https://wa.me/?text=${encodeURIComponent(share)}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-field border border-primary px-4 text-sm font-semibold text-primary"><Share2 className="size-4" aria-hidden /> Bagikan Katalog</a>
                    <Button onClick={() => setPanel({ type: 'form', product: {} })}><Plus className="size-4" aria-hidden /> Tambah Produk</Button>
                </div>
            </div>
            {state === 'loading' && <p>Memuat katalog...</p>}
            {state === 'error' && <p role="alert">{error} <button onClick={reload} className="underline">Coba lagi</button></p>}
            {state === 'ready' && items.length === 0 && <p>Belum ada produk. Tekan Tambah Produk.</p>}
            <div className="grid gap-4 sm:grid-cols-2 md:gap-6 xl:grid-cols-4">
                {items.map((p) => (
                    <article key={p.id} className="flex flex-col gap-3 rounded-card border border-border bg-card p-3">
                        <ProductVisual product={p} className="aspect-square rounded-field" />
                        <div className="flex-1">
                            <h2 className="font-semibold">{p.name}</h2>
                            <p className="text-sm text-primary">{p.description}</p>
                            <p className="mt-2 text-sm font-semibold">{priceLabel(p)}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <Button variant="outline" onClick={() => setPanel({ type: 'form', product: p })}><Pencil className="size-4" aria-hidden /> Edit</Button>
                            <Button variant="outline" onClick={() => setPanel({ type: 'caption', product: p })}><WandSparkles className="size-4" aria-hidden /> Caption</Button>
                        </div>
                    </article>
                ))}
            </div>
            <Dialog open={!!panel} onClose={close} label={panel?.type === 'caption' ? 'Buat caption' : 'Form produk'} side="right">
                {panel?.type === 'form' && <ProductForm product={panel.product} onClose={close} onSaved={reload} />}
                {panel?.type === 'caption' && <CaptionPanel product={panel.product} others={items.filter((p) => p.id !== panel.product.id)} onClose={close} />}
            </Dialog>
        </main>
    )
}
