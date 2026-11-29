/* paket-info.js — konten halaman paket layanan (beranda publik & detail paket).
 * Batas teknis (kuota, mode, fitur) diambil dari Core.PAKET agar selalu sama dengan yang ditegakkan server. */
const PAKET_INFO = {
  uji_coba: {
    ico: 'gift', warna: ['#0ea5e9', '#22d3ee'], label: 'Coba dulu',
    tagline: 'Rasakan seluruh alur SKM — dari form sampai laporan — tanpa biaya.',
    untuk: 'Puskesmas, klinik, atau RS yang ingin menilai aplikasi sebelum berlangganan.',
    fitur: ['Template SKM standar 9 unsur PermenPAN-RB 14/2017', 'Form builder + skip logic lengkap', 'Link, QR code, kiosk & mode enumerator', 'Dashboard IKM dengan n dan %', 'Laporan lengkap Bab I–V (PDF/Word/Excel)', 'Workspace proyek & tugas tim'],
    tidak: ['Maksimal 50 respons', 'Dashboard publik & embed website', 'Impor data dari platform lain'],
    kasus: [
      { judul: 'Puskesmas yang baru pertama kali melakukan SKM digital', isi: 'Kepala Puskesmas ingin memastikan petugas loket dan perawat mampu memakai survei di tablet sebelum mengajukan anggaran. Selama 30 hari tim mengisi 30–50 respons uji coba di ruang tunggu, lalu mencetak contoh laporan Bab I–V untuk rapat lokakarya mini.' },
      { judul: 'Tim mutu RS menyiapkan instrumen baru', isi: 'Komite mutu menyusun survei pengalaman pasien rawat inap dengan pertanyaan bercabang (mis. pertanyaan persalinan hanya muncul untuk pasien obstetri). Uji coba dipakai untuk memeriksa alur skip logic dan waktu pengisian bersama 10–20 pasien.' },
      { judul: 'Dinas Kesehatan menilai kelayakan platform', isi: 'Seksi Yankes mencoba satu Puskesmas percontohan untuk membandingkan dengan formulir kertas: berapa lama input, kualitas data, dan kecepatan laporan, sebelum memilih paket Wilayah.' }
    ],
    alur: ['Daftar sebagai Project Koordinator dan pilih paket Uji Coba', 'Admin CPHI menyetujui akun (biasanya < 1 hari kerja)', 'Buat proyek, pilih template SKM standar, aktifkan form', 'Sebar QR/link atau pasang kiosk; pantau dashboard', 'Unduh laporan contoh, lalu tingkatkan paket bila cocok'],
    faq: [['Apakah data uji coba hilang saat upgrade?', 'Tidak. Proyek dan respons tetap ada; kuota langsung mengikuti paket baru.'], ['Apa yang terjadi setelah 30 hari?', 'Proyek tetap bisa dibuka dan laporan tetap bisa diunduh, tetapi survei tidak lagi menerima respons baru sampai paket diperpanjang.']]
  },
  mandiri: {
    ico: 'tablet', warna: ['#0572b5', '#00b8e4'], label: 'Paling populer',
    tagline: 'Aplikasi & sistem lengkap — pengumpulan data dikelola sendiri oleh fasilitas.',
    untuk: 'Satu Puskesmas/klinik/RS yang punya petugas sendiri untuk menyebar survei.',
    fitur: ['Semua fitur Uji Coba tanpa batas respons', 'Template SKM standar + instrumen kustom', 'Pengisian mandiri via link, QR, WhatsApp & kiosk', 'Dashboard publik + kode embed untuk website', 'Laporan lengkap naratif dengan literatur ilmiah', 'Impor data lama dari Google Form/Kobo/Excel', '2 proyek per tahun (mis. semester I & II)'],
    tidak: ['Enumerator dari CPHI', 'Mode enumerator offline (wawancara oleh petugas)'],
    kasus: [
      { judul: 'SKM semesteran Puskesmas untuk akreditasi', isi: 'Puskesmas memasang tablet kiosk di ruang tunggu dan poster QR di 8 unit layanan. Pasien mengisi sendiri selepas dilayani. Setiap semester satu proyek baru dibuat; laporan Bab I–V lengkap dengan rencana tindak lanjut dilampirkan sebagai bukti elemen penilaian akreditasi.' },
      { judul: 'Klinik pratama memantau kepuasan bulanan', isi: 'Manajer klinik memantau IKM per bulan di dashboard, membandingkan unit pendaftaran, poli dan farmasi, lalu membagikan dashboard publik di website klinik sebagai bentuk transparansi layanan.' },
      { judul: 'RS memindahkan data survei lama', isi: 'Data SKM tahun lalu dari Google Form diimpor dari Excel sehingga tren dua tahun terlihat di satu dashboard, tanpa perlu input ulang.' }
    ],
    alur: ['Pesan paket & aktivasi akun Koordinator', 'Buat proyek, masukkan unit layanan', 'Aktifkan template SKM standar', 'Sebar QR/link, pasang kiosk', 'Validasi data, unduh laporan lengkap, publikasikan IKM'],
    faq: [['Apakah petugas kami boleh membantu pasien lansia mengisi?', 'Boleh, petugas dapat mendampingi pengisian di kiosk atau ponsel pasien. Mode enumerator offline (wawancara terstruktur di lapangan) tersedia di paket Enumerator ke atas.'], ['Berapa orang yang bisa bergabung di proyek?', 'Tidak dibatasi. Koordinator dapat mengundang Data Manager dan Pengamat (mis. Kepala Puskesmas).']]
  },
  enumerator: {
    ico: 'team', warna: ['#7c3aed', '#a78bfa'], label: 'Data independen',
    tagline: 'Survei dikerjakan enumerator terlatih CPHI — hasil independen, siap dilaporkan.',
    untuk: 'Fasilitas yang membutuhkan survei pihak ketiga, sampel representatif, atau tidak punya tenaga untuk mengumpulkan data.',
    fitur: ['Semua fitur paket Mandiri', 'Enumerator terlatih PUI-PT CPHI Universitas Udayana', 'Perhitungan sampel Krejcie & Morgan per unit', 'Wawancara terstruktur dengan mode offline + GPS', 'Kontrol kualitas & validasi data oleh tim CPHI', 'Laporan lengkap + paparan hasil kepada manajemen', 'Workspace proyek bersama tim CPHI (tugas & progres)'],
    tidak: [],
    kasus: [
      { judul: 'RSUD menyiapkan survei untuk survei akreditasi KARS', isi: 'Komite mutu membutuhkan data independen agar tidak bias petugas. Enumerator CPHI mewawancarai ±380 pasien di rawat jalan, rawat inap dan IGD selama 3 minggu. Koordinator RS memantau progres harian lewat papan tugas dan dashboard, lalu menerima laporan naratif lengkap dan sesi paparan.' },
      { judul: 'Puskesmas dengan wilayah luas dan pasien lansia', isi: 'Banyak responden tidak memakai ponsel pintar. Enumerator mewawancarai langsung, termasuk di Posyandu Lansia, dengan aplikasi yang tetap berjalan tanpa sinyal; data terkirim otomatis saat kembali online.' },
      { judul: 'Survei tematik dengan skip logic kompleks', isi: 'Survei pengalaman pasien KIA: pertanyaan kehamilan, usia kehamilan (dihitung otomatis dari HPHT) dan ANC hanya muncul untuk ibu yang relevan. Enumerator memastikan setiap cabang terisi benar.' }
    ],
    alur: ['Konsultasi kebutuhan & penetapan sampel', 'CPHI menyusun/menyesuaikan instrumen bersama fasilitas', 'Pelatihan & uji coba enumerator', 'Pengumpulan data; progres dipantau di workspace proyek', 'Validasi, analisis, laporan lengkap & paparan hasil'],
    faq: [['Harga per survei mencakup apa?', 'Aplikasi selama periode survei, enumerator untuk satu fasilitas dengan sampel standar, analisis, dan laporan. Fasilitas di luar Bali atau sampel besar dihitung menyesuaikan.'], ['Apakah fasilitas tetap memiliki datanya?', 'Ya. Data berada di proyek milik fasilitas dan dapat diekspor kapan saja.']]
  },
  wilayah: {
    ico: 'map', warna: ['#059669', '#34d399'], label: 'Untuk Dinkes',
    tagline: 'Satu dashboard untuk seluruh Puskesmas dan RS di kabupaten/kota.',
    untuk: 'Dinas Kesehatan kabupaten/kota atau provinsi yang mengoordinasikan SKM banyak fasilitas.',
    fitur: ['Hingga 30 fasilitas per proyek, 10 proyek per tahun', 'Perbandingan IKM antar Puskesmas & unit layanan', 'Setiap Puskesmas bisa menjadi anggota dengan akses fasilitasnya sendiri', 'Laporan agregat Dinas + laporan per fasilitas', 'Dashboard publik wilayah untuk website Pemda', 'Pelatihan admin & pendampingan teknis', 'Opsi tambahan enumerator CPHI per fasilitas'],
    tidak: [],
    kasus: [
      { judul: 'SKM serentak 24 Puskesmas', isi: 'Dinkes membuat satu proyek "SKM Puskesmas 2027" dengan instrumen standar yang sama. Setiap kepala Puskesmas diundang sebagai Data Manager dengan akses fasilitasnya. Dinkes melihat peringkat IKM, unsur terlemah per Puskesmas, dan menerbitkan laporan agregat untuk Bupati.' },
      { judul: 'Pembinaan berbasis data', isi: 'Seksi Yankes memakai papan Kanban untuk memantau tahap tiap Puskesmas (pengumpulan, analisis, pelaporan) dan memberi tugas pembinaan pada Puskesmas dengan mutu C/D.' },
      { judul: 'Survei tematik lintas program', isi: 'Selain SKM, proyek terpisah dipakai untuk survei kepuasan layanan imunisasi atau PTM, masing-masing dengan tim dan tingkat akses berbeda.' }
    ],
    alur: ['Kick-off & pelatihan admin Dinkes', 'Impor daftar fasilitas & unit', 'Undang koordinator tiap Puskesmas', 'Pengumpulan data serentak, monitoring per tahap', 'Laporan agregat wilayah & per fasilitas, publikasi'],
    faq: [['Apakah Puskesmas bisa melihat data Puskesmas lain?', 'Tidak, kecuali Dinkes memberinya peran Pengamat. Akses data diatur per anggota dan per fasilitas.'], ['Bisa lebih dari 30 fasilitas?', 'Bisa, kuota dapat ditambah atau gunakan paket Enterprise.']]
  },
  enterprise: {
    ico: 'shield', warna: ['#0f172a', '#334155'], label: 'Kustom',
    tagline: 'Instalasi khusus, integrasi sistem, dan kuota tanpa batas.',
    untuk: 'Provinsi, jejaring RS, BPJS/asuransi, atau lembaga yang memerlukan kebutuhan khusus.',
    fitur: ['Proyek, fasilitas & respons tanpa batas', 'Backend di Google Workspace milik instansi sendiri', 'Branding (logo, warna, domain) instansi', 'Integrasi SIMRS/SIKDA/API & SSO (opsional)', 'Instrumen riset & analisis lanjutan oleh CPHI', 'SLA dukungan & pelatihan berkala'],
    tidak: [],
    kasus: [
      { judul: 'Survei kepuasan tingkat provinsi', isi: 'Dinkes Provinsi menjalankan SKM untuk ratusan fasilitas dengan proyek per kabupaten, sementara provinsi melihat gambaran besar dan tren tahunan.' },
      { judul: 'Jejaring rumah sakit swasta', isi: 'Grup RS memakai satu instalasi dengan branding sendiri; tiap RS menjadi proyek, manajemen pusat sebagai pengamat lintas proyek.' },
      { judul: 'Riset layanan kesehatan', isi: 'Peneliti memakai form builder dengan skip logic, kolom hitung, dan piping untuk survei pengalaman pasien berskala besar, dengan data tersimpan di Drive institusi.' }
    ],
    alur: ['Diskusi kebutuhan', 'Proposal teknis & penawaran', 'Instalasi & konfigurasi', 'Pelatihan', 'Operasional dengan dukungan berkala'],
    faq: [['Apakah bisa dipasang di akun Google instansi kami?', 'Bisa. Kode sumber dan backend Apps Script dipasang di akun instansi sehingga data sepenuhnya milik Anda.']]
  }
};
const PAKET_URUT = ['uji_coba', 'mandiri', 'enumerator', 'wilayah', 'enterprise'];
function hargaPaket(p) {
  if (p.harga === null) return 'Hubungi kami';
  if (!p.harga) return 'Gratis';
  return 'Rp' + (p.harga >= 1e6 ? (p.harga / 1e6).toLocaleString('id-ID') + ' jt' : p.harga.toLocaleString('id-ID'));
}
