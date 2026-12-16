# 🧵 Fabricate: Smart Order and Digital Catalog for Ageng Konveksi

🎓 **Tim A26-CS268 · Asah 2026**  
🌐 **Live Demo:** https://asah-fabricate.vercel.app/

## 📌 Tentang Proyek

Fabricate adalah aplikasi berbasis web yang dibuat untuk membantu pencatatan pesanan, estimasi tenggat, dan katalog digital bagi UMKM **Ageng Konveksi** (Ibu Dintje, Kota Kediri).

**⚠️ Masalah yang Dihadapi**
- Pencatatan pesanan masih mengandalkan ingatan/manual, sehingga jadwal produksi sering terlambat atau berubah.
- Promosi produk masih terbatas dari mulut ke mulut.

**✨ Solusi yang Dihadirkan**
- **Pencatatan Pesanan Digital:** Menyimpan tanggal, status, dan jumlah pesanan secara terstruktur agar tidak ada yang terlewat.
- **Saran Tenggat Otomatis:** Memberikan estimasi lama pengerjaan pesanan baru berdasarkan data historis.
- **Katalog Produk Digital:** Mempermudah akses informasi produk untuk kebutuhan promosi publik.
- **Dasbor Analitik:** Menampilkan durasi pengerjaan per produk, produk terlaris, dan deteksi hari dengan antrean padat.

## 👥 Tim A26-CS268

- Shava Selvia Ramadhani S (DS129B6X1656) – Data Science Specialist (Politeknik Negeri Jember)
- Varel Hamigan A (DS223B6Y1749) – Data Science Specialist (UIN Sunan Kalijaga)
- Tengku Farkhan Arsyad S (FS129B6Y1714) – AI Full-Stack Developer (Politeknik Negeri Jember)
- Caroline Alverina (FS004B6X0365) – AI Full-Stack Developer (Institut Teknologi Sepuluh Nopember)

## 📁 Struktur Folder

    fabricate/
    ├── README.md
    ├── data/            # Data mentah, notebook pembersihan data, dan dataset bersih
    ├── data_science/    # Analisis, perbandingan model, dasbor Streamlit, dan kamus data
    └── web/
        ├── frontend/    # Tampilan antarmuka aplikasi web dan katalog publik
        └── backend/     # Server, basis data, dan integrasi model

## 📊 Data & Pemodelan

### Pembersihan Data (Data Wrangling)
- Mengolah 332 baris data mentah (`Data Gabungan`: 24 nota asli tulisan tangan Ageng Konveksi + 308 data dummy) melalui `wrangling_nota_ageng_konveksi.ipynb` menjadi 308 baris data bersih (`data_nota_ageng_konveksi_bersih.xlsx` dan `.csv`).
- Melakukan profiling, menghapus kolom `total_dihitung`, menghapus 8 baris duplikat, serta membuang 6 baris dummy yang kolom intinya masih kosong.
- Menstandarisasi teks dan kategori (memperbaiki typo seperti `Celna` → `Celana`, `Atsan Basket` → `Atasan Basket`, `KAUS` → `Kaos`) serta mengisi nilai kosong berdasarkan referensi nota asli atau modus.
- Menangani anomali dan outlier: mengoreksi harga satuan di luar rentang `0,3×–3×` modus, menghitung ulang `total_harga` dan `lama_hari`, memperbaiki tanggal terbalik, menyesuaikan status `Proses` menjadi `Selesai/Aktual` (33 baris), serta menyaring pesanan > 200 pcs (6 baris) dan lama pengerjaan > 40 hari (4 baris).

### Analisis & Estimasi Tenggat
- Menganalisis 24 nota asli untuk melihat lama pengerjaan tiap produk, pengaruh jumlah pesanan, produk terlaris, dan kepadatan antrean.
- Pesanan ≤ 15 pcs rata-rata selesai dalam 10 hari, sedangkan pesanan > 15 pcs rata-rata dalam 13 hari.
- Evaluasi 4 model menggunakan Leave-One-Out CV menunjukkan error terendah pada median per ukuran pesanan (MAE 1,81 hari), diikuti median per produk (1,98), Random Forest (2,16), dan Regresi Linear (2,52).
- Model saran tenggat (`model_estimasi.joblib`) diintegrasikan ke alur aplikasi web, dilengkapi dasbor Streamlit (indikator, grafik tren, deteksi antrean, saran tenggat, filter, dan unggah CSV) serta kamus data (`data_science/README.md`).
- Data asli diutamakan dan data dummy selalu diberi label; karena jumlah nota asli masih 24, hasil analisis perlu terus diverifikasi dengan data nota terbaru.

## ▶️ Cara Menjalankan Secara Lokal

Pastikan perangkat sudah terpasang **Python 3.10+** dan terhubung ke internet (untuk pemasangan pustaka awal dan dasbor Streamlit).

1. Jalankan skrip utama:

       py jalankan.py          # Windows
       python3 jalankan.py     # Mac / Linux

2. Konfigurasi awal: Saat pertama kali dijalankan, masukkan kata sandi admin dan nomor WhatsApp (dapat diubah sewaktu-waktu di `web/backend/.env`).
3. Akses aplikasi:
   - **Browser Laptop:** Buka `http://localhost:5000` dan masuk dengan username `admin`.
   - **Perangkat HP (Wi-Fi yang sama):** Buka `http://IP-LAPTOP:5000`.
   - **Katalog Publik (tanpa login):** Akses rute `/katalog/publik`.

Catatan:
- Data awal memuat 24 nota asli dari `data_science/data/` dengan tanggal selesai nota sebagai acuan tenggat awal.
- Produk dan harga awal pada katalog publik merupakan contoh mockup yang perlu diganti sebelum dibagikan ke pelanggan.
- Dasbor Streamlit membaca sumber datanya sendiri secara terpisah dari basis data aplikasi web.
