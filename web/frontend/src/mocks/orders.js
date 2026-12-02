export const TODAY = '2026-02-05' // tanggal "hari ini" pada mockup

export const mockOrders = [
    { id: 'ORD002', product_name: 'Seragam PNS Batik', quantity: 35, deadline: '2026-02-03', status: 'diproses' },
    { id: 'ORD001', product_name: 'Jersey Warna Putih Biru', quantity: 15, deadline: '2026-02-07', status: 'diproses' },
    { id: 'ORD003', product_name: 'Daster Motif Bunga', quantity: 22, deadline: '2026-02-08', status: 'baru' },
    { id: 'ORD005', product_name: 'Kaos Lengan Panjang', quantity: 75, deadline: '2026-02-20', status: 'baru' },
    { id: 'ORD004', product_name: 'Gamis Pengajian A', quantity: 11, deadline: '2026-02-01', status: 'selesai' },
    { id: 'ORD006', product_name: 'Kaos Lengan Pendek', quantity: 20, deadline: '2026-02-02', status: 'selesai' },
]

export const mockSummary = {
    total_orders: 16,
    active_orders: 10,
    near_deadline: 2,
    late: 1,
    weekly: [5, 3, 4, 4],
}
