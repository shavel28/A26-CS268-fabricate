import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import Button from '../components/Button'
import { TextField } from '../components/Formfields'
import { client, getErrorMessage } from '../api/client'
import { getToken, setToken } from '../lib/auth'

export default function Masuk() {
    const navigate = useNavigate()
    const [form, setForm] = useState({ username: '', password: '' })
    const [show, setShow] = useState(false)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')
    const bind = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) })

    if (getToken() && !busy) return <Navigate to="/" replace />

    async function submit(e) {
        e.preventDefault()
        if (!form.username.trim() || !form.password) return setError('Isi nama pengguna dan kata sandi')
        setBusy(true)
        setError('')
        try {
            const res = await client.post('/api/login', form)
            setToken(res.data.data.token)
            navigate('/', { replace: true })
        } catch (err) {
            setError(getErrorMessage(err))
            setBusy(false)
        }
    }

    return (
        <main className="grid min-h-svh md:grid-cols-2">
            <section className="flex flex-col justify-center gap-4 bg-header px-6 py-10 text-cream md:px-16">
                <img src="/logo.svg" alt="" className="size-16 rounded-xl ring-1 ring-cream/40" />
                <h1 className="text-3xl font-bold md:text-5xl">Fabricate</h1>
                <p className="max-w-sm text-cream/80">Catat pesanan dan pantau tenggat Ageng Konveksi.</p>
            </section>
            <section className="flex items-start justify-center px-4 py-8 md:items-center">
                <form noValidate onSubmit={submit} className="flex w-full max-w-sm flex-col gap-4 rounded-card border border-border bg-card p-6">
                    <h2 className="text-xl font-semibold">Masuk</h2>
                    <TextField id="username" label="Nama pengguna" autoComplete="username" autoCapitalize="none" {...bind('username')} />
                    <div className="relative">
                        <TextField id="password" label="Kata sandi" type={show ? 'text' : 'password'} autoComplete="current-password" {...bind('password')} />
                        <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} className="absolute bottom-0 right-0 grid size-11 place-items-center text-primary">
                            {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                        </button>
                    </div>
                    {error && <p role="alert" className="rounded-field bg-late-bg p-3 text-sm text-late-text">{error}</p>}
                    <Button type="submit" loading={busy}>{busy ? 'Memeriksa...' : 'Masuk'}</Button>
                    <Link to="/katalog/publik" className="text-center text-sm text-primary hover:underline">Pelanggan? Lihat katalog</Link>
                </form>
            </section>
        </main>
    )
}
