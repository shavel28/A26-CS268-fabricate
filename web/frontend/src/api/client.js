import axios from 'axios'
import { getToken, logout } from '../lib/auth'

export const client = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '',
    timeout: 60000,
})

client.interceptors.request.use((config) => {
    if (getToken()) config.headers.Authorization = `Bearer ${getToken()}`
    return config
})
client.interceptors.response.use(undefined, (err) => {
    if (err.response?.status === 401 && err.config.url !== '/api/login') logout()
    return Promise.reject(err)
})

export function getErrorMessage(err) {
    if (err?.response?.data?.message) return err.response.data.message
    if (err?.code === 'ERR_NETWORK' || err?.message === 'Network Error')
    return 'Terjadi masalah. Periksa koneksi lalu coba lagi.'
    return err?.message || 'Terjadi masalah. Coba lagi.'
}
