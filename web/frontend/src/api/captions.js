import { BUSINESS } from '../lib/config'

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

// Draf caption dari template.  
const TEMPLATES = [
    (p) => `${p.name} dari ${BUSINESS.name}, ${BUSINESS.city}.\n\n${p.description}\n\nPesan sekarang lewat WhatsApp. Tanyakan model, harga, dan lama pengerjaan.`,
    (p) => `Cari ${p.name.toLowerCase()} yang rapi dan tepat waktu?\n\n${p.description}\n\nHubungi ${BUSINESS.name} untuk pesan atau tanya-tanya dulu.`,
    (p) => `Menerima pesanan ${p.name.toLowerCase()} untuk perorangan, sekolah, dan instansi.\n\n${p.description}\n\nChat kami di WhatsApp untuk info lengkap.`,
]

let n = 0

export async function generateCaption(product) {
    await wait(900)
    const text = TEMPLATES[n++ % TEMPLATES.length](product)
    return { text, source: 'template' }
}
