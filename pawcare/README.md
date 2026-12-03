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
| Kartu ID hewan | Satu nomor ID 14 digit per hewan (kode wilayah + spesies + bulan daftar + urut + check digit) untuk semua layanan; kartu elegan bisa dibalik, disimpan sebagai PNG, dibagikan; QR layanan bertanda tangan (berganti tiap 10 menit) untuk membuka rekam medis di klinik; QR kartu → halaman publik + tombol “Saya menemukan hewan ini” | Pindai QR dengan kamera atau ketik nomor ID; tanpa QR layanan, minta akses → pemilik menyetujui | Log audit setiap pindaian |
| Profil & RME-H | Multi-hewan, alergi, kronis, grafik berat, jadwal vaksin otomatis, peringatan rabies (Bali endemis) | Buka RME via kode (dengan izin), SOAP, addendum, rawat inap, vaksin, e-resep + peringatan obat berbahaya per spesies | Log audit akses |
| Chat dokter | Pilih dokter tertentu **atau “dokter mana saja”**, sekarang atau slot terjadwal (7 hari); bila dokter pilihan tidak merespons **30 detik**, konsultasi otomatis ditawarkan ke semua dokter yang tersedia; hitung mundur di layar; foto, voucher/poin, video call (Jitsi), lanjutan gratis, refund bila tak direspons | Antrean: “Untuk Anda” (terima/tolak dengan hitung mundur), “Terbuka” (siapa cepat dia dapat, dikunci agar tak dobel), terjadwal; bunyi & getar; akhiri dengan ringkasan, diagnosis, e-resep atau rujukan | Refund & sengketa |
| Booking | Klinik, vaksin, home visit, grooming, pet hotel: tanggal → sesi (kuota) → hewan; harga per ukuran; QR check-in | Layanan, jadwal berulang & kuota, antrean, check-in kode, selesaikan + SOAP, walk-in tanpa komisi | Komisi per kategori/mitra |
| Toko & apotek | Keranjang per toko, obat keras wajib e-resep, langganan pakan otomatis | Produk & stok, proses → kirim (resi) | — |
| Lab | Hasil dibuka dengan PIN 6 digit, PDF, tombol konsultasi | Input hasil, nilai rujukan, verifikator, rilis | — |
| Keuangan | Riwayat bayar, poin, referral | Dompet escrow (ditahan → tersedia → cair), laporan | GMV, take rate, pencairan, refund |
| Pertumbuhan | Membership, event, artikel, adopsi, hilang & temu, asuransi, cek gejala (termasuk panduan gigitan/rabies), darurat 24 jam | Event, profil publik, rating | Banner, artikel, voucher, membership |
| Registrasi mitra | — | Wizard 5 langkah: jenis layanan (boleh lebih dari satu, mis. dokter hewan + groomer) → profil & foto → identitas (NIK, e-KTP, swafoto) → izin sesuai jenis (SIP DRH, NIB/KBLI OSS, izin obat hewan, surat teknis Dinas) → NPWP & rekening atas nama sendiri → pernyataan. Setiap syarat menampilkan dasar hukumnya | Tinjau per dokumen (Sesuai/Perbaiki + catatan), verifikasi hanya jika semua syarat wajib sesuai; SIP kedaluwarsa menonaktifkan akun otomatis |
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
js/vendor/qrcode.js, jsqr.js               Pustaka QR: pembuat (MIT) & pemindai kamera (Apache-2.0)
icons/                                    Ikon aplikasi
backend/                                  Kode Google Apps Script (database Google Sheets)
dist/PawCare-Backend.gs                   Seluruh backend dalam satu file, untuk ditempel ke Apps Script
backend-master/                           Master/command center untuk mode multi-kota
docs/                                     Panduan setup & multi-kota
tools/                                    Emulator Apps Script, tes otomatis, server dev, skrip deploy
```

## Untuk pengembang

```bash
npm test                          # 214 pemeriksaan satu server + 77 lintas kota (tanpa akun Google)
node tools/dev-server.js          # http://localhost:8080 — backend lewat emulator Node
MULTI=1 node tools/dev-server.js  # master + Denpasar + Makassar, command center di #/master
node tools/build-demo.js          # WAJIB setelah mengubah backend/: perbarui js/demo/backend.js
node tools/bundle-backend.js      # WAJIB setelah mengubah backend/: perbarui dist/PawCare-Backend.gs
python3 tools/ui_features.py      # uji UI registrasi mitra, kartu ID, dispatch 30 detik (server :8090)
python3 tools/responsive_audit.py # audit tampilan di 9 ukuran layar (320px–1440px); butuh: python3 -m http.server 8090
```

CI (GitHub Actions) menjalankan semua tes dan memeriksa `js/demo/backend.js` selalu sesuai `backend/`.

## Catatan penting

- Repo boleh public: tidak ada rahasia di dalamnya. API key Mayar & token webhook hanya disimpan di Script Properties Apps Script.
- Sheets + Apps Script cocok untuk pilot Bali. Batas kuota & kapan pindah ke database: [docs/SETUP.md §E](docs/SETUP.md#e-batas-arsitektur-sheets--apps-script-wajib-dibaca).
- Jadwal vaksin, daftar obat berbahaya, panduan rabies, dan aturan cek gejala perlu ditinjau dokter hewan penasihat. Cek gejala berbasis kata kunci, bukan diagnosis.
- Regulasi telemedisin veteriner belum diatur khusus di Indonesia; minta pendapat konsultan hukum untuk SOP chat dokter dan penjualan obat keras.

## Dasar hukum registrasi mitra

Syarat di `backend/06_Legal.gs` (`PARTNER_REQS`) disusun dari: UU 18/2009 jo. UU 41/2014 jo. UU 6/2023 (Peternakan & Kesehatan Hewan); Permentan 3/2019 (Pelayanan Jasa Medik Veteriner, SIP DRH); Permentan 15/2021 (standar usaha sektor pertanian); PP 28/2025 (perizinan berusaha berbasis risiko lewat OSS, NIB); KBLI 2025 (75001, 75002, 47751, 9690); Permentan 18/2009 & 14/2017 (obat hewan, obat keras hanya dengan resep dokter hewan); PP 80/2019 Pasal 9 (identitas jelas pada perdagangan elektronik); PMK 112/2022 (NIK sebagai NPWP); UU 27/2022 (Pelindungan Data Pribadi). Ringkasan ini bukan nasihat hukum: konfirmasi ke DPMPTSP dan Dinas Peternakan & Kesehatan Hewan kabupaten/kota, lalu ubah `PARTNER_REQS` bila ada syarat daerah.
