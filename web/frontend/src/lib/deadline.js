const DAY = 24 * 60 * 60 * 1000

function toUTC(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

export function getDeadlineFlag(deadline, status, today) {
  if (status === 'selesai') return null
  const diff = Math.round((toUTC(deadline) - toUTC(today)) / DAY)
  if (diff < 0) return 'terlambat'
  if (diff <= 3) return 'h3'
  return null
}

// Urut: pesanan aktif dulu (tenggat terdekat / terlambat paling atas), yang selesai di bawah.
export function sortByDeadline(orders) {
  return [...orders].sort((a, b) => {
    const aDone = a.status === 'selesai'
    const bDone = b.status === 'selesai'
    if (aDone !== bDone) return aDone ? 1 : -1
    return toUTC(a.deadline) - toUTC(b.deadline)
  })
}
