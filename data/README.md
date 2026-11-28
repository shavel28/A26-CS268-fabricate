# Data Wrangling – Nota Ageng Konveksi

Notebook untuk membersihkan data nota pesanan Ageng Konveksi (sheet **Data Gabungan**) sampai siap dipakai untuk analisis.

## Isi Repositori

| File | Keterangan |
|---|---|
| `wrangling_nota_ageng_konveksi_tanpa_log.ipynb` | Notebook pembersihan data |
| `data_nota_ageng_konveksi_dummy.xlsx` | Data mentah (input) |
| `data_nota_ageng_konveksi_bersih.xlsx` | Hasil bersih, format Excel (dibuat notebook) |
| `data_nota_ageng_konveksi_bersih & Kamus_data.xlsx` | Hasil bersih dan Kamus Data |
| `data_nota_ageng_konveksi_bersih.csv` | Hasil bersih, format CSV untuk analisis (dibuat notebook) |


## Sumber Data

Sheet `Data Gabungan` berisi 332 baris:

- **24 baris Asli**: transkripsi nota tulisan tangan Ageng Konveksi.
- **308 baris Dummy**: data buatan yang sengaja dikotori (nilai kosong, duplikat, typo, outlier) untuk latihan cleaning.

Kolom pada data mentah: `no`, `nama_produk`, `kategori`, `jumlah`, `harga_satuan`, `total_harga`, `total_dihitung`, `tanggal_pesan`, `tanggal_selesai`, `jenis_tanggal_selesai`, `status`, `lama_hari`, `sumber_data`.

## Alur Pembersihan

| No | Langkah | Yang dilakukan |
|---|---|---|
| 1 | Baca data | Membaca sheet `Data Gabungan`, menyimpan salinan mentah (`raw`) |
| 2 | Profiling | Cek nilai kosong, duplikat, dan statistik dasar |
| 3 | Hapus kolom | Kolom `total_dihitung` dibuang |
| 4 | Duplikat | Baris identik (selain kolom `no`) dibuang, 8 baris |
| 5 | Standarisasi teks | Rapikan spasi dan huruf, perbaiki typo (`Celna` → `Celana`, `Atsan Basket` → `Atasan Basket`), seragamkan kategori (`KAUS` → `Kaos`); kategori kosong diisi dari nota asli per `nama_produk` (cadangan: modus) |
| 6 | `harga_satuan` | Kosong diisi dari `total_harga / jumlah` atau modus harga produk; harga di luar 0,3×–3× modus produk dikoreksi ke modus |
| 7 | `jumlah` | Kosong diisi dari `total_harga / harga_satuan` jika hasilnya bulat; negatif dijadikan positif; nol dijadikan kosong |
| 8 | Outlier `jumlah` | Pesanan > 200 pcs dibuang, 6 baris |
| 9 | `total_harga` | Dihitung ulang: `jumlah × harga_satuan` |
| 10 | Tanggal & `lama_hari` | Isi `tanggal_selesai` kosong, tukar tanggal yang terbalik, status Proses ditandai `Target`, hitung ulang `lama_hari` |
| 11 | Outlier `lama_hari` | Pesanan Selesai > 40 hari dibuang, 4 baris |
| 12 | Baris dummy kosong | Baris dummy yang kolom intinya masih kosong dibuang, 6 baris |
| 13 | Finalisasi | Ubah tipe angka ke `Int64`, urutkan, nomor `no` dibuat ulang 1..N, buat tabel ringkasan |
| 14 | Status Proses | Pesanan berstatus Proses diubah menjadi Selesai/Aktual dan `lama_hari` dihitung dari tanggal yang ada, 33 baris |
| 15 | Cek hasil | Ukuran data, nilai kosong, statistik, ringkasan per kategori |
| 16 | Ekspor | Simpan ke Excel (header berwarna, filter, freeze panes) dan CSV |

### Ringkasan Hasil

| Item | Jumlah |
|---|---|
| Baris awal | 332 |
| Duplikat dibuang | 8 |
| Outlier `jumlah` dibuang | 6 |
| Baris dummy kosong dibuang | 6 |
| Outlier `lama_hari` dibuang | 4 |
| **Baris bersih** | **308** |

## Parameter

Diatur di sel kedua notebook:

```python
BATAS_JUMLAH = 200   # pesanan > 200 pcs dianggap outlier dan dihapus
BATAS_LAMA   = 40    # pesanan Selesai > 40 hari dianggap outlier dan dihapus
```

## Struktur Data Bersih

| Kolom | Arti |
|---|---|
| `no` | Nomor urut baru (1..N), bukan nomor nota asli |
| `nama_produk` | Nama produk yang sudah dirapikan |
| `kategori` | Kaos, Jersey, Kaos Lacoste, atau Katun |
| `jumlah` | Banyak barang (pcs) |
| `harga_satuan` | Harga per pcs (Rp) |
| `total_harga` | `jumlah × harga_satuan` (Rp) |
| `tanggal_pesan` | Tanggal pesanan masuk |
| `tanggal_selesai` | Tanggal selesai |
| `jenis_tanggal_selesai` | Aktual atau Target |
| `status` | Status pesanan |
| `lama_hari` | `tanggal_selesai − tanggal_pesan` (hari) |
| `sumber_data` | Asli atau Dummy |

## Cara Menjalankan

1. Siapkan Python dengan library `pandas`, `numpy`, dan `openpyxl`.
2. Letakkan `data_nota_ageng_konveksi_dummy.xlsx` satu folder dengan notebook (atau unggah ke Google Colab).
3. Jalankan semua sel dari atas ke bawah.
4. Hasil tersimpan sebagai `data_nota_ageng_konveksi_bersih.xlsx` dan `.csv`. Di Google Colab, file otomatis diunduh.

Membaca hasil CSV untuk analisis:

```python
import pandas as pd
data = pd.read_csv('data_nota_ageng_konveksi_bersih.csv',
                   parse_dates=['tanggal_pesan', 'tanggal_selesai'])
```
