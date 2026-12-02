# Mode multi-kota: 1 kota = 1 akun Google, plus 1 master

Setiap kota punya server sendiri (spreadsheet + Apps Script di akun Google kota itu). Kuota Google, seperti 30 eksekusi bersamaan dan 10 juta sel, berlaku per akun, sehingga 10 kota ≈ 10× kapasitas satu server. Master berfungsi sebagai **command center**, bukan jalur transaksi.

```
                   ┌──────────────── MASTER (akun utama) ────────────────┐
  Pemilik/mitra ──►│ direktori kota & email · dasbor nasional ·           │◄── webhook Mayar
   (login saja)    │ siaran pengaturan/konten · laporan Dinas nasional    │    diteruskan ke semua kota
                   └───────────────┬───────────────────────┬─────────────┘
                                   │ panggilan HMAC        │
        ┌──────────────┐  ┌────────┴─────┐  ┌──────────────┴┐
        │ DPS Denpasar │◄►│ MKS Makassar │◄►│ ... 10 kota   │   ← aplikasi bicara LANGSUNG ke server kota
        └──────────────┘  └──────────────┘  └───────────────┘
```

## Aturan data lintas kota

| Data | Disimpan di | Contoh ID |
|---|---|---|
| Akun pemilik, hewan, rekam medis, vaksin, e-resep, poin, membership, notifikasi | **Kota asal** pemilik (kota saat mendaftar) | `DPS-PE…` |
| Booking, chat dokter, pesanan toko, order lab, pembayaran, dompet mitra | **Kota mitra** yang melayani | `MKS-BO…` |
| Mitra (dokter, klinik, groomer, toko, lab, hotel) | Kota praktiknya | `MKS-PA…` |
| Voucher, banner, artikel, paket membership nasional | Disalin master ke semua kota | `GLB-…` |

Contoh alur yang sudah diuji (`node tools/test-multicity.js`, 77 pemeriksaan): pemilik dari Denpasar membawa kucingnya grooming di Makassar.

1. Aplikasi memanggil server MKS dengan token login dari DPS. Token ditandatangani `SHARED_SECRET`, jadi MKS bisa memverifikasinya tanpa bertanya ke DPS.
2. MKS mengambil ringkasan hewan dari DPS, membuat booking & tagihan Mayar, lalu memberi akses RME sementara (30 hari) ke groomer MKS di DPS.
3. Catatan grooming, temuan kesehatan, dan pengingat grooming berikutnya ditulis ke RME di DPS. Notifikasi juga dikirim ke DPS.
4. Dokter MKS membaca riwayat dari DPS; catatan SOAP & e-resepnya disimpan di DPS. E-resep DPS bisa ditebus di apotek MKS.
5. Poin dipotong/ditambah di DPS. Hasil lab MKS dibuka dengan PIN yang diverifikasi DPS.
6. Webhook Mayar masuk ke master, diteruskan ke semua kota, dan hanya MKS (pemilik tagihan) yang memprosesnya setelah mengecek ulang status ke API Mayar.

Email unik secara nasional: master menolak pendaftaran email yang sudah ada di kota mana pun. Saat login, aplikasi bertanya ke master "email ini di kota mana?", lalu login langsung ke kota itu.

## Langkah setup

### 1. Master (akun Google utama Anda)

1. Buat spreadsheet **PawCare MASTER** → Ekstensi → Apps Script → tempel `backend-master/Master.gs` dan `appsscript.json`.
2. Script Properties: `MASTER_ADMIN_EMAIL`, `MASTER_ADMIN_PASSWORD`.
3. Jalankan `setupMaster()`. Dari log, **salin `SHARED_SECRET`** dan catat `WEBHOOK_TOKEN`.
4. Deploy → Web app (Execute as: Me, Access: Anyone). Catat URL master.

### 2. Setiap kota (ulangi 10×, satu akun Google per kota)

1. Login ke akun Google kota (mis. `pawcare.makassar@gmail.com`), buat spreadsheet **PawCare MKS**, tempel semua file `backend/` (atau pakai `tools/deploy-cities.sh`).
2. Deploy dulu sebagai Web app untuk mendapat URL kota.
3. Buka command center (`https://USERNAME.github.io/pawcare/#/master`) → **Kota & server → Tambah kota**: kode `MKS`, nama `Makassar`, URL Web app.
4. Kembali ke akun kota → Script Properties:

   | Properti | Nilai |
   |---|---|
   | `SHARD_CODE` | `MKS` (3 huruf, permanen) |
   | `CITY_NAME` | `Makassar` |
   | `MASTER_URL` | URL Web App master |
   | `SHARED_SECRET` | sama persis dengan master |
   | `ADMIN_EMAIL` / `ADMIN_PASSWORD` | admin kota (email harus unik nasional) |
   | `MAYAR_MODE` / `MAYAR_API_KEY` | akun Mayar yang sama untuk semua kota |

5. Jalankan `setup()`. Opsional: `seedDemo()` (akun demo diberi akhiran kota, mis. `owner.mks@demo.test`).
6. Buat versi baru deployment (Deploy → Manage deployments → Edit → New version).

Urutan penting: **kota harus didaftarkan di master sebelum `setup()`**, karena setup mendaftarkan email admin ke direktori master.

### 3. Frontend

Di `frontend/js/config.js` isi `MASTER_URL` dengan URL master (API_URL diabaikan). Push ke GitHub. Pengguna memilih kota saat daftar dan bisa berpindah kota jelajah di beranda.

### 4. Mayar

Satu akun Mayar untuk semua kota. Daftarkan webhook ke **master**: `URL_MASTER?token=WEBHOOK_TOKEN_MASTER`. Isi `MAYAR_API_KEY` yang sama di setiap kota (dipakai untuk membuat & memverifikasi tagihan).

### 5. Rilis berikutnya

```bash
./tools/deploy-cities.sh login DPS     # sekali per akun
./tools/deploy-cities.sh push          # kirim kode yang sama ke semua kota
```

Lalu buat versi deployment baru di tiap proyek. Skrip memakai folder kredensial terpisah per akun (`.clasp-homes/`). Jika clasp di komputer Anda tidak membaca folder itu, tempel file secara manual.

## Uji lokal

```bash
node tools/test-multicity.js             # 77 pemeriksaan lintas kota
MULTI=1 node tools/dev-server.js         # master + Denpasar + Makassar di http://localhost:8080
```

Akun: `owner.dps@demo.test`, `clinic.mks@demo.test`, `vet.mks@demo.test` (password `demo12345`); command center `#/master` dengan `pusat@pawcare.test` / `pusat12345`.

## Batas & risiko yang tetap ada

- **Kuota tetap per kota.** Kota besar (Jakarta, Surabaya) bisa melewati batas satu akun sendirian; pisahkan lagi (mis. JKT-Selatan, JKT-Barat) atau pindahkan kota itu ke database sungguhan lebih dulu.
- **Akun gmail.com pribadi:** kuota email 100/hari dan runtime trigger 90 menit/hari per akun ([kuota resmi](https://developers.google.com/apps-script/guides/services/quotas)). Ketentuan layanan Google juga lebih ketat untuk penggunaan bisnis di akun pribadi. Saat mulai menghasilkan, pindahkan ke Google Workspace (1 pengguna per kota); kodenya tidak berubah.
- **Simpan semua password akun kota & `SHARED_SECRET` di password manager perusahaan**, aktifkan verifikasi 2 langkah. Siapa pun yang memegang `SHARED_SECRET` bisa memalsukan token. Jika bocor, ganti di master & semua kota bersamaan (semua pengguna harus login ulang).
- **Kota yang offline** hanya memengaruhi layanan di kota itu dan pengguna yang kota asalnya di sana. Panggilan antar-kota yang gagal dicatat di `AuditLog` kota pengirim (`outbox_fail`) untuk ditindaklanjuti.
- Kuota voucher nasional dihitung per kota.
- Pengguna tidak bisa memindahkan kota asal sendiri; untuk saat ini, pindah kota asal dilakukan manual oleh admin.
