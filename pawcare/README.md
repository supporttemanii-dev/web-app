# PawCare — kesehatan & perawatan hewan untuk Bali

Aplikasi web (PWA, bisa dipasang di HP) yang mempertemukan pemilik hewan dengan dokter hewan, klinik, groomer, pet hotel, toko/apotek hewan, dan lab veteriner. Platform mengambil komisi dari setiap transaksi. Setiap hewan punya **rekam medis elektronik (RME-H)** yang ikut ke mana pun ia berobat.

## Langsung jalan dalam 3 langkah

1. Buat repo **public** baru di GitHub (mis. `pawcare`), lalu push isi folder ini:
   ```bash
   git remote add origin https://github.com/USERNAME/pawcare.git
   git branch -M main
   git push -u origin main
   ```
2. Di GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
3. Tunggu ±1 menit, buka **`https://USERNAME.github.io/pawcare/`**.

Aplikasi langsung berjalan dalam **mode demo**: semua fitur aktif, data contoh Bali sudah terisi, pembayaran disimulasikan. Data tersimpan di browser masing-masing pengunjung, jadi setiap orang mendapat salinan demo sendiri.

| Peran | Email | Password |
|---|---|---|
| Pemilik hewan | `owner@demo.test` | `demo12345` |
| Dokter hewan | `vet@demo.test` | `demo12345` |
| Klinik | `clinic@demo.test` | `demo12345` |
| Groomer · Pet hotel · Toko · Lab | `groomer@` · `hotel@` · `shop@` · `lab@demo.test` | `demo12345` |
| Admin | `admin@pawcare.test` | `admin12345` |

Di halaman masuk, klik email mana pun untuk mengisinya otomatis. Data demo bisa direset dari menu **Akun → Reset data demo**.

## Dari demo ke produksi

Mode demo **bukan untuk pengguna sungguhan**: data tidak dibagikan antar-perangkat dan pembayaran tidak nyata. Untuk produksi:

1. Siapkan backend Google Sheets + Apps Script → **[docs/SETUP.md](docs/SETUP.md)** bagian A (±20 menit).
2. Isi `API_URL` di [`js/config.js`](js/config.js) dengan URL Web App, commit & push. Aplikasi otomatis berpindah dari demo ke server sungguhan.
3. Hubungkan Mayar (bagian C): mulai `mock` → `sandbox` → `live`. Webhook Mayar (1 URL per akun) diarahkan ke URL Web App.

Ekspansi ke luar Bali dengan 1 akun Google per kota: **[docs/MULTICITY.md](docs/MULTICITY.md)**.

## Fitur

| Modul | Pemilik hewan | Mitra | Admin |
|---|---|---|---|
| Profil & RME-H | Multi-hewan, alergi, kronis, QR/kode berbagi, grafik berat, jadwal vaksin otomatis, peringatan rabies (Bali endemis) | Buka RME via kode (dengan izin), SOAP, addendum, rawat inap, vaksin, e-resep + peringatan obat berbahaya per spesies | Log audit akses |
| Chat dokter | Pilih dokter online, foto, voucher/poin, video call (Jitsi), lanjutan gratis, refund bila tak direspons | Online/offline, terima chat, akhiri dengan ringkasan, diagnosis, e-resep atau rujukan | Refund & sengketa |
| Booking | Klinik, vaksin, home visit, grooming, pet hotel: tanggal → sesi (kuota) → hewan; harga per ukuran; QR check-in | Layanan, jadwal berulang & kuota, antrean, check-in kode, selesaikan + SOAP, walk-in tanpa komisi | Komisi per kategori/mitra |
| Toko & apotek | Keranjang per toko, obat keras wajib e-resep, langganan pakan otomatis | Produk & stok, proses → kirim (resi) | — |
| Lab | Hasil dibuka dengan PIN 6 digit, PDF, tombol konsultasi | Input hasil, nilai rujukan, verifikator, rilis | — |
| Keuangan | Riwayat bayar, poin, referral | Dompet escrow (ditahan → tersedia → cair), laporan | GMV, take rate, pencairan, refund |
| Pertumbuhan | Membership, event, artikel, adopsi, hilang & temu, asuransi, cek gejala (termasuk panduan gigitan/rabies), darurat 24 jam | Event, profil publik, rating | Banner, artikel, voucher, membership |
| Pemerintah | — | — | Laporan agregat zoonosis untuk Dinas (CSV) |

Tampilan responsif diuji otomatis di 9 ukuran layar, dari HP 320px (iPhone SE generasi 1) sampai desktop 1440px: tidak ada elemen terpotong, menumpuk, atau tertutup bar bawah. Kolom isian memakai huruf 16px agar iPhone tidak zoom otomatis, dan area notch/poni layar diperhitungkan.

Wilayah layanan: 9 kabupaten/kota Bali (atur di `REGIONS`, `js/config.js`). Tema warna: ungu/indigo (`css/app.css`, variabel `--brand`).

## Struktur repo

```
index.html, manifest.webmanifest, sw.js   Aplikasi (PWA) — disajikan langsung oleh GitHub Pages
css/app.css                               Tampilan & warna
js/config.js                              ← satu-satunya file yang perlu diubah untuk produksi
js/core.js, js/app.js, js/pages/*.js      Logika aplikasi pemilik, mitra, admin, command center
js/demo/                                  Mode demo: backend berjalan di browser (dibuat dari backend/)
js/vendor/qrcode.js                       Pustaka QR (MIT)
icons/                                    Ikon aplikasi
backend/                                  Kode Google Apps Script (database Google Sheets)
backend-master/                           Master/command center untuk mode multi-kota
docs/                                     Panduan setup & multi-kota
tools/                                    Emulator Apps Script, tes otomatis, server dev, skrip deploy
```

## Untuk pengembang

```bash
npm test                          # 138 pemeriksaan satu server + 77 lintas kota (tanpa akun Google)
node tools/dev-server.js          # http://localhost:8080 — backend lewat emulator Node
MULTI=1 node tools/dev-server.js  # master + Denpasar + Makassar, command center di #/master
node tools/build-demo.js          # WAJIB setelah mengubah backend/: perbarui js/demo/backend.js
python3 tools/responsive_audit.py # audit tampilan di 9 ukuran layar (320px–1440px); butuh: python3 -m http.server 8090
```

CI (GitHub Actions) menjalankan semua tes dan memeriksa `js/demo/backend.js` selalu sesuai `backend/`.

## Catatan penting

- Repo boleh public: tidak ada rahasia di dalamnya. API key Mayar & token webhook hanya disimpan di Script Properties Apps Script.
- Sheets + Apps Script cocok untuk pilot Bali. Batas kuota & kapan pindah ke database: [docs/SETUP.md §E](docs/SETUP.md#e-batas-arsitektur-sheets--apps-script-wajib-dibaca).
- Jadwal vaksin, daftar obat berbahaya, panduan rabies, dan aturan cek gejala perlu ditinjau dokter hewan penasihat. Cek gejala berbasis kata kunci, bukan diagnosis.
- Regulasi telemedisin veteriner belum diatur khusus di Indonesia; minta pendapat konsultan hukum untuk SOP chat dokter dan penjualan obat keras.
