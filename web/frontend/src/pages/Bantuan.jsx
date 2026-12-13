import { Link } from 'react-router-dom'

const STEPS = [
    { title: 'Catat pesanan', body: 'Tekan "Catat Pesanan", isi nama pemesan, produk, jumlah, harga, dan tanggal. Tanda * wajib diisi.' },
    { title: 'Lihat saran tenggat', body: 'Setelah produk dan jumlah diisi, muncul perkiraan lama pengerjaan. Tekan "Pakai Saran" untuk mengisi tenggat, atau isi sendiri. Ini perkiraan, bukan kepastian.' },
    { title: 'Pantau tenggat', body: 'Di Dashboard dan Pesanan, penanda kuning "H-3" berarti tenggat tinggal tiga hari atau kurang. Penanda merah "Terlambat" berarti tenggat sudah lewat.' },
    { title: 'Ubah status', body: 'Pada tiap pesanan, pilih status Baru, Diproses, atau Selesai. Pesanan Selesai tidak lagi diberi penanda tenggat.' },
    { title: 'Lihat rekap', body: 'Menu Rekap menampilkan jumlah, nilai, dan produk terlaris per periode. Tekan "Unduh CSV" untuk membukanya di spreadsheet.' },
    { title: 'Bagikan katalog', body: 'Menu Katalog: buat caption promosi per produk, lalu bagikan tautan katalog ke WhatsApp. Pelanggan menekan "Pesan via WhatsApp" untuk memesan.' },
]

export default function Bantuan() {
    return (
        <main className="mx-auto max-w-3xl px-4 pb-32 pt-6 md:px-6 md:pb-10">
        <h1 className="mb-1 text-2xl font-semibold">Panduan Penggunaan</h1>
        <p className="mb-6 text-sm text-primary">Enam langkah untuk memakai Fabricate sehari-hari.</p>

        <ol className="flex flex-col gap-3">
            {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-4 rounded-card border border-border bg-card p-4 md:p-5">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-cream">{i + 1}</span>
                <div>
                <h2 className="font-semibold">{s.title}</h2>
                <p className="mt-1 text-sm text-primary">{s.body}</p>
                </div>
            </li>
            ))}
        </ol>

        <Link to="/" className="mt-6 inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline">
            Kembali ke Dashboard
        </Link>

        </main>
    )
}
