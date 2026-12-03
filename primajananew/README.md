# Primajana Super App

Satu akun, satu server, satu dashboard, satu webhook Mayar untuk seluruh layanan Primajana.

| Bagian | Alamat | Isi |
|---|---|---|
| Aplikasi utama | `/app/` | login terpadu, beranda berbentuk menu layanan (Layanan Jasa, Mentoring, Pusat Tes, Press, Stats, Q), toko & bundel, kelas (TKA, LPDP, SKD), order jasa, langganan saya, notifikasi |
| Dashboard admin | `/app/#/admin` | ringkasan bisnis, keuangan & laba bersih, buku besar & pengeluaran, transaksi, produk & pemetaan Mayar, order jasa, papan proyek (kanban), konten & kelas (CMS + AI), pengguna & peran, pengaturan & log webhook |
| Siap CPNS | `/siapcpns/` | tryout CAT, latihan harian, materi, SKB, Tryout Akbar, afiliasi |
| Mentoring | `/mentoring/` | konsultasi chat & video call (PWA) |
| Primajana Stats & Q | `/stats/`, `/q/` | analisis statistik & kualitatif |
| Beranda | `/` | langsung membuka aplikasi utama `/app/`; alamat lama yang sudah tidak ada juga diarahkan ke sana |
| Katalog buku Press | `/press/katalog.html` | daftar buku terbitan Primajana Press |
| Server | `server/` | Google Apps Script + Google Spreadsheet (+ Drive untuk konten premium) |

Mulai di [`docs/SETUP.md`](docs/SETUP.md). Produk dan Mayar ada di [`docs/PRODUK-MAYAR.md`](docs/PRODUK-MAYAR.md), arsitektur di [`docs/ARSITEKTUR.md`](docs/ARSITEKTUR.md).

## Folder

```
app/                 aplikasi utama & dashboard admin (ES modules, tanpa build)
assets/pj/           gaya bersama (token desain Siap CPNS), sesi terpadu
server/              SATU proyek Apps Script (40 file .gs) + test/ (uji tanpa Google)
siapcpns/ mentoring/ stats/ q/          modul aplikasi
press/               katalog buku terbitan
index.html, 404.html pengalih ke /app/
scripts/             build_konten_premium.py
docs/                panduan setup, katalog produk awal (produk-awal.csv), arsitektur
private/             (TIDAK di Git) sumber soal & materi berbayar + konten-premium.zip
```

## Uji di komputer

```bash
node server/test/run.js          # 32 skenario: login, pembayaran, webhook, membership & masa tenggang, bundel,
                                 # order jasa + kanban, mentoring, CMS, impor konten, Stats/Q, keuangan
node server/test/devserver.js    # situs + server tiruan → http://localhost:8787/__login?email=owner@primajana.com
```

## Keamanan

Jangan commit nilai rahasia (API key Mayar, token webhook, ID spreadsheet, service account). Semuanya di Apps Script → Script Properties. Folder `private/` berisi konten berbayar dan sudah diabaikan oleh `.gitignore`.
