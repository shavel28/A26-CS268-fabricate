import { useState } from 'react'
import Button from './Button'
import ProductVisual from './ProductVisual'
import { SelectField, TextAreaField, TextField } from './Formfields'
import { useToast } from './useToast'
import { CATEGORIES, deleteProduct, saveProduct } from '../api/catalog'
import { getErrorMessage } from '../api/client'

// Perkecil foto sebelum disimpan.
async function shrink(file) {
    const img = await createImageBitmap(file)
    const scale = Math.min(1, 900 / Math.max(img.width, img.height))
    const canvas = document.createElement('canvas')
    canvas.width = img.width * scale
    canvas.height = img.height * scale
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', 0.8)
}

export default function ProductForm({ product, onClose, onSaved }) {
    const toast = useToast()
    const [form, setForm] = useState(product)
    const [busy, setBusy] = useState(false)
    const [confirm, setConfirm] = useState(false)
    const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
    const bind = (k) => ({ id: k, value: form[k] ?? '', onChange: (e) => set(k, e.target.value) })

    async function run(action, message) {
        setBusy(true)
        try {
            await action()
            toast.success(message)
            await onSaved()
            onClose()
        } catch (e) {
            toast.error(getErrorMessage(e))
            setBusy(false)
        }
    }

    async function pickPhoto(e) {
        const file = e.target.files[0]
        if (!file) return
        try { set('image_url', await shrink(file)) } catch { toast.error('Foto tidak bisa dibaca. Pakai JPG atau PNG.') }
    }

    return (
        <form noValidate onSubmit={(e) => { e.preventDefault(); run(() => saveProduct(form), 'Produk disimpan') }} className="flex-1 space-y-4 overflow-y-auto p-5">
            <h2 className="text-xl font-semibold">{product.id ? 'Edit Produk' : 'Tambah Produk'}</h2>
            <ProductVisual product={form} className="aspect-4/3 rounded-field" />
            <label className="block text-sm font-medium">Foto produk<input type="file" accept="image/*" onChange={pickPhoto} className="mt-2 block w-full" /></label>
            <TextField label="Nama produk" {...bind('name')} />
            <SelectField label="Kategori" placeholder="Pilih kategori" options={CATEGORIES.map((c) => ({ value: c, label: c }))} {...bind('category')} />
            <div className="grid grid-cols-2 gap-3">
                <TextField label="Harga mulai (Rp)" type="number" min="1" {...bind('price_min')} />
                <TextField label="Sampai (Rp)" type="number" min="1" {...bind('price_max')} />
            </div>
            <TextAreaField label="Deskripsi" {...bind('description')} />
            <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
                <Button type="submit" loading={busy} className="flex-1">Simpan</Button>
            </div>
            {product.id && (
                <Button type="button" variant="danger" disabled={busy} onClick={() => (confirm ? run(() => deleteProduct(product.id), 'Produk dihapus') : setConfirm(true))}>
                    {confirm ? 'Tekan lagi untuk menghapus' : 'Hapus produk'}
                </Button>
            )}
        </form>
    )
}
