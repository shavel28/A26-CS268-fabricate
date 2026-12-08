import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Copy, ExternalLink, MessageCircle, RefreshCw, Share2, Sparkles } from 'lucide-react'
import Button from '../components/Button'
import ProductVisual from '../components/ProductVisual'
import { useToast } from '../components/useToast'
import { generateCaption } from '../api/captions'
import { CATALOG } from '../lib/catalog'
import { waLink } from '../lib/config'

const PUBLIC_PATH = '/katalog/publik'
const publicUrl = () => `${window.location.origin}${PUBLIC_PATH}`

async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text)
        return true
    } catch {
        // fallback for browsers that don't support navigator.clipboard
        const ta = document.createElement('textarea')
        ta.value = text
        ta.setAttribute('readonly', '')
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        document.body.appendChild(ta)
        ta.select()
        let ok = false
        try {
        ok = document.execCommand('copy')
        } catch {
        ok = false
        }
        ta.remove()
        return ok
    }
}

function ProductCaptionCard({ product }) {
    const toast = useToast()
    const [caption, setCaption] = useState('')
    const [source, setSource] = useState('')
    const [loading, setLoading] = useState(false)
    const textId = `caption-${product.id}`

    async function handleGenerate() {
        setLoading(true)
        try {
        const res = await generateCaption(product)
        setCaption(res.text)
        setSource(res.source)
        } catch {
        toast.error('Caption belum bisa dibuat. Coba lagi.')
        } finally {
        setLoading(false)
        }
    }

    async function handleCopy() {
        if (await copyText(caption)) toast.success('Caption disalin')
        else toast.error('Caption belum tersalin. Tekan lama teks lalu pilih Salin.')
    }

    return (
        <article className="flex flex-col overflow-hidden rounded-card border border-border bg-card">
        <ProductVisual product={product} className="aspect-4/3" />
        <div className="flex flex-1 flex-col gap-3 p-4 md:p-5">
            <div>
            <h2 className="text-lg font-semibold">{product.name}</h2>
            <p className="text-sm text-primary">{product.description}</p>
            </div>

            {caption ? (
            <div className="flex flex-col gap-3">
                <label htmlFor={textId} className="text-sm font-medium">
                Caption (bisa diubah)
                </label>
                <textarea
                id={textId}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={7}
                className="w-full resize-y rounded-field border border-border-strong bg-white/40 px-4 py-3 text-base text-header outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
                />
                {source === 'template' && <p className="text-xs text-primary">Draf dari template bawaan.</p>}
                <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={handleCopy}>
                    <Copy className="size-4" aria-hidden /> Salin
                </Button>
                <a
                    href={waLink(caption)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-field bg-primary px-4 text-sm font-semibold text-cream hover:bg-header"
                >
                    <MessageCircle className="size-4" aria-hidden /> Kirim
                </a>
                </div>
                <Button variant="text" onClick={handleGenerate} loading={loading}>
                <RefreshCw className="size-4" aria-hidden /> {loading ? 'Membuat caption...' : 'Buat ulang'}
                </Button>
            </div>
            ) : (
            <Button variant="outline" onClick={handleGenerate} loading={loading} className="mt-auto">
                <Sparkles className="size-4" aria-hidden /> {loading ? 'Membuat caption...' : 'Buat Caption'}
            </Button>
            )}
        </div>
        </article>
    )
}

export default function Katalog() {
    const toast = useToast()

    async function handleCopyLink() {
        if (await copyText(publicUrl())) toast.success('Tautan katalog disalin')
        else toast.error('Tautan belum tersalin. Coba lagi.')
    }

    const shareText = `Katalog Ageng Konveksi: ${publicUrl()}`

    return (
        <main className="mx-auto max-w-360 px-4 pb-32 pt-6 md:px-6 md:pb-10">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
            <h1 className="text-2xl font-semibold">Katalog Produk</h1>
            <p className="mt-1 text-sm text-primary">Buat caption promosi per produk, lalu bagikan katalog ke calon pelanggan.</p>
            </div>
            <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={handleCopyLink}>
                <Copy className="size-4" aria-hidden /> Salin tautan
            </Button>
            <a
                href={waLink(shareText)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-field bg-primary px-4 text-sm font-semibold text-cream hover:bg-header"
            >
                <Share2 className="size-4" aria-hidden /> Bagikan ke WhatsApp
            </a>
            <Link
                to={PUBLIC_PATH}
                target="_blank"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-field px-4 text-sm font-semibold text-primary hover:bg-hover"
            >
                <ExternalLink className="size-4" aria-hidden /> Lihat tampilan pelanggan
            </Link>
            </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 md:gap-6 xl:grid-cols-4">
            {CATALOG.map((p) => (
            <ProductCaptionCard key={p.id} product={p} />
            ))}
        </div>
        </main>
    )
}
