import { useEffect } from 'react'
import { MapPin, MessageCircle } from 'lucide-react'
import ProductVisual from '../components/ProductVisual'
import { CATALOG } from '../lib/catalog'
import { BUSINESS, waLink } from '../lib/config'

// Tampilan untuk calon pelanggan (tautan yang dibagikan lewat WhatsApp). Tanpa menu pemilik usaha.
export default function KatalogPublik() {
  useEffect(() => {
    const previous = document.title
    document.title = `Katalog ${BUSINESS.name}`
    return () => {
      document.title = previous
    }
  }, [])

  const greeting = `Halo ${BUSINESS.name}, saya ingin bertanya tentang pesanan.`

  return (
    <div className="min-h-svh">
      <header className="bg-header text-cream">
        <div className="mx-auto max-w-[1100px] px-4 pb-10 pt-12 md:px-6 md:pb-14 md:pt-16">
          <h1 className="text-3xl font-bold md:text-5xl">{BUSINESS.name}</h1>
          <p className="mt-3 max-w-xl text-base text-cream/85 md:text-lg">{BUSINESS.tagline}.</p>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-cream/70">
            <MapPin className="size-4" aria-hidden /> {BUSINESS.city}
          </p>
          <a
            href={waLink(greeting)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-field bg-cream px-5 text-base font-semibold text-header hover:bg-white"
          >
            <MessageCircle className="size-5" aria-hidden /> Tanya via WhatsApp
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-[1100px] px-4 py-8 pb-[calc(2rem+env(safe-area-inset-bottom))] md:px-6 md:py-12">
        <h2 className="mb-5 text-xl font-semibold md:text-2xl">Produk kami</h2>
        <div className="grid gap-4 sm:grid-cols-2 md:gap-6">
          {CATALOG.map((p) => (
            <article key={p.id} className="flex flex-col overflow-hidden rounded-card border border-border bg-card">
              <ProductVisual product={p} className="aspect-[16/10]" />
              <div className="flex flex-1 flex-col gap-4 p-5">
                <div>
                  <h3 className="text-lg font-semibold">{p.name}</h3>
                  <p className="mt-1 text-sm text-primary">{p.description}</p>
                </div>
                <a
                  href={waLink(`Halo ${BUSINESS.name}, saya tertarik memesan ${p.name}. Boleh minta info model, harga, dan lama pengerjaannya?`)}
                  target="_blank"
                  rel="noopener noreferrer"
                    className="mt-auto inline-flex min-h-12 items-center justify-center gap-2 rounded-field bg-primary px-4 text-base font-semibold text-cream hover:bg-header"
                    >
                    <MessageCircle className="size-5" aria-hidden /> Pesan via WhatsApp
                    </a>
                </div>
                </article>
            ))}
            </div>

            <p className="mt-8 text-sm text-primary">Harga mengikuti model dan jumlah pesanan. Tanyakan lewat WhatsApp untuk mendapat penawaran.</p>
        </main>
        </div>
    )
}
