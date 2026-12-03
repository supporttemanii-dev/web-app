# Primajana — Super App

Satu akun, satu server, satu dashboard, satu webhook Mayar untuk seluruh layanan Primajana.

| Bagian | Alamat | Isi |
|---|---|---|
| Aplikasi utama | `/app/` | login terpadu, beranda semua layanan, toko & bundel, kelas (TKA, LPDP, SKD, Karier Dosen), order jasa, langganan saya, notifikasi |
| Dashboard admin | `/app/#/admin` | ringkasan bisnis, keuangan & laba bersih, buku besar & pengeluaran, transaksi, produk & pemetaan Mayar, order jasa, papan proyek (kanban), konten & kelas (CMS + AI), pengguna & peran, pengaturan & log webhook |
| Siap CPNS | `/siapcpns/` | tryout CAT, latihan harian, materi, SKB, Tryout Akbar, afiliasi |
| Mentoring | `/mentoring/` | konsultasi chat & video call (PWA) |
| Primajana Stats & Q | `/stats/`, `/q/` | analisis statistik & kualitatif |
| Primajana Tools | `/tools/` | 50+ kalkulator (langganan) |
| Halaman pemasaran | `/`, `/layanan/`, `/press/`, `/tka/`, `/karir-dosen/`, … | tombol beli/pesan langsung ke aplikasi |
| Server | `server/` | Google Apps Script + Google Spreadsheet (+ Drive untuk konten premium) |

**Mulai di sini:** [`docs/SETUP.md`](docs/SETUP.md) · Produk & Mayar: [`docs/PRODUK-MAYAR.md`](docs/PRODUK-MAYAR.md) · Arsitektur: [`docs/ARSITEKTUR.md`](docs/ARSITEKTUR.md)

## Folder

```
app/                 aplikasi utama & dashboard admin (ES modules, tanpa build)
assets/pj/           gaya bersama (token desain Siap CPNS), sesi terpadu, gerbang akses
server/              SATU proyek Apps Script (40 file .gs) + test/ (uji tanpa Google)
siapcpns/ mentoring/ stats/ q/ tools/   modul aplikasi
tka/ cpns-dosen/ karir-dosen/ layanan/ press/ …   halaman publik & preview gratis
scripts/             build_konten_premium.py, rewrite_order_links.py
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
