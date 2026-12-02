# PawCare — "Halodoc untuk hewan"

Aplikasi web (PWA, bisa dipasang di HP) yang mempertemukan pemilik hewan dengan dokter hewan, klinik, groomer, pet hotel, toko/apotek hewan, dan lab veteriner. Platform mengambil komisi dari setiap transaksi. Setiap hewan punya **rekam medis elektronik (RME-H)** yang ikut ke mana pun pemiliknya berobat.

- **Frontend:** HTML/CSS/JS murni (tanpa build), di-hosting **GitHub Pages**.
- **Backend:** **Google Apps Script** Web App, database **Google Sheets**, file di **Google Drive**.
- **Pembayaran:** **Mayar.id** (invoice + webhook, diverifikasi ulang ke API).

Konfigurasi bawaan: **wilayah Bali** (9 kabupaten/kota, penekanan vaksin & kewaspadaan rabies), satu server, satu akun Mayar.

👉 Mulai dari **[docs/SETUP.md](docs/SETUP.md)** (satu server) atau **[docs/MULTICITY.md](docs/MULTICITY.md)** (1 akun Google per kota + master command center, pengguna bebas lintas kota).

## Fitur

| Modul | Pemilik hewan | Mitra | Admin |
|---|---|---|---|
| Profil & RME-H | Multi-hewan, foto, alergi, kronis, QR/kode berbagi, grafik berat, jadwal vaksin otomatis per spesies | Buka RME via kode (dengan izin), catatan SOAP, addendum, rawat inap, vaksin, e-resep dengan peringatan obat berbahaya per spesies | Log audit akses |
| Chat dokter | Pilih dokter online per kategori, lampiran foto, voucher/poin, video call (Jitsi), konsultasi lanjutan gratis, refund bila tak direspons | Status online, terima chat, akhiri dengan ringkasan + diagnosis + e-resep / rujukan | Refund & sengketa |
| Booking | Klinik, vaksinasi, home visit, grooming, pet hotel: pilih tanggal → sesi (kuota) → hewan; harga per ukuran; QR check-in; batal/refund | Layanan, harga per ukuran, jadwal berulang & kuota, antrean, check-in kode, selesaikan + SOAP, **walk-in tanpa komisi** | Komisi per kategori/mitra |
| Toko & apotek | Katalog, keranjang per toko, **obat keras wajib e-resep**, langganan pakan otomatis | Produk & stok, proses → kirim (resi) | — |
| Lab | Pesan pemeriksaan, hasil dibuka dengan **PIN 6 digit**, PDF, tombol "Konsultasi ke dokter" | Input hasil + nilai rujukan, verifikator, unggah dokumen, rilis | — |
| Keuangan | Riwayat bayar, poin cashback, referral | Dompet escrow (ditahan → tersedia → cair), mutasi, ajukan pencairan, laporan | GMV, take rate, pencairan, refund |
| Pertumbuhan | Membership, event & tiket, artikel, adopsi, hilang & temu, asuransi (lead), triase gejala, darurat 24 jam + navigasi | Event, profil publik, rating | Banner, artikel, voucher, paket membership |
| Pemerintah | — | — | **Laporan agregat zoonosis ke Dinas** (CSV, tanpa identitas) |

## Struktur

```
backend/            Kode Apps Script (tempel ke editor atau clasp push)
  00_Config.gs      Skema 36 sheet & pengaturan default (komisi, biaya)
  01_Util.gs 02_Db.gs 03_Auth.gs 04_Router.gs
  10_Pets.gs        RME-H, vaksin, resep, pengingat, file Drive
  11_Partners.gs    Mitra, layanan, jadwal & kuota, ulasan
  12_Bookings.gs    Booking & walk-in
  13_Consult.gs     Chat/video dokter, triase
  14_Shop.gs        Toko, apotek, langganan, lab
  16_Payments.gs    Mayar, webhook, ledger/escrow, voucher, pencairan
  17_Community.gs   Event, artikel, membership, asuransi, adopsi, notifikasi, trigger harian
  19_Admin.gs       Panel admin, laporan Dinas
  20_Setup.gs       setup(), seedDemo(), trigger
  05_Shard.gs       Mode multi-kota: token lintas kota, panggilan antar-server, data tamu
backend-master/     Master / command center (direktori, dasbor nasional, siaran, webhook)
frontend/           PWA untuk GitHub Pages (index.html, css, js, sw.js, manifest)
tools/              Emulator Apps Script, uji backend, server dev, uji UI
docs/SETUP.md       Panduan lengkap setup server, Mayar, GitHub Pages
```

## Uji lokal

```bash
node tools/test-backend.js        # 136 pemeriksaan, mode satu server
node tools/test-multicity.js      # 77 pemeriksaan lintas kota (master + 2 kota)
node tools/dev-server.js          # http://localhost:8080 (data demo, pembayaran simulasi)
MULTI=1 node tools/dev-server.js  # versi multi-kota + command center #/master
```

## Catatan penting

- Sheets + Apps Script cocok untuk **pilot satu kota**. Batas kuota & kapan migrasi dijelaskan di [docs/SETUP.md §E](docs/SETUP.md#e-batas-arsitektur-sheets--apps-script-wajib-dibaca).
- Jadwal vaksin bawaan, daftar obat berbahaya, dan aturan triase adalah titik awal dan **harus ditinjau dokter hewan** sebelum dipakai publik. Triase berbasis kata kunci, bukan diagnosis.
- Regulasi telemedisin veteriner di Indonesia belum diatur khusus; minta pendapat konsultan hukum untuk SOP chat dokter dan penjualan obat keras.
