import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, MessageCircle } from 'lucide-react'
import ProductVisual from '../components/ProductVisual'
import { priceLabel, useCatalog } from '../api/catalog'
import { BUSINESS, waLink } from '../lib/config'

function Order({ name }) {
    const text = name ? `Halo ${BUSINESS.name}, saya tertarik memesan ${name}.` : `Halo ${BUSINESS.name}, saya ingin bertanya.`
    return (
        <a href={waLink(text)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-field bg-primary px-4 text-sm font-semibold text-cream">
            <MessageCircle className="size-4" aria-hidden /> {name ? 'Pesan via WhatsApp' : 'Hubungi via WhatsApp'}
        </a>
    )
}

// Daftar katalog dan detail produk untuk calon pelanggan.
export default function KatalogPublik() {
    const { id } = useParams()
    const { items, state, error, reload } = useCatalog()
    const [category, setCategory] = useState('Semua')
    const product = items.find((p) => String(p.id) === id)
    const categories = ['Semua', ...new Set(items.map((p) => p.category))]
    const selected = categories.includes(category) ? category : 'Semua'

    return (
        <main className="mx-auto max-w-[1100px] space-y-5 px-4 py-6">
            {id ? (
                <Link to="/katalog/publik" className="inline-flex min-h-11 items-center gap-2 text-sm"><ArrowLeft className="size-4" aria-hidden /> Kembali ke katalog</Link>
            ) : (
                <header className="flex flex-wrap items-center gap-4 rounded-card border border-border bg-card p-4">
                    <img src="/logo.svg" alt="" className="size-14 rounded-lg" />
                    <div className="min-w-48 flex-1">
                        <h1 className="text-2xl font-bold">{BUSINESS.name}</h1>
                        <p className="text-sm text-primary">{BUSINESS.tagline}, {BUSINESS.city}.</p>
                    </div>
                    <Order />
                </header>
            )}
            {state === 'loading' && <p>Memuat katalog...</p>}
            {state === 'error' && <p role="alert">{error} <button onClick={reload} className="underline">Coba lagi</button></p>}
            {state === 'ready' && id && !product && <p>Produk tidak ditemukan.</p>}
            {product && (
                <article className="grid gap-4 md:grid-cols-2">
                    <ProductVisual product={product} className="aspect-square rounded-card" />
                    <div className="flex flex-col gap-4 self-start rounded-card border border-border bg-card p-5">
                        <h1 className="text-2xl font-semibold">{product.name}</h1>
                        <p className="font-semibold">{priceLabel(product)}</p>
                        <p className="whitespace-pre-line text-primary">{product.description}</p>
                        <p className="text-sm text-primary">Harga akhir mengikuti ukuran dan jumlah pesanan.</p>
                        <Order name={product.name} />
                    </div>
                </article>
            )}
            {!id && (
                <>
                    <div className="flex gap-2 overflow-x-auto">
                        {categories.map((c) => <button key={c} aria-pressed={selected === c} onClick={() => setCategory(c)} className={`min-h-11 shrink-0 rounded-full border px-4 text-sm ${selected === c ? 'border-primary bg-primary text-cream' : 'border-border-strong bg-card'}`}>{c}</button>)}
                    </div>
                    <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
                        {items.filter((p) => selected === 'Semua' || p.category === selected).map((p) => (
                            <article key={p.id} className="flex flex-col gap-3 rounded-card border border-border bg-card p-3">
                                <Link to={`/katalog/publik/${p.id}`} className="flex-1">
                                    <ProductVisual product={p} className="aspect-square rounded-field" />
                                    <h2 className="mt-3 font-semibold">{p.name}</h2>
                                    <p className="line-clamp-2 text-sm text-primary">{p.description}</p>
                                    <p className="mt-2 text-sm font-semibold">{priceLabel(p)}</p>
                                </Link>
                                <Order name={p.name} />
                            </article>
                        ))}
                    </div>
                </>
            )}
            <footer className="rounded-card border border-border bg-card p-4 text-center text-sm"><b>{BUSINESS.name}</b><p>{BUSINESS.city}, Jawa Timur</p></footer>
        </main>
    )
}
