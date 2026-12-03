# Panduan setup server & deploy

Waktu yang dibutuhkan ±45 menit. Versi lengkap bergambar langkah demi langkah ada di dokumen *Pedoman Pemasangan Server PawCare v1.4*. Yang Anda perlukan: akun Google, akun GitHub, dan akun Mayar (untuk pembayaran sungguhan).

Ada tiga bagian: **(A)** backend di Google Sheets + Apps Script, **(B)** frontend di GitHub Pages, **(C)** pembayaran Mayar.

---

## A. Backend: Google Sheets + Apps Script

### A1. Buat spreadsheet & proyek Apps Script

1. Buka <https://sheets.new> → beri nama **PawCare Database**.
2. Menu **Ekstensi → Apps Script**. Editor Apps Script terbuka (proyek ini "terikat" ke spreadsheet tadi).
3. Pasang kode, pilih **satu** cara:
   - **Satu file (tercepat):** salin seluruh isi `dist/PawCare-Backend.gs` dan tempel menggantikan isi `Code.gs`.
   - **Per file:** hapus `Code.gs`, lalu untuk setiap file di `backend/` (`00_Config.gs` … `20_Setup.gs`, 17 file) klik **+ → Script**, beri nama sama (tanpa `.gs`), tempel isinya.
4. Jangan mencampur kedua cara dalam satu proyek (fungsi akan terdefinisi dua kali).
5. Klik ikon roda gigi **Project Settings** → centang **Show "appsscript.json" manifest file in editor** → buka `appsscript.json` dan ganti isinya dengan `backend/appsscript.json`.

> **Alternatif lebih cepat (clasp):** `npm i -g @google/clasp`, `clasp login`, salin `backend/.clasp.json.example` menjadi `backend/.clasp.json`, isi `scriptId` (Project Settings → Script ID), lalu `cd backend && clasp push`.

### A2. Isi Script Properties

**Project Settings → Script Properties → Add script property**:

| Properti | Nilai | Keterangan |
|---|---|---|
| `ADMIN_EMAIL` | email admin Anda | akun admin pertama |
| `ADMIN_PASSWORD` | password min. 8 karakter | dihapus otomatis setelah setup |
| `MAYAR_MODE` | `mock` | mulai dengan mock, nanti `sandbox` lalu `live` |
| `MAYAR_API_KEY` | (kosongkan dulu) | diisi di langkah C |

`SPREADSHEET_ID`, `DRIVE_FOLDER_ID`, dan `WEBHOOK_TOKEN` dibuat otomatis oleh `setup()`.

### A3. Jalankan setup

1. Di editor, pilih fungsi **`setup`** pada dropdown → **Run**.
2. Izinkan akses (Google akan memperingatkan "app isn't verified" karena ini skrip milik Anda sendiri → **Advanced → Go to … (unsafe) → Allow**).
3. Buka **Execution log**: catat URL spreadsheet dan `WEBHOOK_TOKEN`.
4. (Opsional, disarankan untuk uji coba) jalankan **`seedDemo`** untuk data contoh: 8 mitra demo terverifikasi (termasuk `vet2@demo.test` untuk uji dispatch 30 detik), layanan, jadwal 14 hari, produk, artikel, voucher `PAWBARU`. Semua akun demo berpassword `demo12345`.

Spreadsheet kini berisi 37 sheet (Users, Pets, MedicalRecords, Bookings, Payments, Ledger, …). **Jangan ubah urutan atau nama kolom baris pertama.** Menambah kolom baru aman: jalankan `setup()` lagi setelah memperbarui `00_Config.gs`.

### A4. Deploy sebagai Web App

1. **Deploy → New deployment → ⚙ Select type → Web app**.
2. Description: `v1`, **Execute as: Me**, **Who has access: Anyone**.
3. **Deploy** → salin **Web app URL** (berakhiran `/exec`). Ini adalah `API_URL`.
4. Uji di browser: membuka URL itu harus menampilkan `{"ok":true,"data":{"app":"PawCare API",...}}`.

> Setiap mengubah kode backend: **Deploy → Manage deployments → ✎ Edit → Version: New version → Deploy**. URL tetap sama.

### A5. Trigger otomatis

`setup()` sudah memasang dua trigger (cek di menu **Triggers** ⏰):

- `reconcilePayments` tiap 10 menit: memverifikasi tagihan tertunda ke Mayar & membatalkan yang kedaluwarsa (melepas kuota jadwal/stok).
- `dailyJobs` tiap hari pukul 06.00: pengingat vaksin/kontrol/grooming (notifikasi + email), pengingat H-1 booking, auto-selesai pesanan 7 hari, langganan pakan otomatis.

---

## B. Frontend: GitHub Pages

Jika repo sudah di-push dan GitHub Pages aktif (lihat README), aplikasi sudah berjalan dalam mode demo. Untuk menyambungkannya ke backend:

1. Edit `js/config.js` → isi `API_URL` dengan Web app URL dari A4 (biarkan `MASTER_URL` kosong). Konfigurasi bawaan sudah untuk **Bali**: `REGIONS` berisi 9 kabupaten/kota dan `RABIES_ENDEMIC: true`.
2. Commit & push. GitHub Pages (Deploy from a branch → `main` / root) memperbarui situs dalam ±1 menit. Mode demo otomatis nonaktif begitu `API_URL` terisi.
3. Masuk sebagai admin → **Lainnya → Pengaturan** → isi `frontendUrl` dengan URL GitHub Pages (wajib, untuk redirect setelah bayar).
4. Setelah update besar, pengguna yang sudah memasang aplikasi mungkin perlu menutup & membuka ulang aplikasi agar service worker memuat versi baru (versi cache diatur di `sw.js`).

**Memasang di HP:** buka URL di Chrome Android → menu ⋮ → *Tambahkan ke layar utama*. iPhone: Safari → Bagikan → *Tambah ke Layar Utama*.

> Repo boleh public karena **tidak ada rahasia di dalamnya**: API key Mayar dan token webhook hanya di Script Properties. Spreadsheet & folder Drive tetap privat. Jangan pernah commit API key.

**Domain sendiri (opsional):** Settings → Pages → Custom domain, lalu tambahkan CNAME di DNS domain Anda.

---

## C. Pembayaran Mayar

### C1. Uji dengan sandbox

1. Buat akun uji di dashboard sandbox Mayar (dokumentasi webhook Mayar menyebut <https://web.mayar.io> untuk pengujian).
2. **Integration → API Key** → salin API key sandbox.
3. Script Properties: `MAYAR_MODE` = `sandbox`, `MAYAR_API_KEY` = key sandbox.
4. Server memakai `https://api.mayar.io/hl/v1` untuk sandbox (alamat sandbox di dokumentasi *Create Invoice* Mayar). Bila dashboard Mayar Anda menyebut alamat lain, set `MAYAR_BASE_URL`.
5. **Integration → Webhook** → URL webhook: `WEB_APP_URL?token=WEBHOOK_TOKEN` (token dari log setup). Simpan, lalu klik *Test*.
6. Mengubah Script Properties **tidak** perlu deploy ulang; nilainya dibaca saat runtime.

> **Penting (Mayar hanya 1 URL webhook per akun):** setelah URL webhook didaftarkan, jangan membuat *New deployment*. Setiap update kode gunakan *Manage deployments → Edit → New version*, agar URL Web App tidak berubah.

### C2. Live

1. Lengkapi verifikasi akun Mayar produksi di <https://web.mayar.id>.
2. `MAYAR_MODE` = `live`, `MAYAR_API_KEY` = key produksi, hapus `MAYAR_BASE_URL` (default `https://api.mayar.id/hl/v1`).
3. Daftarkan webhook produksi dengan URL yang sama.

### Cara kerja & keamanan

- Setiap transaksi membuat **invoice Mayar** (`/invoice/create`) dengan `extraData.idProd` = ID pembayaran internal; pelanggan diarahkan ke halaman checkout Mayar (QRIS, VA, e-wallet, kartu sesuai pengaturan akun Mayar).
- Dokumentasi Mayar tidak menyebut tanda tangan webhook. Karena itu backend **tidak pernah mempercayai isi webhook**: webhook hanya memicu pengecekan ulang status invoice ke API Mayar (`GET /invoice/{id}`). Token di URL webhook menyaring permintaan palsu.
- Tiga jalur konfirmasi yang saling menguatkan: webhook, tombol *Cek status* di halaman kembali, dan trigger 10 menitan. Penandaan lunas idempoten (aman bila terpanggil berkali-kali).
- **Escrow internal:** uang masuk ke akun Mayar platform. Bagian mitra tercatat di sheet `Ledger` sebagai *ditahan* → *tersedia* setelah layanan selesai → mitra mengajukan pencairan → admin mentransfer (manual atau fitur disbursement Mayar) dan menandai *cair*.
- **Refund:** dilakukan admin di dashboard Mayar, lalu ditandai di Admin → Keuangan → Komplain & refund.

---

## D. Uji lokal tanpa akun Google

```bash
node tools/test-backend.js     # 212 pemeriksaan end-to-end backend (emulator Apps Script)
node tools/dev-server.js       # aplikasi lengkap di http://localhost:8080 dengan data demo
node tools/build-demo.js       # wajib setelah mengubah backend/: perbarui mode demo (js/demo/backend.js)
```

Akun dev: `owner@demo.test`, `vet@demo.test`, `clinic@demo.test`, `groomer@demo.test`, `shop@demo.test`, `lab@demo.test` (password `demo12345`), `admin@pawcare.test` (`admin12345`).

---

## E. Batas arsitektur Sheets + Apps Script (wajib dibaca)

Arsitektur ini murah dan cepat untuk **pilot satu kota**, bukan untuk skala nasional. Batas resmi Google ([sumber](https://developers.google.com/apps-script/guides/services/quotas)):

| Batas | Akun gmail.com | Google Workspace |
|---|---|---|
| Eksekusi bersamaan per pengguna | 30 | 30 |
| Runtime trigger per hari | 90 menit | 6 jam |
| Email per hari | 100 penerima | 1.500 penerima |
| UrlFetch (panggilan Mayar) per hari | 20.000 | 100.000 |
| Durasi satu eksekusi | 6 menit | 6 menit |

Konsekuensi praktis:

- Web app berjalan sebagai akun Anda, jadi **semua pengguna berbagi batas 30 eksekusi bersamaan**. Semua penulisan juga diantrekan lewat satu kunci (LockService) agar kuota jadwal & stok tidak bentrok. Respons umumnya 1–3 detik.
- Chat memakai *polling* tiap 4 detik. Sepuluh sesi chat aktif ≈ 150 permintaan/menit.
- Spreadsheet maksimal 10 juta sel. Tabel `Messages`, `Notifications`, dan `AuditLog` paling cepat membesar; arsipkan berkala.
- **Gunakan akun Google Workspace** (bukan gmail.com) untuk produksi: kuota lebih besar dan data bisnis tidak tercampur akun pribadi.

**Kapan pindah?** Saat mendekati ~500 transaksi/hari, >20 chat bersamaan, atau respons rata-rata >3 detik. Jalur migrasi paling mulus: pindahkan backend ke Firebase/Supabase + Cloud Functions. Bentuk API (`action` + `data`) sengaja dibuat generik sehingga frontend cukup mengganti `API_URL`.

---

## F. Sebelum peluncuran publik

- [ ] Tinjau jadwal vaksin/obat parasit bawaan (`generateReminders_` di `10_Pets.gs`) bersama dokter hewan penasihat.
- [ ] Tinjau daftar obat berbahaya per spesies (`drugWarnings_`) dan kata kunci triase (`TRIAGE_RULES`).
- [ ] Konsultasikan dengan konsultan hukum: SOP telekonsultasi dokter hewan, penjualan obat keras hewan, Kebijakan Privasi & S&K (templat di `#/privacy`), pendaftaran PSE.
- [ ] Cocokkan syarat registrasi mitra (`PARTNER_REQS` di `06_Legal.gs`) dengan DPMPTSP & Dinas Peternakan dan Kesehatan Hewan tiap kabupaten/kota di Bali; tambahkan syarat daerah bila ada.
- [ ] Tetapkan petugas verifikasi mitra: cek SIP DRH ke penerbit, NIB di oss.go.id, nama rekening = nama legal. Dokumen tersimpan privat di Drive dan hanya terbuka untuk admin.
- [ ] Atur di sheet **Settings**: `dispatch_seconds` (bawaan 30 detik), `consult_any_price` (tarif “dokter mana saja”), `id_qr_minutes` (masa berlaku QR layanan kartu ID, bawaan 10 menit).
- [ ] Gunakan akun Google Workspace & aktifkan 2FA pada akun Google dan Mayar.
- [ ] Ganti password admin setelah setup; simpan spreadsheet hanya di akun bisnis.
- [ ] Backup: **File → Make a copy** spreadsheet mingguan, atau jadwalkan ekspor.

## G. Memperbarui versi

Setelah menyalin file `backend/*.gs` versi baru ke proyek Apps Script, jalankan **`setup`** sekali lagi: kolom & sheet baru (mis. `AccessRequests`, kolom data legal mitra, kolom dispatch konsultasi) ditambahkan tanpa menghapus data. Lalu **Deploy → Manage deployments → Edit → Version: New version** (jangan "New deployment", agar URL tetap sama). Nomor ID hewan lama (8 karakter) tetap bisa dicari; `setup` otomatis memberi nomor 14 digit ke semua hewan lama dan melengkapi kolom mitra lama. Pengguna mode demo yang pernah membuka versi lama juga dimigrasi otomatis di browser. Mitra lama berstatus terverifikasi tetap aktif, tetapi dianjurkan melengkapi data legal lewat menu **Data legal & verifikasi**.
