import axios from 'axios'

export const client = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    timeout: 10000,
})


export function getErrorMessage(err) {
    if (err?.response?.data?.error?.message) return err.response.data.error.message
    if (err?.code === 'ERR_NETWORK' || err?.message === 'Network Error')
    return 'Terjadi masalah. Periksa koneksi lalu coba lagi.'
    return err?.message || 'Terjadi masalah. Coba lagi.'
}
