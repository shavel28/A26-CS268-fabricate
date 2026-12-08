import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState'

export default function NotFound() {
    return (
        <main className="mx-auto max-w-[1440px] px-4 py-10 md:px-6">
        <EmptyState
            title="Halaman tidak ditemukan."
            action={
            <Link to="/" className="inline-flex min-h-11 items-center rounded-field bg-primary px-4 text-sm font-semibold text-cream hover:bg-header">
                Kembali ke Dashboard
            </Link>
            }
        />
        </main>
    )
}
