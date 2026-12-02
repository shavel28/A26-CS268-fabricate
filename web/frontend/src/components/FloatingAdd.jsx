import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'

export default function FloatingAdd() {
return (
    <Link
        to="/pesanan/baru"
        className="fixed bottom-4 right-4 z-30 inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-cream shadow-md md:hidden"
    >
        <Plus className="size-5" aria-hidden /> Catat Pesanan
    </Link>
    )
}