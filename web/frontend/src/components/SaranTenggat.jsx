import { Info, WandSparkles } from 'lucide-react'
import Button from './Button'
import Skeleton from './skeleton'
import { formatTanggal } from '../lib/format'

export default function SaranTenggat({ state, onUse, onRetry, className = '' }) {
    const { status, data } = state
    return (
    <section aria-live="polite" className={`rounded-card border border-border bg-card p-5 md:p-6 ${className}`}>
        <h2 className="text-lg font-semibold">Saran Tenggat</h2>

        {status === 'idle' && <p className="mt-3 text-sm text-primary">Pilih produk dan isi jumlah untuk melihat saran tenggat.</p>}

        {status === 'loading' && (
        <div className="mt-3" aria-busy="true">
          <p className="mb-3 text-sm text-primary">Menghitung saran...</p>
          <Skeleton className="mb-2 h-8 w-2/3" />
          <Skeleton className="mb-4 h-4 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      )}

      {status === 'success' && (
        <div className="mt-3">
          <p className="text-3xl font-bold leading-tight">sekitar {data.estimated_days} hari</p>
          <p className="mt-1 text-sm">
            Tenggat yang disarankan: <span className="font-semibold">{formatTanggal(data.suggested_deadline)}</span>
          </p>
          <Button type="button" variant="outline" className="mt-4 w-full" onClick={onUse}>
            <WandSparkles className="size-4" aria-hidden /> Pakai Saran
          </Button>
          <p className="mt-4 flex gap-2 text-sm text-primary">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            Biasanya {data.range[0]}–{data.range[1]} hari untuk pesanan seukuran ini. Bukan kepastian.{data.samples < 3 && ' Data produk ini masih sedikit.'}
          </p>
        </div>
      )}

      {status === 'nodata' && (
        <p className="mt-3 flex gap-2 text-sm text-primary">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          Data untuk produk ini belum cukup. Isi tenggat secara manual.
        </p>
      )}

      {status === 'error' && (
        <p className="mt-3 text-sm text-primary">
          Saran belum tersedia. Isi tenggat secara manual.{' '}
          <button type="button" onClick={onRetry} className="font-semibold underline hover:text-header">
            Coba lagi
          </button>
        </p>
      )}
    </section>
  )
}
