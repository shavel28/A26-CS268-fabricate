import { BUSINESS } from '../lib/config'
import { priceLabel } from './catalog'

export const STYLES = ['Santai', 'Formal', 'Ajakan beli']
const TEXT = {
    Santai: [['Halo Kak! Ada yang baru nih.', 'Lagi cari baju yang nyaman? Cek ini yuk.'], ['Tanya-tanya dulu juga boleh, langsung chat ya.', 'Yuk ngobrol lewat WhatsApp.']],
    Formal: [[`${BUSINESS.name} menerima pesanan berikut.`, `Dengan hormat, kami memperkenalkan produk ${BUSINESS.name}.`], ['Untuk pemesanan, silakan hubungi kami melalui WhatsApp.', 'Kami siap melayani perorangan, sekolah, dan instansi.']],
    'Ajakan beli': [['Saatnya pesan sekarang!', 'Jangan tunggu mepet acara!'], ['Pesan sekarang lewat WhatsApp.', 'Amankan jadwal jahit Anda, chat kami hari ini.']],
}
const pick = (list) => list[Math.floor(Math.random() * list.length)]

// Caption acak dari template, tidak sama dengan draf sebelumnya.
export function generateCaption(products, style, goal, previous = '') {
    const [open, close] = TEXT[style]
    const body = products.map((p) => `${p.name} (${priceLabel(p)})\n${p.description || ''}`).join('\n\n')
    let text
    do text = [goal.trim(), pick(open), body, pick(close)].filter(Boolean).join('\n\n')
    while (text === previous)
    return text
}
