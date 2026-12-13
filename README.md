# 🧵 Fabricate: Smart Order and Digital Catalog for Ageng Konveksi

🎓 Tim A26-CS268 · Asah 2026

## 📌 Tentang Proyek

Fabricate adalah aplikasi web untuk UMKM **Ageng Konveksi** (Ibu Dintje, Kota Kediri).

**⚠️ Masalah yang dihadapi**
- Pesanan hanya diingat, sehingga jadwal sering terlambat atau berubah.
- Promosi hanya dari mulut ke mulut.

**✨ Gunanya Fabricate**
- Mencatat pesanan secara digital (tanggal, status, jumlah) supaya tidak ada yang terlewat.
- Memberi saran tenggat pesanan baru berdasarkan data pesanan sebelumnya.
- Menampilkan katalog produk secara digital untuk promosi.
- Menampilkan dasbor analitik: berapa lama pengerjaan tiap produk, produk terlaris, dan kapan pesanan menumpuk.

## 📁 Struktur Folder

```
fabricate/
├── README.md
├── data/            # data mentah dan hasil pemrosesan data
├── data_science/    # kode analisis, model, dasbor, beserta data yang dipakainya
└── web/
    ├── frontend/    # tampilan aplikasi
    └── backend/     # server dan basis data
```

| Folder | Isinya | Dikerjakan oleh |
|---|---|---|
| `data/` | Data mentah dan hasil pemrosesan data | Tim Data Science (Varel) |
| `data_science/` | Analisis, perbandingan model, dasbor Streamlit, dan data yang dipakainya (dataset bersih, foto nota, kamus data) | Tim Data Science (Shava) |
| `web/frontend/` | Halaman dan tampilan yang dilihat pengguna | Tim Full-Stack (Caroline) |
| `web/backend/` | Server, basis data, dan penghubung ke model | Tim Full-Stack (Farkhan) |

## 👥 Tim dan Pembagian Tugas

> 📝 Tiap anggota mengisi bagian "Yang dikerjakan" sendiri.

---

### 📊 Tim Data Science
Menyiapkan data dan menggali informasi dari data pesanan: apa yang bisa dipelajari dan apa yang bisa diprediksi.

#### 👩‍💻 Shava: Analisis dan Pemodelan
Yang dikerjakan:
- Merumuskan pertanyaan bisnis dan menganalisis 24 nota asli: lama pengerjaan tiap produk, pengaruh jumlah pesanan, produk terlaris, dan hari antrean padat.
- Menemukan bahwa pesanan 15 pcs ke bawah rata-rata selesai dalam 10 hari dan pesanan di atas 15 pcs dalam 13 hari.
- Membandingkan 4 model dengan Leave-One-Out CV. Hasil terbaik: median per ukuran pesanan (MAE 1,81 hari), lalu median per produk (1,98), Random Forest (2,16), dan Regresi Linear (2,52).
- Membuat model saran tenggat (`model_estimasi.joblib`) yang diserahkan ke tim Full-Stack untuk dipasang di aplikasi.
- Membuat dasbor Streamlit: indikator, grafik, antrean, saran tenggat, filter, dan unggah CSV.
- Menyusun kamus data dan panduan menjalankan kode (`data_science/README.md`).
- Data asli diutamakan; data dummy hanya untuk uji kode dan selalu diberi label.
- Keterbatasan: nota asli baru 24, sehingga hasil perlu dikonfirmasi dengan nota baru.

#### 🧑‍💻 Varel: Pemrosesan Data
Yang dikerjakan:
-

---

### 💻 Tim Full-Stack
Membuat aplikasi web yang dipakai Ibu Dintje, dari tampilan sampai server.

#### 🧑‍💻 Farkhan: Full-Stack
Yang dikerjakan:
- Bagian Back End

#### 👩‍💻 Caroline: Full-Stack
Yang dikerjakan:
- Bagian Front End


## ▶️ Cara Menjalankan

Butuh Python 3.10 ke atas dan internet (untuk pemasangan pertama dan dasbor Streamlit).

```
py jalankan.py          # Mac/Linux: python3 jalankan.py
```

Pertama kali akan diminta kata sandi admin dan nomor WhatsApp. Buka http://localhost:5000, masuk dengan nama pengguna `admin`. Dari HP pada Wi-Fi yang sama: `http://IP-LAPTOP:5000`. Pengaturan bisa diubah di `web/backend/.env`.

- Katalog publik: `/katalog/publik` (tanpa login).
- Data awal: 24 nota asli dari `data_science/data/`; tanggal selesai nota dipakai sebagai tenggat.
- Produk katalog awal dan harganya adalah contoh dari mockup. Ganti sebelum dibagikan.
- Dasbor Streamlit membaca datanya sendiri, bukan database aplikasi.

### Publikasi online di Vercel

1. Buat database Postgres di neon.com (region Singapore), salin connection string-nya.
2. Di folder `fabricate`: `npx vercel` (perlu Node.js; ikuti pertanyaannya, pengaturan bawaan).
3. Di dashboard Vercel: Settings → Environment Variables: `DATABASE_URL`, `ADMIN_PASSWORD`, `SECRET_KEY` (teks acak panjang), `WA_NUMBER`.
4. `npx vercel --prod`, lalu buka situsnya sekali. Tabel dan data awal dibuat otomatis.

### Mengubah tampilan

```
cd web/frontend
npm install
npm run dev      # http://localhost:5173 (backend tetap berjalan)
npm run build    # perbarui dist
```
