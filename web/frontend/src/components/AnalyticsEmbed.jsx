import { useEffect, useState } from 'react'
import { ExternalLink } from 'lucide-react'
import Skeleton from './skeleton'
import { STREAMLIT_URL } from '../lib/config'

const SRC = `${STREAMLIT_URL}${STREAMLIT_URL.includes('?') ? '&' : '?'}embed=true&embed_options=light_theme`

export default function AnalyticsEmbed() {
    const [loaded, setLoaded] = useState(false)
    const [slow, setSlow] = useState(false)

  // Aplikasi Streamlit gratis bisa "tertidur"
    useEffect(() => {
        if (loaded) return
        const t = setTimeout(() => setSlow(true), 10000)
        return () => clearTimeout(t)
    }, [loaded])

    return (
        <section aria-labelledby="analisis-judul" className="rounded-card border border-border bg-card p-4 md:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <div>
                    <h2 id="analisis-judul" className="text-xl font-semibold"> Analisis Data</h2>
                    <p className="text-sm text-primary">Lama pengerjaan, produk terlaris, dan kapan pesanan menumpuk, dari nota Ageng Konveksi.</p>
                </div>
                <a href={STREAMLIT_URL} target="_blank" rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary hover:underline"
                > Buka layar penuh <ExternalLink className="size-4" aria-hidden /> </a>
            </div>

            <div className="relative">
                {!loaded && (
                <div aria-busy="true" className="absolute inset-0">
                    <Skeleton className="h-full w-full rounded-card" />
                </div>
                )}
                <iframe
                title="Dasbor analisis data Ageng Konveksi"
                src={SRC}
                loading="lazy"
                onLoad={() => setLoaded(true)}
                className="relative block h-[80svh] min-h-130 w-full rounded-field border border-border bg-white md:h-205"
                />
            </div>

            <p className="mt-3 text-sm text-primary">
                {slow && !loaded ? 'Belum muncul? ' : ''}
                Jika muncul tombol &quot;Yes, get this app back up!&quot;, tekan tombolnya dan tunggu sekitar satu menit. Di ponsel, lebih nyaman lewat &quot;Buka layar penuh&quot;.
            </p>
        </section>
    )
}