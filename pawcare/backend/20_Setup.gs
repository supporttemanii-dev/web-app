/**
 * SETUP SERVER — jalankan sekali dari editor Apps Script:
 *   1. Isi Script Properties: ADMIN_EMAIL, ADMIN_PASSWORD (min 8 karakter), MAYAR_MODE (mock|sandbox|live), MAYAR_API_KEY.
 *   2. Jalankan fungsi setup()  → membuat semua sheet, folder Drive, admin, trigger.
 *   3. (Opsional) jalankan seedDemo() → data contoh: mitra, layanan, jadwal, produk, artikel.
 *   4. Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).
 */

function onOpen() {
  try {
    SpreadsheetApp.getUi().createMenu('PawCare')
      .addItem('1. Setup database', 'setup')
      .addItem('2. Isi data demo', 'seedDemo')
      .addItem('Pasang ulang trigger', 'installTriggers')
      .addToUi();
  } catch (e) { }
}

function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var props = PropertiesService.getScriptProperties();
  if (!ss) {
    var id = props.getProperty('SPREADSHEET_ID');
    ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.create('PawCare Database');
  }
  props.setProperty('SPREADSHEET_ID', ss.getId());
  _DB = { __ss: ss };

  Object.keys(SCHEMA).forEach(function (name) {
    var sh = ss.getSheetByName(name) || ss.insertSheet(name);
    var cols = SCHEMA[name];
    var current = sh.getLastColumn() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String) : [];
    // tambahkan kolom baru di kanan tanpa merusak data lama (migrasi aman)
    var headers = current.filter(String).length ? current.filter(String) : [];
    cols.forEach(function (c) { if (headers.indexOf(c) < 0) headers.push(c); });
    if (sh.getMaxColumns() < headers.length) sh.insertColumnsAfter(sh.getMaxColumns(), headers.length - sh.getMaxColumns());
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#e8f0fe');
    sh.setFrozenRows(1);
    sh.getRange(1, 1, sh.getMaxRows(), headers.length).setNumberFormat('@');
  });
  var def = ss.getSheetByName('Sheet1') || ss.getSheetByName('Sheet 1');
  if (def && ss.getSheets().length > 1 && def.getLastRow() === 0) ss.deleteSheet(def);

  _DB = { __ss: ss }; _SETTINGS = null;
  Object.keys(DEFAULT_SETTINGS).forEach(function (k) {
    if (!dbFind('Settings', k)) dbInsert('Settings', { key: k, value: DEFAULT_SETTINGS[k][0], description: DEFAULT_SETTINGS[k][1] });
  });

  if (!props.getProperty('DRIVE_FOLDER_ID')) {
    var folder = DriveApp.createFolder('PawCare Files');
    props.setProperty('DRIVE_FOLDER_ID', folder.getId());
  }
  if (!props.getProperty('MAYAR_MODE')) props.setProperty('MAYAR_MODE', 'mock');
  if (!props.getProperty('SHARED_SECRET')) {
    if (props.getProperty('SHARD_CODE')) throw new Error('Mode multi-kota: isi SHARED_SECRET (sama dengan master) di Script Properties sebelum setup().');
    props.setProperty('SHARED_SECRET', uid('k') + uid('') + uid(''));
  }
  if (!props.getProperty('WEBHOOK_TOKEN')) props.setProperty('WEBHOOK_TOKEN', uid('wh') + uid(''));

  var adminEmail = (props.getProperty('ADMIN_EMAIL') || 'admin@pawcare.test').toLowerCase();
  var adminPass = props.getProperty('ADMIN_PASSWORD');
  if (!dbFirst('Users', { email: adminEmail })) {
    var generated = false;
    if (!adminPass || adminPass.length < 8) { adminPass = 'Pc-' + uid('').slice(0, 10); generated = true; }
    var salt = uid('s');
    dbInsert('Users', { email: adminEmail, phone: '', name: 'Admin PawCare' + (SHARD() ? ' ' + SHARD() : ''), role: 'admin', passHash: hashSecret(adminPass, salt), salt: salt, status: 'active', referralCode: shortCode(7), points: 0, home: SHARD(), city: props.getProperty('CITY_NAME') || '' });
    registerInMaster_(adminEmail, false);
    Logger.log('Admin dibuat: ' + adminEmail + (generated ? ' / password: ' + adminPass + '  (SIMPAN, lalu ganti)' : ''));
  }
  props.deleteProperty('ADMIN_PASSWORD'); // jangan simpan password di properti

  migrate_();
  props.setProperty('SCHEMA_VERSION', SCHEMA_VERSION);

  installTriggers();
  Logger.log('Setup selesai. Spreadsheet: ' + ss.getUrl());
  Logger.log('WEBHOOK_TOKEN: ' + props.getProperty('WEBHOOK_TOKEN') + ' → URL webhook Mayar: <WEB_APP_URL>?token=<WEBHOOK_TOKEN>');
  return ss.getUrl();
}

/**
 * Migrasi data dari versi sebelumnya (aman dijalankan berulang):
 * - Mitra: kolom types & onboardingStatus (mitra lama terverifikasi tetap 'verified').
 * - Hewan: nomor ID 14 digit untuk kode lama 8 karakter.
 */
function migrate_() {
  var n = { partners: 0, pets: 0 };
  dbAll('Partners').forEach(function (p) {
    var patch = {};
    if (!Array.isArray(p.types) || !p.types.length) patch.types = [p.type];
    if (!p.onboardingStatus) patch.onboardingStatus = bool(p.verified) ? 'verified' : 'draft';
    if (!p.legalData) patch.legalData = {};
    if (!p.verification) patch.verification = {};
    if (Object.keys(patch).length) { dbUpdate('Partners', p.id, patch); n.partners++; }
  });
  var users = {};
  dbAll('Users').forEach(function (u) { users[u.id] = u; });
  dbAll('Pets').forEach(function (p) {
    if (/^(?:[A-Z]{3}-)?\d{14}$/.test(String(p.shareCode || ''))) return;
    if (!isLocalId(p.id)) return; // hewan tamu dari kota lain: nomornya milik kota asal
    dbUpdate('Pets', p.id, { shareCode: newPetNo_(p, (users[p.ownerId] || {}).city) });
    n.pets++;
  });
  if (n.partners || n.pets) Logger.log('Migrasi: ' + n.partners + ' mitra, ' + n.pets + ' nomor ID hewan diperbarui');
  return n;
}

function installTriggers() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (['reconcilePayments', 'dailyJobs'].indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('reconcilePayments').timeBased().everyMinutes(10).create();
  ScriptApp.newTrigger('dailyJobs').timeBased().everyDays(1).atHour(6).create();
}

/** Data legal contoh (dummy) agar mitra demo lengkap. Jangan dipakai di produksi. */
function demoLegal_(name, types) {
  return { businessForm: 'perorangan', legalName: name, nik: '5171010101900001', ktpFile: 'DEMO', selfieFile: 'DEMO', nib: '9120001234567', kbli: types.indexOf('clinic') >= 0 || types.indexOf('lab') >= 0 ? '75002' : types.indexOf('shop') >= 0 ? '47751' : '96909', nibFile: 'DEMO', diplomaFile: 'DEMO', sipNo: 'SIP-DRH/DEMO/2026', sipExpiry: addDays(todayStr(), 900), sipFile: 'DEMO', vetInCharge: 'drh. Penanggung Jawab', techCertFile: 'DEMO', premisesFile: 'DEMO', drugPermitNo: 'IUOH/DEMO/2026', drugPermitFile: 'DEMO', pharmacistName: 'drh. Apoteker Demo', pharmacistFile: 'DEMO', placePhoto: 'DEMO', npwp: '5171010101900001', bankName: 'BCA', bankAccount: '1234567890', bankHolder: name, bankBookFile: 'DEMO', agreeTerms: true, agreePdp: true, agreeTruth: true, agreeRx: true };
}

/** Lokasi demo di Bali (mode satu server). */
var BALI_DEMO = {
  'vet@demo.test': { city: 'Denpasar', address: 'Jl. Tukad Badung No. 21, Renon, Denpasar', lat: -8.6802, lng: 115.2390 },
  'vet2@demo.test': { city: 'Badung', address: 'Jl. Raya Canggu No. 8, Kuta Utara, Badung', lat: -8.6478, lng: 115.1385 },
  'clinic@demo.test': { city: 'Denpasar', address: 'Jl. Teuku Umar No. 88, Denpasar', lat: -8.6735, lng: 115.2080 },
  'groomer@demo.test': { city: 'Badung', address: 'Jl. Sunset Road No. 12, Kuta, Badung', lat: -8.7092, lng: 115.1773 },
  'hotel@demo.test': { city: 'Gianyar', address: 'Jl. Raya Ubud No. 45, Ubud, Gianyar', lat: -8.5069, lng: 115.2625 },
  'shop@demo.test': { city: 'Denpasar', address: 'Jl. Gatot Subroto Barat No. 100, Denpasar', lat: -8.6337, lng: 115.1981 },
  'lab@demo.test': { city: 'Denpasar', address: 'Jl. Raya Puputan No. 5, Renon, Denpasar', lat: -8.6745, lng: 115.2337 }
};

/** Data contoh untuk demo/uji coba. Semua akun demo berpassword: demo12345 */
function seedDemo() {
  _DB = {}; _SETTINGS = null;
  var CITY = prop('CITY_NAME') || 'Denpasar';
  // di mode multi-kota email demo diberi akhiran kota agar unik: owner.dps@demo.test
  var em = function (e) { return SHARD() ? e.replace('@', '.' + SHARD().toLowerCase() + '@') : e; };
  if (dbFirst('Users', { email: em('owner@demo.test') })) { Logger.log('Data demo sudah ada'); return 'exists'; }
  var pass = 'demo12345';
  function mkUser(email, name, role, city, phone) {
    var salt = uid('s');
    registerInMaster_(em(email), false);
    return dbInsert('Users', { email: em(email), phone: phone, name: name, role: role, passHash: hashSecret(pass, salt), salt: salt, status: 'active', city: city, referralCode: shortCode(7), points: 20000, home: SHARD() });
  }
  function mkPartner(email, name, type, extra) {
    var bali = !SHARD() && BALI_DEMO[email] ? BALI_DEMO[email] : {};
    var pcity = bali.city || CITY;
    var u = mkUser(email, name, 'partner', pcity, '0812' + Math.floor(10000000 + Math.random() * 8999999));
    var types = extra.types || [type];
    var p = { userId: u.id, type: type, types: types, onboardingStatus: 'verified', verifiedAt: nowIso(), legalData: demoLegal_(name, types), verification: {}, name: name, city: pcity, address: bali.address || extra.address || ('Jl. Utama No. 1, ' + CITY), phone: u.phone, bio: extra.bio || '', licenseNo: extra.license || 'SIP/DRH/2026/001', rating: extra.rating || 4.8, ratingCount: extra.rc || 25, verified: true, online: !!extra.online, chatPrice: extra.chatPrice || '', commissionRate: '', open24h: !!extra.open24h, homeVisit: !!extra.homeVisit, species: ['kucing', 'anjing'], specialties: extra.specialties || [], bankName: 'BCA', bankAccount: '1234567890', bankHolder: name, lat: bali.lat || (-8.67 + Math.random() * 0.05), lng: bali.lng || (115.2 + Math.random() * 0.05), photo: '' };
    return dbInsert('Partners', p);
  }
  var owner = mkUser('owner@demo.test', 'Putu Pemilik', 'owner', CITY, '081234567890');
  var vet = mkPartner('vet@demo.test', 'drh. Ayu Lestari' + (SHARD() ? ' (' + CITY + ')' : ''), 'vet', { online: true, chatPrice: 50000, specialties: ['kucing', 'kulit', 'umum'], bio: 'Dokter hewan kucing & dermatologi, 8 tahun pengalaman.' });
  var vet2 = mkPartner('vet2@demo.test', 'drh. Made Wirawan', 'vet', { online: true, chatPrice: 65000, specialties: ['anjing', 'eksotik', 'umum'], bio: 'Anjing & hewan eksotik.' });
  var clinic = mkPartner('clinic@demo.test', 'Klinik Hewan Sehat ' + CITY, 'clinic', { open24h: true, homeVisit: true, chatPrice: 45000, online: true, specialties: ['umum', 'bedah'], bio: 'Klinik 24 jam, rawat inap, rontgen, USG.' });
  var groom = mkPartner('groomer@demo.test', 'Paws & Bubbles Grooming', 'groomer', { homeVisit: true, bio: 'Salon & grooming panggilan.' });
  var hotel = mkPartner('hotel@demo.test', 'Ubud Pet Hotel', 'hotel', { bio: 'Penitipan ber-AC di Ubud, laporan foto harian. Cocok saat mudik & liburan.' });
  var shop = mkPartner('shop@demo.test', 'Toko Anabul Sejahtera', 'shop', { bio: 'Pakan, vitamin, aksesori, apotek hewan.', types: ['shop', 'pharmacy'] });
  var lab = mkPartner('lab@demo.test', 'Lab Veteriner Dewata', 'lab', { bio: 'Hematologi, kimia darah, feses, urin.' });

  function svc(p, cat, name, price, dur, sizes) { return dbInsert('Services', { partnerId: p.id, category: cat, name: name, description: '', price: price, durationMin: dur, sizePricing: sizes || null, active: true }); }
  var s1 = svc(clinic, 'clinic', 'Pemeriksaan umum', 150000, 30);
  var s2 = svc(clinic, 'vaccine', 'Vaksinasi (termasuk vaksin)', 200000, 20);
  var s3 = svc(clinic, 'homevisit', 'Home visit dokter', 300000, 60);
  var s4 = svc(groom, 'grooming', 'Grooming lengkap', 120000, 90, { S: 100000, M: 130000, L: 180000 });
  var s5 = svc(groom, 'grooming', 'Mandi kutu & jamur', 150000, 90, { S: 130000, M: 160000, L: 210000 });
  var s6 = svc(hotel, 'hotel', 'Penitipan per malam', 90000, 1440, { S: 75000, M: 90000, L: 120000 });
  var s7 = svc(lab, 'lab', 'Hematologi lengkap', 175000, 0);
  var s8 = svc(lab, 'lab', 'Kimia darah (fungsi hati & ginjal)', 250000, 0);
  var s9 = svc(lab, 'lab', 'Pemeriksaan feses', 80000, 0);

  [[clinic, s1, '09:00', '12:00', 8], [clinic, s1, '16:00', '20:00', 10], [clinic, s2, '10:00', '14:00', 6], [clinic, s3, '13:00', '17:00', 3], [groom, '', '09:00', '13:00', 4], [groom, '', '13:00', '17:00', 4], [hotel, s6, '10:00', '18:00', 10]].forEach(function (x) {
    for (var i = 0; i < 14; i++) {
      var date = addDays(todayStr(), i);
      if ((new Date(date + 'T00:00:00').getDay()) === 0 && x[0].id !== clinic.id) continue;
      dbInsert('Schedules', { partnerId: x[0].id, serviceId: x[1] ? x[1].id : '', date: date, start: x[2], end: x[3], quota: x[4], booked: 0, location: x[0].name });
    }
  });

  function prod(p, name, cat, species, price, stock, rx) { dbInsert('Products', { partnerId: p.id, name: name, category: cat, species: species, price: price, stock: stock, description: '', photo: '', requiresRx: !!rx, listed: true, active: true }); }
  prod(shop, 'Royal Canin Kitten 2kg', 'food', 'kucing', 285000, 40);
  prod(shop, 'Whiskas Adult Tuna 1.2kg', 'food', 'kucing', 72000, 80);
  prod(shop, 'Pedigree Adult Beef 1.5kg', 'food', 'anjing', 85000, 60);
  prod(shop, 'Vitamin bulu & kulit 60 tab', 'vitamin', 'kucing,anjing', 95000, 30);
  prod(shop, 'Obat cacing tablet (per strip)', 'medicine_otc', 'kucing,anjing', 35000, 50);
  prod(shop, 'Antibiotik hewan (resep dokter)', 'medicine_rx', 'kucing,anjing', 65000, 20, true);
  prod(shop, 'Pasir kucing gumpal 10L', 'accessory', 'kucing', 60000, 70);
  prod(clinic, 'Shampoo antijamur 250ml', 'grooming', 'kucing,anjing', 78000, 15);

  dbInsert('Banners', { title: 'Bali bebas rabies dimulai dari rumah', subtitle: 'Vaksin rabies massal gratis — daftar sekarang', image: '', link: '#/events', active: true });
  dbInsert('Banners', { title: 'Chat dokter hewan, 50% hemat', subtitle: 'Pakai kode PAWBARU untuk chat pertama', image: '', link: '#/consult/new', active: true });
  dbInsert('Articles', { title: 'Jadwal vaksin kucing yang wajib diketahui', species: 'kucing', category: 'vaksin', body: 'Anak kucing umumnya mendapat vaksin inti mulai usia 8 minggu, diulang tiap 3-4 minggu hingga 16 minggu, lalu booster tahunan. Rabies diberikan sesuai aturan daerah. Diskusikan jadwal tepat dengan dokter hewanmu.', cover: '', authorId: vet.userId, published: true });
  dbInsert('Articles', { title: 'Rabies di Bali: yang perlu dilakukan pemilik anjing & kucing', species: '', category: 'rabies', body: 'Bali termasuk wilayah endemis rabies. Lindungi hewanmu dengan vaksin rabies setiap tahun dan simpan buktinya di aplikasi.\n\nJika ada orang digigit atau dicakar hewan: segera cuci luka dengan sabun di air mengalir selama 15 menit, lalu ke Puskesmas atau Rabies Center untuk vaksin anti-rabies (VAR).\n\nHewan yang menggigit jangan dibunuh. Amankan tanpa menyentuh dengan tangan kosong dan laporkan ke dokter hewan atau Dinas setempat untuk observasi.', cover: '', authorId: vet.userId, published: true });
  dbInsert('Articles', { title: '7 tanda darurat pada anjing', species: 'anjing', category: 'darurat', body: 'Sesak napas, gusi pucat atau kebiruan, perut kembung keras, kejang, perdarahan tak berhenti, tidak bisa kencing, dan dugaan keracunan adalah kondisi darurat. Segera ke klinik 24 jam.', cover: '', authorId: vet2.userId, published: true });
  dbInsert('Articles', { title: 'Kapan kucing perlu grooming?', species: 'kucing', category: 'perawatan', body: 'Kucing bulu panjang biasanya perlu grooming tiap 4-6 minggu. Perhatikan kulit kemerahan, kutu, atau jamur saat menyisir — konsultasikan bila ditemukan.', cover: '', authorId: groom.userId, published: true });
  dbInsert('MembershipPlans', { name: 'PawCare Plus', price: 39000, months: 1, benefits: ['Diskon 30% chat dokter', 'Diskon 10% grooming & klinik', 'Prioritas CS'], chatDiscountPct: 30, serviceDiscountPct: 10, active: true });
  dbInsert('Vouchers', { code: 'PAWBARU', type: 'pct', value: 50, maxDiscount: 25000, minSpend: 0, validUntil: addDays(todayStr(), 90), quota: 1000, used: 0, appliesTo: ['consult_chat'], active: true });
  dbInsert('Events', { partnerId: clinic.id, title: 'Vaksin rabies massal', description: 'Vaksin rabies untuk kucing & anjing, bawa buku vaksin.', date: addDays(todayStr(), 10), time: '08:00', city: CITY, location: 'Lapangan Kota ' + CITY, price: 0, quota: 200, booked: 0, photo: '', active: true });
  dbInsert('Events', { partnerId: groom.id, title: 'Kelas perilaku anak anjing', description: 'Sosialisasi & dasar kepatuhan untuk anak anjing 3-6 bulan.', date: addDays(todayStr(), 14), time: '16:00', city: CITY, location: 'Paws & Bubbles', price: 75000, quota: 15, booked: 0, photo: '', active: true });
  dbInsert('Adoptions', { posterId: owner.id, name: 'Oyen', species: 'kucing', breed: 'Domestik', ageText: '6 bulan', city: CITY, description: 'Jantan, sudah vaksin 1x, jinak.', photo: '', status: 'open' });

  var petRow = { ownerId: owner.id, name: 'Mochi', species: 'kucing', breed: 'Persia', sex: 'betina', birthDate: addDays(todayStr(), -400), weightKg: 3.8, color: 'Putih', sterilized: true, home: SHARD(), allergies: '', chronic: '', behaviorNotes: 'Takut suara keras' };
  petRow.shareCode = newPetNo_(petRow, CITY);
  var pet = dbInsert('Pets', petRow);
  generateReminders_(pet);
  dbInsert('Weights', { petId: pet.id, date: addDays(todayStr(), -120), weightKg: 3.2 });
  dbInsert('Weights', { petId: pet.id, date: addDays(todayStr(), -60), weightKg: 3.5 });
  dbInsert('Weights', { petId: pet.id, date: todayStr(), weightKg: 3.8 });
  dbInsert('Vaccinations', { petId: pet.id, kind: 'vaccine', name: 'Vaksin F3', batch: 'B12345', date: addDays(todayStr(), -330), nextDue: addDays(todayStr(), 35), partnerId: clinic.id, notes: '' });
  dbInsert('Vaccinations', { petId: pet.id, kind: 'vaccine', name: 'Rabies', batch: 'RB-2026-11', date: addDays(todayStr(), -120), nextDue: addDays(todayStr(), 245), partnerId: clinic.id, partnerName: clinic.name, notes: 'Program vaksinasi rabies Bali' });
  dbInsert('MedicalRecords', { petId: pet.id, partnerId: clinic.id, authorUserId: clinic.userId, visitDate: addDays(todayStr(), -60), type: 'visit', subjective: 'Gatal di telinga 1 minggu', objective: 'Serumen coklat, tungau (+)', temp: 38.6, weightKg: 3.5, bcs: 5, assessment: 'Otitis eksterna karena tungau telinga', diagnosisCode: 'OTODECTES', diagnosisName: 'Otodectes (tungau telinga)', plan: 'Tetes telinga 7 hari, kontrol 2 minggu', locked: true });
  Logger.log('Data demo dibuat. Login: owner@demo.test / vet@demo.test / clinic@demo.test / groomer@demo.test / shop@demo.test / lab@demo.test — password: ' + pass);
  return 'ok';
}
