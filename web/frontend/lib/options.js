export const CUSTOMER_TYPES = [
  { value: 'perorangan', label: 'Perorangan' },
  { value: 'sekolah', label: 'Sekolah' },
  { value: 'instansi', label: 'Instansi' },
]
export const SOURCES = [
  { value: 'langsung', label: 'Langsung' },
  { value: 'whatsapp', label: 'WhatsApp' },
]
export const PRODUCTS = [
  { value: 'daster', label: 'Daster' },
  { value: 'gamis', label: 'Gamis' },
  { value: 'kaos', label: 'Kaos' },
  { value: 'atasan_jersey', label: 'Atasan Jersey' },
]
export const labelOf = (list, value) => list.find((o) => o.value === value)?.label ?? value
