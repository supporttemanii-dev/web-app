/**
 * REGISTRASI MITRA: syarat per jenis mitra + dasar hukum, onboarding bertahap, verifikasi admin per dokumen.
 * Satu mitra boleh punya beberapa jenis (mis. dokter hewan + groomer); syaratnya digabung.
 *
 * Ringkasan dasar hukum di bawah disusun dari peraturan yang berlaku per Desember 2026 dan BUKAN nasihat hukum.
 * Pastikan ke DPMPTSP / Dinas Peternakan & Kesehatan Hewan kabupaten/kota setempat sebelum peluncuran.
 */

var LEGAL_BASIS = {
  uu_pkh: { title: 'UU 18/2009 jo. UU 41/2014 jo. UU 6/2023', text: 'Undang-Undang Peternakan dan Kesehatan Hewan sebagaimana diubah UU Cipta Kerja: usaha pelayanan kesehatan hewan wajib memiliki Perizinan Berusaha (Pasal 69, sebagaimana diubah).' },
  permentan3_2019: { title: 'Permentan 3/2019', text: 'Pelayanan Jasa Medik Veteriner: praktik dokter hewan dibuktikan dengan Surat Izin Praktik Dokter Hewan (SIP DRH); klinik hewan adalah tempat usaha yang memiliki dokter hewan praktik dan fasilitas penanganan hewan.' },
  permentan15_2021: { title: 'Permentan 15/2021', text: 'Standar kegiatan usaha sektor pertanian: ambulatori, klinik hewan, dan rumah sakit hewan mensyaratkan SIP DRH dan NIB; klinik/RS hewan juga akta pendirian (badan usaha) dan bukti kepemilikan/sewa tempat.' },
  pp28_2025: { title: 'PP 28/2025', text: 'Penyelenggaraan Perizinan Berusaha Berbasis Risiko (menggantikan PP 5/2021): pelaku usaha wajib memiliki Perizinan Berusaha melalui sistem OSS; NIB adalah identitas berusaha.' },
  kbli: { title: 'KBLI 2025 (OSS)', text: '75001 praktik mandiri tenaga kesehatan hewan; 75002 pengelolaan sarana kesehatan hewan (klinik, RS, laboratorium hewan) yang mensyaratkan surat keterangan pemenuhan persyaratan teknis dari Dinas/Pejabat Otoritas Veteriner; 47751 perdagangan eceran hewan kesayangan; jasa pemeliharaan hewan kesayangan tanpa perawatan kesehatan (grooming, penitipan) di subgolongan 9690.' },
  obat_hewan: { title: 'Permentan 18/2009 & 14/2017', text: 'Izin usaha obat hewan untuk depo/toko diberikan bupati/wali kota; depo wajib punya penanggung jawab teknis (dokter hewan/apoteker). Obat keras hewan hanya dapat diperoleh dengan resep dokter hewan.' },
  pmse: { title: 'PP 80/2019 Pasal 9', text: 'Perdagangan Melalui Sistem Elektronik: para pihak wajib menyampaikan identitas subjek hukum yang jelas, benar, dan didukung data atau dokumen yang sah.' },
  pajak: { title: 'UU HPP & PMK 112/2022', text: 'NIK berfungsi sebagai NPWP bagi wajib pajak orang pribadi penduduk Indonesia; badan usaha memakai NPWP 16 digit.' },
  pdp: { title: 'UU 27/2022', text: 'Pelindungan Data Pribadi: identitas, dokumen, dan rekening mitra diproses atas persetujuan, hanya untuk verifikasi, pembayaran, dan kewajiban hukum, serta disimpan dengan pengamanan.' },
  platform: { title: 'Kebijakan platform', text: 'Persyaratan tambahan dari PawCare untuk mencegah penipuan dan memastikan dana mitra ditransfer ke pemilik sah.' }
};

/** Jenis mitra. 'pharmacy' = depo/toko obat hewan (terpisah dari pet shop karena izinnya berbeda). */
var PARTNER_TYPE_INFO = {
  vet: { label: 'Dokter hewan (praktik mandiri / konsultasi online)', short: 'Dokter hewan', icon: 'chat', kbli: '75001', medic: true },
  clinic: { label: 'Klinik / Rumah Sakit Hewan', short: 'Klinik / RS hewan', icon: 'cal', kbli: '75002', medic: true },
  groomer: { label: 'Groomer (salon / panggilan)', short: 'Groomer', icon: 'scissors', kbli: '9690' },
  hotel: { label: 'Pet hotel / penitipan / pet sitter', short: 'Pet hotel', icon: 'bed', kbli: '9690' },
  shop: { label: 'Pet shop & pakan', short: 'Pet shop', icon: 'bag', kbli: '47751' },
  pharmacy: { label: 'Depo / toko obat hewan', short: 'Obat hewan', icon: 'doc', kbli: '' },
  lab: { label: 'Laboratorium veteriner', short: 'Lab veteriner', icon: 'flask', kbli: '75002' }
};

/**
 * Daftar syarat. types: berlaku untuk jenis mana (kosong = semua). when: 'badan' = hanya bila berbentuk badan usaha.
 * type: text|digits|date|file|select|textarea|check. file → disimpan privat di Drive, hanya admin & pemilik.
 */
var PARTNER_REQS = [
  // Profil
  { key: 'photo', step: 'profil', label: 'Foto profil / logo (wajah jelas atau logo usaha)', type: 'image', required: true, basis: 'platform', public: true },
  { key: 'businessForm', step: 'profil', label: 'Bentuk usaha', type: 'select', options: [['perorangan', 'Perorangan'], ['badan', 'Badan usaha (CV/PT/koperasi/firma)']], required: true, basis: 'pmse' },
  { key: 'legalName', step: 'profil', label: 'Nama sesuai KTP (perorangan) / nama badan usaha sesuai akta', type: 'text', required: true, basis: 'pmse' },

  // Identitas penanggung jawab (semua)
  { key: 'nik', step: 'identitas', label: 'NIK penanggung jawab (16 digit)', type: 'digits', len: 16, required: true, basis: 'pmse' },
  { key: 'ktpFile', step: 'identitas', label: 'Foto e-KTP penanggung jawab', type: 'file', required: true, basis: 'pmse' },
  { key: 'selfieFile', step: 'identitas', label: 'Swafoto memegang e-KTP', type: 'image', required: true, basis: 'platform', help: 'Mencegah penggunaan identitas orang lain.' },
  { key: 'aktaFile', step: 'identitas', label: 'Akta pendirian & SK Kemenkumham badan usaha', type: 'file', required: true, when: 'badan', basis: 'permentan15_2021' },

  // Perizinan berusaha
  { key: 'nib', step: 'legal', label: 'Nomor Induk Berusaha (NIB, 13 digit) dari OSS', type: 'digits', len: 13, required: true, types: ['clinic', 'groomer', 'hotel', 'shop', 'pharmacy', 'lab'], basis: 'pp28_2025', help: 'Daftar gratis di oss.go.id. Usaha mikro perorangan juga mendapat NIB.' },
  { key: 'nibOptional', step: 'legal', label: 'NIB praktik mandiri (bila sudah ada)', type: 'digits', len: 13, required: false, types: ['vet'], basis: 'pp28_2025' },
  { key: 'kbli', step: 'legal', label: 'Kode KBLI yang tercantum di NIB', type: 'text', required: true, types: ['clinic', 'groomer', 'hotel', 'shop', 'pharmacy', 'lab'], basis: 'kbli', help: 'Contoh: 75002 klinik/lab hewan, 47751 pet shop.' },
  { key: 'nibFile', step: 'legal', label: 'Dokumen NIB / Perizinan Berusaha dari OSS', type: 'file', required: true, types: ['clinic', 'groomer', 'hotel', 'shop', 'pharmacy', 'lab'], basis: 'pp28_2025' },

  // Dokter hewan
  { key: 'diplomaFile', step: 'legal', label: 'Ijazah dokter hewan (drh.)', type: 'file', required: true, types: ['vet'], basis: 'uu_pkh' },
  { key: 'sipNo', step: 'legal', label: 'Nomor SIP DRH', type: 'text', required: true, types: ['vet', 'clinic', 'lab'], basis: 'permentan3_2019', help: 'Untuk klinik/lab: SIP DRH dokter hewan penanggung jawab.' },
  { key: 'sipExpiry', step: 'legal', label: 'SIP DRH berlaku sampai', type: 'date', required: true, types: ['vet', 'clinic', 'lab'], basis: 'permentan3_2019', help: 'Pengingat otomatis dikirim 30 hari sebelum habis.' },
  { key: 'sipFile', step: 'legal', label: 'Dokumen SIP DRH', type: 'file', required: true, types: ['vet', 'clinic', 'lab'], basis: 'permentan3_2019' },
  { key: 'vetInCharge', step: 'legal', label: 'Nama dokter hewan penanggung jawab', type: 'text', required: true, types: ['clinic', 'lab'], basis: 'permentan3_2019' },
  { key: 'pdhiFile', step: 'legal', label: 'Kartu anggota PDHI / sertifikat kompetensi (bila ada)', type: 'file', required: false, types: ['vet'], basis: 'uu_pkh' },

  // Sarana kesehatan hewan (klinik, lab)
  { key: 'techCertFile', step: 'legal', label: 'Surat keterangan pemenuhan persyaratan teknis dari Dinas / Pejabat Otoritas Veteriner', type: 'file', required: true, types: ['clinic', 'lab'], basis: 'kbli' },
  { key: 'premisesFile', step: 'legal', label: 'Bukti kepemilikan / sewa tempat usaha', type: 'file', required: true, types: ['clinic', 'lab', 'hotel', 'pharmacy'], basis: 'permentan15_2021' },
  { key: 'labAccreditFile', step: 'legal', label: 'Sertifikat akreditasi KAN ISO/IEC 17025 (bila ada)', type: 'file', required: false, types: ['lab'], basis: 'platform' },

  // Obat hewan
  { key: 'drugPermitNo', step: 'legal', label: 'Nomor izin usaha obat hewan (depo/toko)', type: 'text', required: true, types: ['pharmacy'], basis: 'obat_hewan' },
  { key: 'drugPermitFile', step: 'legal', label: 'Dokumen izin usaha obat hewan', type: 'file', required: true, types: ['pharmacy'], basis: 'obat_hewan' },
  { key: 'pharmacistName', step: 'legal', label: 'Penanggung jawab teknis (dokter hewan / apoteker)', type: 'text', required: true, types: ['pharmacy'], basis: 'obat_hewan' },
  { key: 'pharmacistFile', step: 'legal', label: 'Surat penunjukan / izin penanggung jawab teknis', type: 'file', required: true, types: ['pharmacy'], basis: 'obat_hewan' },

  // Jasa non-medis
  { key: 'skillCertFile', step: 'legal', label: 'Sertifikat pelatihan grooming / animal handling (bila ada)', type: 'file', required: false, types: ['groomer', 'hotel'], basis: 'platform' },

  // Tempat usaha (semua kecuali dokter online murni)
  { key: 'placePhoto', step: 'legal', label: 'Foto tempat usaha / praktik (tampak depan)', type: 'image', required: true, types: ['clinic', 'groomer', 'hotel', 'shop', 'pharmacy', 'lab'], basis: 'platform' },

  // Keuangan
  { key: 'npwp', step: 'keuangan', label: 'NPWP (orang pribadi: NIK 16 digit; badan usaha: NPWP 16 digit)', type: 'digits', len: 16, required: true, basis: 'pajak' },
  { key: 'npwpFile', step: 'keuangan', label: 'Kartu / surat keterangan NPWP badan usaha', type: 'file', required: true, when: 'badan', basis: 'pajak' },
  { key: 'bankName', step: 'keuangan', label: 'Bank', type: 'select', options: ['BCA', 'BRI', 'BNI', 'Mandiri', 'BSI', 'BPD Bali', 'CIMB Niaga', 'Permata', 'Danamon', 'BTN', 'Jago', 'SeaBank', 'Lainnya'], required: true, basis: 'platform' },
  { key: 'bankAccount', step: 'keuangan', label: 'Nomor rekening', type: 'digits', min: 6, max: 20, required: true, basis: 'platform' },
  { key: 'bankHolder', step: 'keuangan', label: 'Nama pemilik rekening (harus sama dengan nama legal)', type: 'text', required: true, basis: 'platform' },
  { key: 'bankBookFile', step: 'keuangan', label: 'Foto buku tabungan / tangkapan layar rekening', type: 'file', required: true, basis: 'platform' },

  // Pernyataan
  { key: 'agreeTerms', step: 'kirim', label: 'Saya menyetujui Syarat & Ketentuan Mitra, termasuk komisi, escrow, dan aturan pembatalan.', type: 'check', required: true, basis: 'pmse' },
  { key: 'agreePdp', step: 'kirim', label: 'Saya menyetujui pemrosesan data pribadi & dokumen saya untuk verifikasi, pembayaran, dan kewajiban hukum.', type: 'check', required: true, basis: 'pdp' },
  { key: 'agreeTruth', step: 'kirim', label: 'Saya menyatakan seluruh data & dokumen benar, sah, dan masih berlaku. Data palsu menyebabkan akun ditutup dan dapat dilaporkan ke pihak berwenang.', type: 'check', required: true, basis: 'pmse' },
  { key: 'agreeRx', step: 'kirim', label: 'Saya hanya meresepkan/menjual obat keras hewan sesuai resep dokter hewan.', type: 'check', required: true, types: ['vet', 'clinic', 'pharmacy'], basis: 'obat_hewan' }
];

function hasType_(p, t) {
  if (!p) return false;
  var list = Array.isArray(p.types) && p.types.length ? p.types : [p.type];
  return list.indexOf(t) >= 0;
}
function hasAnyType_(p, arr) { return arr.some(function (t) { return hasType_(p, t); }); }
function isMedic_(p) { return hasAnyType_(p, ['vet', 'clinic']); }

/** Syarat yang berlaku untuk kombinasi jenis & bentuk usaha tertentu. */
function reqsFor_(types, businessForm) {
  return PARTNER_REQS.filter(function (r) {
    if (r.when === 'badan' && businessForm !== 'badan') return false;
    if (!r.types) return true;
    return r.types.some(function (t) { return types.indexOf(t) >= 0; });
  });
}

function public_partnerRequirements() {
  return { types: PARTNER_TYPE_INFO, requirements: PARTNER_REQS, basis: LEGAL_BASIS, disclaimer: 'Ringkasan dasar hukum ini bukan nasihat hukum. Persyaratan teknis dapat berbeda per kabupaten/kota; hubungi DPMPTSP atau Dinas Peternakan & Kesehatan Hewan setempat.' };
}

function validateField_(r, v) {
  if (v === undefined || v === null || v === '' || v === false) return r.required ? 'wajib diisi' : '';
  var s = String(v).replace(/\s|-|\./g, '');
  if (r.type === 'digits') {
    if (!/^\d+$/.test(s)) return 'hanya angka';
    if (r.len && s.length !== r.len) return 'harus ' + r.len + ' digit';
    if (r.min && s.length < r.min) return 'minimal ' + r.min + ' digit';
    if (r.max && s.length > r.max) return 'maksimal ' + r.max + ' digit';
  }
  if (r.key === 'nik' && !/^(1[1-9]|[2-9]\d)\d{14}$/.test(s)) return 'format NIK tidak valid';
  if (r.type === 'date' && r.key === 'sipExpiry' && String(v) < todayStr()) return 'SIP sudah tidak berlaku';
  return '';
}

/** Ringkasan kelengkapan untuk mitra & admin. */
function onboardingStatus_(p) {
  var data = p.legalData || {};
  var reqs = reqsFor_(p.types || [p.type], data.businessForm);
  var items = reqs.map(function (r) {
    var v = r.key === 'photo' ? p.photo : data[r.key];
    var err = validateField_(r, v);
    var ver = (p.verification || {})[r.key] || {};
    return { key: r.key, step: r.step, label: r.label, required: !!r.required, filled: !err && v !== undefined && v !== '' && v !== false, error: err, review: ver.status || '', note: ver.note || '' };
  });
  var missing = items.filter(function (i) { return i.required && !i.filled; });
  return { items: items, missing: missing.length, complete: missing.length === 0, status: p.onboardingStatus || 'draft' };
}

/** Simpan isian onboarding (boleh sebagian, sebagai draf). */
function partners_saveOnboarding(ctx, d) {
  var p = myPartner_(ctx);
  if (['submitted', 'verified'].indexOf(p.onboardingStatus) >= 0 && !d.forceEdit) fail('Data sedang/sudah diverifikasi. Hubungi admin untuk perubahan.');
  var patch = {};
  if (d.types) {
    var types = (Array.isArray(d.types) ? d.types : [d.types]).filter(function (t) { return PARTNER_TYPE_INFO[t]; });
    if (!types.length) fail('Pilih minimal satu jenis layanan');
    patch.types = types; patch.type = types[0];
  }
  var data = p.legalData || {};
  var allowed = {};
  PARTNER_REQS.forEach(function (r) { allowed[r.key] = r; });
  Object.keys(d.fields || {}).forEach(function (k) {
    if (!allowed[k] || k === 'photo') return;
    var v = d.fields[k];
    data[k] = allowed[k].type === 'digits' ? String(v || '').replace(/\D/g, '') : (allowed[k].type === 'check' ? bool(v) : str(v, 300));
  });
  patch.legalData = data;
  if (d.photo !== undefined) { if (d.photo && !/^(https:\/\/|data:image\/)/.test(String(d.photo))) fail('Foto profil tidak valid'); patch.photo = String(d.photo || ''); }
  ['name', 'bio', 'address', 'city', 'lat', 'lng', 'phone', 'species', 'specialties', 'open24h', 'homeVisit'].forEach(function (k) { if (d[k] !== undefined) patch[k] = typeof d[k] === 'string' ? str(d[k], 500) : d[k]; });
  if (typeof patch.species === 'string') patch.species = patch.species.split(',').map(function (s) { return s.trim().toLowerCase(); }).filter(String);
  if (typeof patch.specialties === 'string') patch.specialties = patch.specialties.split(',').map(function (s) { return s.trim(); }).filter(String);
  // data yang dipakai fitur lain
  if (data.bankName) patch.bankName = data.bankName;
  if (data.bankAccount) patch.bankAccount = data.bankAccount;
  if (data.bankHolder) patch.bankHolder = data.bankHolder;
  if (data.sipNo) patch.licenseNo = data.sipNo;
  if (p.onboardingStatus === 'revision' || p.onboardingStatus === 'rejected') patch.onboardingStatus = 'draft';
  var updated = dbUpdate('Partners', p.id, patch);
  return { partner: updated, status: onboardingStatus_(updated) };
}

function partners_onboarding(ctx) {
  var p = myPartner_(ctx);
  return { partner: p, status: onboardingStatus_(p), requirements: public_partnerRequirements() };
}

/** Kirim untuk verifikasi: semua syarat wajib harus lengkap & valid. */
function partners_submitOnboarding(ctx) {
  var p = myPartner_(ctx);
  var st = onboardingStatus_(p);
  if (!st.complete) fail('Belum lengkap: ' + st.items.filter(function (i) { return i.required && !i.filled; }).map(function (i) { return i.label + (i.error && i.error !== 'wajib diisi' ? ' (' + i.error + ')' : ''); }).slice(0, 4).join('; '));
  var data = p.legalData || {};
  if (data.bankHolder && data.legalName && normName_(data.bankHolder) !== normName_(data.legalName)) {
    fail('Nama pemilik rekening harus sama dengan nama legal (' + data.legalName + '). Gunakan rekening atas nama sendiri/badan usaha.');
  }
  var upd = dbUpdate('Partners', p.id, { onboardingStatus: 'submitted', submittedAt: nowIso(), verified: false });
  notifyAdmins_('Mitra mengajukan verifikasi', p.name + ' — ' + (p.types || [p.type]).map(function (t) { return PARTNER_TYPE_INFO[t].short; }).join(', '), '#/admin/partners/' + p.id);
  audit(ctx.user.id, 'submit_onboarding', 'Partners', p.id);
  return { partner: upd, status: onboardingStatus_(upd) };
}

function normName_(s) { return String(s || '').toUpperCase().replace(/\b(DRH|DR|S\.?KH|M\.?SI|PT|CV)\b\.?/g, '').replace(/[^A-Z]/g, ''); }

/** Admin: detail lengkap untuk peninjauan. */
function admin_partnerDetail(ctx, d) {
  var p = dbGet('Partners', d.id, 'Mitra');
  var u = dbFind('Users', p.userId) || {};
  audit(ctx.user.id, 'view_partner_docs', 'Partners', p.id);
  return { partner: p, user: publicUser_(u), status: onboardingStatus_(p), requirements: public_partnerRequirements() };
}

/**
 * Admin meninjau per item: items = { key: {status:'ok'|'revise', note} }.
 * decision: verify (semua wajib harus 'ok') | revision | reject.
 */
function admin_reviewPartner(ctx, d) {
  req(d, ['id', 'decision']);
  var p = dbGet('Partners', d.id, 'Mitra');
  var ver = p.verification || {};
  Object.keys(d.items || {}).forEach(function (k) { ver[k] = { status: d.items[k].status, note: str(d.items[k].note, 300), by: ctx.user.id, at: nowIso() }; });
  var st = onboardingStatus_(Object.assign({}, p, { verification: ver }));
  var patch = { verification: ver };
  if (d.decision === 'verify') {
    var notOk = st.items.filter(function (i) { return i.required && (!i.filled || (ver[i.key] || {}).status !== 'ok'); });
    if (notOk.length) fail('Belum semua syarat wajib ditandai sesuai: ' + notOk.map(function (i) { return i.label; }).slice(0, 3).join('; '));
    patch.onboardingStatus = 'verified'; patch.verified = true; patch.verifiedAt = nowIso();
    if (d.commissionRate !== undefined) patch.commissionRate = d.commissionRate === '' ? '' : num(d.commissionRate);
    notify(p.userId, 'info', 'Akun mitra terverifikasi', 'Selamat! Layananmu kini tampil di aplikasi. Atur layanan & jadwal.', '#/p/home');
  } else if (d.decision === 'revision') {
    patch.onboardingStatus = 'revision'; patch.verified = false; patch.online = false;
    notify(p.userId, 'info', 'Perlu perbaikan data mitra', str(d.note, 300) || 'Periksa catatan pada item yang ditandai.', '#/p/onboarding');
  } else if (d.decision === 'reject') {
    patch.onboardingStatus = 'rejected'; patch.verified = false; patch.online = false;
    notify(p.userId, 'info', 'Pendaftaran mitra ditolak', str(d.note, 300), '#/p/onboarding');
  } else fail('Keputusan tidak valid');
  audit(ctx.user.id, 'review_partner_' + d.decision, 'Partners', p.id, d.note);
  var upd = dbUpdate('Partners', p.id, patch);
  return { partner: upd, status: onboardingStatus_(upd) };
}

/** Trigger harian: SIP DRH yang akan/sudah habis. */
function checkLicenseExpiry_() {
  var soon = addDays(todayStr(), 30);
  dbAll('Partners', function (p) { return bool(p.verified) && p.legalData && p.legalData.sipExpiry; }).forEach(function (p) {
    var exp = p.legalData.sipExpiry;
    if (exp < todayStr()) {
      dbUpdate('Partners', p.id, { verified: false, online: false, onboardingStatus: 'revision', verification: Object.assign({}, p.verification || {}, { sipExpiry: { status: 'revise', note: 'SIP DRH sudah habis masa berlaku', at: nowIso() } }) });
      notify(p.userId, 'info', 'SIP DRH habis masa berlaku', 'Akun dinonaktifkan sementara. Unggah SIP terbaru untuk verifikasi ulang.', '#/p/onboarding');
      notifyAdmins_('SIP DRH mitra habis', p.name, '#/admin/partners/' + p.id);
    } else if (exp <= soon) {
      notify(p.userId, 'reminder', 'SIP DRH akan habis ' + exp, 'Perpanjang di DPMPTSP setempat dan unggah dokumen baru.', '#/p/onboarding');
    }
  });
}
