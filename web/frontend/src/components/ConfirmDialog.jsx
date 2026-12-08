import Button from './Button'
import Dialog from './Dialog'

export default function ConfirmDialog({ open, title, message, confirmLabel = 'Hapus', loading = false, onConfirm, onClose }) {
    return (
        <Dialog open={open} onClose={loading ? () => {} : onClose} label={title}>
            <div className="p-5 md:p-6">
                <h2 className="text-xl font-semibold">{title}</h2>
                <p className="mt-2 text-sm text-primary">{message}</p>
                <div className="mt-6 grid grid-cols-2 gap-3">
                    <Button variant="outline" onClick={onClose} disabled={loading}>
                        Batal
                    </Button>
                    <Button variant="dangerSolid" onClick={onConfirm} loading={loading}>
                        {confirmLabel}
                    </Button>
                </div>
            </div>
        </Dialog>
    )
}
