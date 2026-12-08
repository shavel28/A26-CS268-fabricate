// Data contoh untuk tahap tanpa backend.
// - 24 nota asli Ageng Konveksi (Agu - Okt 2026), semuanya Selesai. Nama pelanggan tidak dicatat di nota.
// - 6 pesanan aktif buatan tim, tanggalnya dihitung dari "hari ini" supaya penanda H-3 dan Terlambat selalu bisa dicoba.
import { addDays } from '../lib/format'

const NOTA = [
    [1, 'Set OR', 'Kaos', 42, 75000, '2026-08-18', '2026-09-02'],
    [2, 'Set OR', 'Kaos', 20, 75000, '2026-08-20', '2026-09-03'],
    [3, 'Atasan', 'Jersey', 11, 85000, '2026-08-25', '2026-09-05'],
    [4, 'Atasan', 'Jersey', 8, 85000, '2026-08-30', '2026-09-07'],
    [5, 'Set OR', 'Kaos', 20, 55000, '2026-08-30', '2026-09-10'],
    [6, 'Atasan', 'Jersey', 7, 85000, '2026-09-01', '2026-09-10'],
    [7, 'Atasan Polo', 'Kaos Lacoste', 10, 85000, '2026-09-02', '2026-09-12'],
    [8, 'Celana OR', 'Kaos', 14, 40000, '2026-09-05', '2026-09-14'],
    [9, 'Atasan Voli', 'Jersey', 11, 85000, '2026-09-06', '2026-09-16'],
    [10, 'Atasan Polo', 'Kaos Lacoste', 12, 85000, '2026-09-13', '2026-09-23'],
    [11, 'Atasan Polo', 'Jersey', 19, 90000, '2026-09-16', '2026-09-26'],
    [12, 'Celana', 'Kaos', 21, 40000, '2026-09-20', '2026-09-30'],
    [13, 'Atasan Polo', 'Jersey', 21, 90000, '2026-09-25', '2026-10-05'],
    [14, 'Atasan', 'Jersey', 26, 85000, '2026-09-28', '2026-10-13'],
    [15, 'Atasan', 'Jersey', 23, 85000, '2026-09-29', '2026-10-15'],
    [16, 'Celana', 'Kaos', 18, 40000, '2026-09-30', '2026-10-16'],
    [17, 'Atasan', 'Jersey', 1, 85000, '2026-09-30', '2026-10-06'],
    [18, 'Celana', 'Kaos', 16, 40000, '2026-10-05', '2026-10-18'],
    [19, 'Celana', 'Kaos', 29, 40000, '2026-10-07', '2026-10-19'],
    [20, 'Daster', 'Katun', 2, 55000, '2026-10-08', '2026-10-20'],
    [21, 'Atasan Basket', 'Jersey', 12, 85000, '2026-10-10', '2026-10-22'],
    [22, 'Celana', 'Kaos', 25, 40000, '2026-10-12', '2026-10-24'],
    [23, 'Atasan', 'Jersey', 109, 85000, '2026-10-15', '2026-10-28'],
    [24, 'Gamis', 'Katun', 2, 120000, '2026-10-16', '2026-10-29'],
]

// kategori di nota -> produk di aplikasi
function toProduct(nama, kategori) {
    if (kategori === 'Jersey') return 'atasan_jersey'
    if (kategori === 'Katun') return nama === 'Gamis' ? 'gamis' : 'daster'
  return 'kaos' // Kaos dan Kaos Lacoste
}

export function buildSeedOrders(today) {
    const fromNota = NOTA.map(([no, nama, kategori, jumlah, harga, pesan, selesai]) => ({
        id: `ORD${String(no).padStart(3, '0')}`,
        customer_name: `Nota #${no}`,
        customer_type: '',
        source: '',
        product: toProduct(nama, kategori),
        product_name: nama,
        quantity: jumlah,
        unit_price: harga,
        order_date: pesan,
        deadline: selesai,
        status: 'selesai',
        notes: '',
    }))

  // [pemesan, jenis, sumber, produk, nama/model, jumlah, harga, selisih hari pesan, selisih hari tenggat, status, catatan]
const demo = [
    ['Sekolah Contoh A', 'sekolah', 'whatsapp', 'atasan_jersey', 'Atasan Voli Putri', 18, 90000, -12, -2, 'diproses', 'Nama punggung sesuai daftar'],
    ['Instansi Contoh B', 'instansi', 'langsung', 'kaos', 'Set OR Kelas 9', 24, 65000, -8, 2, 'diproses', ''],
    ['Pelanggan Contoh C', 'perorangan', 'whatsapp', 'atasan_jersey', 'Atasan Polo', 21, 90000, -5, 5, 'diproses', 'Warna biru dongker'],
    ['Pelanggan Contoh D', 'perorangan', 'whatsapp', 'daster', 'Daster Motif Bunga', 12, 55000, -2, 9, 'baru', ''],
    ['Instansi Contoh E', 'instansi', 'langsung', 'gamis', 'Gamis Pengajian', 10, 120000, -1, 11, 'baru', 'Satu warna'],
    ['Instansi Contoh F', 'instansi', 'langsung', 'kaos', 'Kaos Lengan Panjang', 75, 55000, 0, 14, 'baru', 'Bordir logo di dada kiri'],
    ].map(([name, type, source, product, model, qty, price, dOrder, dDeadline, status, notes], i) => ({
    id: `ORD${String(NOTA.length + i + 1).padStart(3, '0')}`,
    customer_name: name,
    customer_type: type,
    source,
    product,
    product_name: model,
    quantity: qty,
    unit_price: price,
    order_date: addDays(today, dOrder),
    deadline: addDays(today, dDeadline),
    status,
    notes,
    }))

    return [...fromNota, ...demo]
}
