const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const BULAN_PANJANG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

export function formatTanggal(iso) {
  if (!iso) return '-'
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${BULAN[m - 1]} ${y}`
}

// '2026-10' -> 'Oktober 2026'
export function formatBulan(ym) {
  const [y, m] = ym.split('-').map(Number)
  return `${BULAN_PANJANG[m - 1]} ${y}`
}

export const formatRupiah = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`

export const formatRibuan = (digits) => (digits ? Number(digits).toLocaleString('id-ID') : '')

// 11.5 -> '11,5'
export const formatAngka = (n) => String(n).replace('.', ',')

export function addDays(iso, days) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

// Tanggal hari ini menurut jam di perangkat, format YYYY-MM-DD.
export function todayISO() {
  const n = new Date()
  const p = (v) => String(v).padStart(2, '0')
  return `${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())}`
}
