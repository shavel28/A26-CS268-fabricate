// Tautan dasbor Streamlit (tim Data Science)
export const STREAMLIT_URL = import.meta.env.VITE_STREAMLIT_URL || 'https://dashboarda26cs268.streamlit.app/'

const rawWa = (window.__WA__ || import.meta.env.VITE_WA_NUMBER || '').replace(/\D/g, '')
export const WA_NUMBER = rawWa.startsWith('0') ? `62${rawWa.slice(1)}` : rawWa

// Tautan wa.me.
export const waLink = (text) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`

export const BUSINESS = {
    name: 'Ageng Konveksi',
    city: 'Kota Kediri',
    tagline: 'Konveksi dan jasa jahit untuk perorangan, sekolah, dan instansi',
}
