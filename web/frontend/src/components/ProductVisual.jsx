import { Shirt } from 'lucide-react'

export default function ProductVisual({ product, className = '' }) {
    if (product.image_url) return <img src={product.image_url} alt={product.name} loading="lazy" className={`w-full object-cover ${className}`} />
    return (
        <div role="img" aria-label={`Foto ${product.name} belum tersedia`} className={`grid w-full place-items-center bg-hover text-primary/50 ${className}`}>
            <Shirt className="size-1/3" strokeWidth={1.5} aria-hidden />
        </div>
    )
}
