const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']


export function formatTanggal(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${BULAN[m - 1]} ${y}`
}

export const formatRupiah = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`


export const formatRibuan = (digits) => (digits ? Number(digits).toLocaleString('id-ID') : '')


export function addDays(iso, days) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}
