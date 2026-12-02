/**
 * Konfigurasi frontend. Ganti API_URL dengan URL Web App Apps Script Anda
 * (Deploy → Manage deployments → Web app URL, berakhiran /exec).
 */
window.PAWCARE_CONFIG = {
  // MODE MULTI-KOTA: isi MASTER_URL dengan URL Web App proyek master. API_URL tidak dipakai.
  MASTER_URL: '',
  // MODE SATU SERVER: kosongkan MASTER_URL dan isi API_URL.
  API_URL: 'https://script.google.com/macros/s/GANTI_DENGAN_DEPLOYMENT_ID/exec',
  APP_NAME: 'PawCare',
  DEFAULT_CITY: 'Denpasar',
  // Wilayah layanan (mode satu server). Kolom "Kota" di aplikasi menjadi pilihan dari daftar ini.
  REGION_NAME: 'Bali',
  REGIONS: ['Denpasar', 'Badung', 'Gianyar', 'Tabanan', 'Buleleng', 'Karangasem', 'Bangli', 'Klungkung', 'Jembrana'],
  // Bali daerah endemis rabies: tampilkan pengingat & peringatan rabies lebih menonjol.
  RABIES_ENDEMIC: true
};
