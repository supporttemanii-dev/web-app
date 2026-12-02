/**
 * Konfigurasi frontend.
 *
 * MODE DEMO (bawaan): biarkan API_URL dan MASTER_URL kosong. Aplikasi langsung berjalan,
 * backend dijalankan di browser dan data disimpan di perangkat pengguna. Cocok untuk mencoba & presentasi.
 *
 * MODE PRODUKSI: isi API_URL dengan URL Web App Apps Script (berakhiran /exec). Lihat docs/SETUP.md.
 */
window.PAWCARE_CONFIG = {
  // MODE MULTI-KOTA: isi MASTER_URL dengan URL Web App proyek master. API_URL tidak dipakai.
  MASTER_URL: '',
  // MODE SATU SERVER: kosongkan MASTER_URL dan isi API_URL.
  API_URL: '',
  APP_NAME: 'PawCare',
  DEFAULT_CITY: 'Denpasar',
  // Wilayah layanan (mode satu server). Kolom "Kota" di aplikasi menjadi pilihan dari daftar ini.
  REGION_NAME: 'Bali',
  REGIONS: ['Denpasar', 'Badung', 'Gianyar', 'Tabanan', 'Buleleng', 'Karangasem', 'Bangli', 'Klungkung', 'Jembrana'],
  // Bali daerah endemis rabies: tampilkan pengingat & peringatan rabies lebih menonjol.
  RABIES_ENDEMIC: true
};
