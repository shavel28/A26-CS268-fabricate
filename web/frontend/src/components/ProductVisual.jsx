import { Shirt } from 'lucide-react'

// Foto produk. Bila foto belum diisi di lib/catalog.js, tampil blok warna dengan ikon.
export default function ProductVisual({ product, className = '' }) {
    if (product.image) {
        return <img src={product.image} alt={product.name} loading="lazy" className={`w-full object-cover ${className}`} />
    }
    
    return (
        <div role="img" aria-label={`Foto ${product.name} belum tersedia`} className={`grid w-full place-items-center ${product.tone} ${className}`}>
            <Shirt className="size-14 opacity-70" strokeWidth={1.5} aria-hidden />
        </div>
    )
}
