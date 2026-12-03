/**
 * PawCare backend v1.4.2 — SATU FILE (gabungan otomatis dari backend/*.gs, jangan edit di sini).
 * Tempel seluruh isi file ini ke Code.gs di proyek Apps Script. Lihat docs/SETUP.md.
 * Dibuat: node tools/bundle-backend.js
 */


/* ===================== 00_Config.gs ===================== */

/**
 * PawCare backend — konfigurasi skema database (Google Sheets).
 * Setiap key = nama sheet, value = daftar kolom. Kolom di JSON_COLS disimpan sebagai JSON.
 */
var SCHEMA = {
  Users: ['id', 'email', 'phone', 'name', 'role', 'passHash', 'salt', 'pinHash', 'status', 'city', 'address', 'referralCode', 'referredBy', 'membershipUntil', 'points', 'resetCode', 'resetExpires', 'home', 'shards', 'createdAt'],
  Sessions: ['token', 'userId', 'createdAt', 'expiresAt'],
  Partners: ['id', 'userId', 'type', 'types', 'onboardingStatus', 'legalData', 'verification', 'submittedAt', 'verifiedAt', 'name', 'city', 'address', 'lat', 'lng', 'phone', 'bio', 'licenseNo', 'licenseFileId', 'specialties', 'species', 'open24h', 'homeVisit', 'rating', 'ratingCount', 'verified', 'online', 'chatPrice', 'commissionRate', 'bankName', 'bankAccount', 'bankHolder', 'photo', 'createdAt'],
  Services: ['id', 'partnerId', 'category', 'name', 'description', 'price', 'durationMin', 'sizePricing', 'active', 'createdAt'],
  Schedules: ['id', 'partnerId', 'serviceId', 'date', 'start', 'end', 'quota', 'booked', 'location', 'createdAt'],
  Pets: ['id', 'ownerId', 'name', 'species', 'breed', 'sex', 'birthDate', 'weightKg', 'color', 'sterilized', 'microchip', 'allergies', 'chronic', 'bloodType', 'behaviorNotes', 'photo', 'shareCode', 'deceased', 'home', 'createdAt'],
  PetAccess: ['id', 'petId', 'partnerId', 'partnerName', 'grantedBy', 'until', 'revoked', 'createdAt'],
  MedicalRecords: ['id', 'petId', 'partnerId', 'partnerName', 'authorUserId', 'visitDate', 'type', 'subjective', 'objective', 'temp', 'pulse', 'resp', 'weightKg', 'bcs', 'assessment', 'diagnosisCode', 'diagnosisName', 'plan', 'nextControl', 'refType', 'refId', 'locked', 'addendum', 'createdAt'],
  Vaccinations: ['id', 'petId', 'kind', 'name', 'batch', 'date', 'nextDue', 'partnerId', 'partnerName', 'notes', 'createdAt'],
  Weights: ['id', 'petId', 'date', 'weightKg', 'createdAt'],
  Prescriptions: ['id', 'petId', 'recordId', 'partnerId', 'partnerName', 'items', 'notes', 'validUntil', 'status', 'createdAt'],
  Bookings: ['id', 'code', 'ownerId', 'petId', 'partnerId', 'serviceId', 'scheduleId', 'category', 'date', 'start', 'address', 'notes', 'status', 'amount', 'discount', 'commission', 'paymentId', 'payMethod', 'walkIn', 'partnerNotes', 'beforePhoto', 'afterPhoto', 'consent', 'createdAt'],
  Consultations: ['id', 'ownerId', 'petId', 'partnerId', 'requestedPartnerId', 'mode', 'scheduledAt', 'stage', 'offeredAt', 'broadcastAt', 'declinedBy', 'status', 'complaint', 'category', 'amount', 'discount', 'commission', 'paymentId', 'acceptedAt', 'endedAt', 'summary', 'outcome', 'referralPartnerId', 'videoRoom', 'followupUntil', 'parentId', 'consent', 'createdAt'],
  Messages: ['id', 'consultationId', 'senderId', 'text', 'fileId', 'createdAt'],
  Products: ['id', 'partnerId', 'name', 'category', 'species', 'price', 'stock', 'description', 'photo', 'requiresRx', 'listed', 'active', 'createdAt'],
  Orders: ['id', 'ownerId', 'partnerId', 'items', 'subtotal', 'shipping', 'discount', 'total', 'commission', 'address', 'courier', 'trackingNo', 'status', 'prescriptionId', 'paymentId', 'repeatWeeks', 'nextRepeat', 'createdAt'],
  LabOrders: ['id', 'petId', 'ownerId', 'partnerId', 'tests', 'status', 'amount', 'commission', 'paymentId', 'results', 'resultFileId', 'verifiedBy', 'releasedAt', 'createdAt'],
  Payments: ['id', 'userId', 'refType', 'refId', 'amount', 'description', 'status', 'mayarId', 'mayarTxId', 'link', 'paidAt', 'raw', 'createdAt'],
  Ledger: ['id', 'partnerId', 'refType', 'refId', 'gross', 'commission', 'net', 'status', 'releasedAt', 'payoutId', 'createdAt'],
  Payouts: ['id', 'partnerId', 'amount', 'status', 'note', 'processedAt', 'createdAt'],
  Reviews: ['id', 'userId', 'partnerId', 'refType', 'refId', 'rating', 'comment', 'hidden', 'createdAt'],
  Notifications: ['id', 'userId', 'category', 'title', 'body', 'link', 'read', 'createdAt'],
  Reminders: ['id', 'petId', 'ownerId', 'kind', 'title', 'dueDate', 'sent', 'done', 'createdAt'],
  Events: ['id', 'partnerId', 'title', 'description', 'date', 'time', 'city', 'location', 'price', 'quota', 'booked', 'photo', 'active', 'createdAt'],
  EventTickets: ['id', 'eventId', 'userId', 'status', 'paymentId', 'code', 'createdAt'],
  Articles: ['id', 'title', 'species', 'category', 'body', 'cover', 'authorId', 'published', 'createdAt'],
  Banners: ['id', 'title', 'subtitle', 'image', 'link', 'active', 'createdAt'],
  MembershipPlans: ['id', 'name', 'price', 'months', 'benefits', 'chatDiscountPct', 'serviceDiscountPct', 'active', 'createdAt'],
  InsuranceLeads: ['id', 'userId', 'petId', 'plan', 'phone', 'status', 'notes', 'createdAt'],
  LostFound: ['id', 'userId', 'petId', 'type', 'title', 'description', 'city', 'lastSeen', 'photo', 'contact', 'status', 'createdAt'],
  Adoptions: ['id', 'posterId', 'name', 'species', 'breed', 'ageText', 'city', 'description', 'photo', 'status', 'createdAt'],
  Vouchers: ['id', 'code', 'type', 'value', 'maxDiscount', 'minSpend', 'validUntil', 'quota', 'used', 'appliesTo', 'active', 'createdAt'],
  Disputes: ['id', 'userId', 'refType', 'refId', 'reason', 'status', 'resolution', 'createdAt'],
  Files: ['id', 'ownerId', 'driveId', 'name', 'mime', 'refType', 'refId', 'private', 'createdAt'],
  Settings: ['key', 'value', 'description'],
  AccessRequests: ['id', 'petId', 'partnerId', 'partnerName', 'reason', 'status', 'createdAt'],
  AuditLog: ['id', 'userId', 'action', 'entity', 'entityId', 'detail', 'createdAt']
};

var JSON_COLS = {
  Users: ['shards'], Partners: ['specialties', 'species', 'types', 'legalData', 'verification'], Consultations: ['declinedBy'], Services: ['sizePricing'],
  Prescriptions: ['items'], Orders: ['items'], LabOrders: ['tests', 'results'],
  MembershipPlans: ['benefits'], Payments: ['raw'], Vouchers: ['appliesTo']
};

/** Kunci sheet yang memakai kolom selain 'id' sebagai primary key. */
var PRIMARY_KEY = { Sessions: 'token', Settings: 'key' };

/** Pengaturan bawaan. Bisa diubah dari panel admin (sheet Settings). */
var DEFAULT_SETTINGS = {
  appName: ['PawCare', 'Nama aplikasi'],
  frontendUrl: ['https://USERNAME.github.io/pawcare/', 'URL GitHub Pages frontend (untuk redirect pembayaran)'],
  commission_chat: ['0.25', 'Komisi chat/video dokter (0-1)'],
  commission_clinic: ['0.08', 'Komisi booking klinik'],
  commission_homevisit: ['0.12', 'Komisi home visit'],
  commission_grooming: ['0.15', 'Komisi grooming'],
  commission_hotel: ['0.15', 'Komisi pet hotel / sitter'],
  commission_vaccine: ['0.08', 'Komisi vaksinasi'],
  commission_lab: ['0.12', 'Komisi lab'],
  commission_shop: ['0.10', 'Komisi toko & apotek'],
  commission_event: ['0.10', 'Komisi tiket event'],
  booking_fee: ['5000', 'Biaya layanan booking yang dibayar pemilik (Rp)'],
  shipping_flat: ['15000', 'Ongkir flat toko (Rp) bila kurir belum terintegrasi'],
  consult_accept_minutes: ['10', 'Batas menit dokter menerima chat sebelum boleh refund'],
  consult_duration_minutes: ['30', 'Durasi sesi chat (menit)'],
  followup_days: ['3', 'Konsultasi lanjutan gratis (hari)'],
  referral_bonus_points: ['10000', 'Poin referral untuk pengundang & teman (1 poin = Rp1)'],
  points_rate: ['0.01', 'Poin cashback per transaksi (fraksi)'],
  min_payout: ['50000', 'Minimal pencairan mitra (Rp)'],
  zoonotic_codes: ['RABIES,LEPTO,TOXO,SCABIES,RINGWORM,AI', 'Kode diagnosis yang dilaporkan ke Dinas'],
  support_whatsapp: ['6281234567890', 'Nomor WhatsApp CS'],
  emergency_tips: ['Tetap tenang. Jauhkan hewan dari sumber bahaya. Jangan beri obat manusia. Bawa ke klinik 24 jam terdekat dan hubungi klinik saat di perjalanan. Gigitan hewan pada manusia: cuci luka dengan sabun di air mengalir 15 menit, lalu segera ke Puskesmas/Rabies Center.', 'Panduan darurat'],
  region_name: ['Bali', 'Nama wilayah layanan'],
  dispatch_seconds: ['30', 'Detik menunggu dokter pilihan sebelum konsultasi ditawarkan ke semua dokter tersedia'],
  consult_any_price: ['50000', 'Tarif konsultasi "dokter mana saja yang tersedia" (Rp)'],
  id_qr_minutes: ['10', 'Masa berlaku QR layanan kartu ID hewan (menit)'],
  rabies_endemic: ['true', 'Wilayah endemis rabies: pengingat rabies tahunan diutamakan']
};

/** Kategori layanan → kunci komisi. */
var CATEGORY_COMMISSION = {
  consult_chat: 'commission_chat', clinic: 'commission_clinic', homevisit: 'commission_homevisit',
  grooming: 'commission_grooming', hotel: 'commission_hotel', sitter: 'commission_hotel',
  vaccine: 'commission_vaccine', lab: 'commission_lab', shop: 'commission_shop', event: 'commission_event'
};

/** Naikkan bila skema/data perlu dimigrasi; setup() & mode demo memakainya. */
var SCHEMA_VERSION = '1.4';

var PARTNER_TYPES = ['vet', 'clinic', 'groomer', 'hotel', 'shop', 'pharmacy', 'lab'];
var ROLES = ['owner', 'partner', 'admin'];


/* ===================== 01_Util.gs ===================== */

/** Utilitas umum. */

function AppError(message, code) {
  this.message = message;
  this.code = code || 400;
}

function fail(message, code) { throw new AppError(message, code); }

function uid(prefix) {
  return (prefix || '') + Utilities.getUuid().replace(/-/g, '').slice(0, 16);
}

function shortCode(len) {
  var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var s = '';
  for (var i = 0; i < (len || 6); i++) s += chars.charAt(Math.floor(Math.random() * chars.length));
  return s;
}

function nowIso() { return new Date().toISOString(); }

function todayStr(offsetDays) {
  var d = new Date();
  if (offsetDays) d.setDate(d.getDate() + offsetDays);
  return Utilities.formatDate(d, tz_(), 'yyyy-MM-dd');
}

function tz_() {
  try { return Session.getScriptTimeZone() || 'Asia/Jakarta'; } catch (e) { return 'Asia/Jakarta'; }
}

function addDays(dateStr, days) {
  var d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return Utilities.formatDate(d, tz_(), 'yyyy-MM-dd');
}

function minutesSince(iso) { return iso ? (Date.now() - new Date(iso).getTime()) / 60000 : Infinity; }

function num(v, def) {
  var n = Number(v);
  return isNaN(n) ? (def || 0) : n;
}

function bool(v) { return v === true || v === 'TRUE' || v === 'true' || v === 1 || v === '1'; }

function str(v, max) {
  var s = v === null || v === undefined ? '' : String(v).trim();
  return max ? s.slice(0, max) : s;
}

function req(data, fields) {
  fields.forEach(function (f) {
    if (data[f] === undefined || data[f] === null || data[f] === '') fail('Kolom "' + f + '" wajib diisi');
  });
}

function pick(obj, keys) {
  var o = {};
  keys.forEach(function (k) { if (obj[k] !== undefined) o[k] = obj[k]; });
  return o;
}

function sha256(text) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text, Utilities.Charset.UTF_8);
  return bytes.map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}

/** Hash password dengan salt + iterasi agar tidak mudah di-brute force. */
function hashSecret(secret, salt) {
  var h = salt + ':' + secret;
  for (var i = 0; i < 500; i++) h = sha256(h + salt);
  return h;
}

function rupiah(n) {
  return 'Rp' + Math.round(num(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function setting(key) {
  var cache = setting_cache_();
  if (cache[key] !== undefined) return cache[key];
  return DEFAULT_SETTINGS[key] ? DEFAULT_SETTINGS[key][0] : '';
}

var _SETTINGS = null;
function setting_cache_() {
  if (_SETTINGS) return _SETTINGS;
  _SETTINGS = {};
  try {
    dbAll('Settings').forEach(function (r) { _SETTINGS[r.key] = String(r.value); });
  } catch (e) { /* sheet belum dibuat */ }
  return _SETTINGS;
}

function prop(key) {
  return PropertiesService.getScriptProperties().getProperty(key) || '';
}

function audit(userId, action, entity, entityId, detail) {
  try {
    dbInsert('AuditLog', { userId: userId || '', action: action, entity: entity || '', entityId: entityId || '', detail: detail ? String(detail).slice(0, 500) : '' });
  } catch (e) { /* jangan gagalkan request karena log */ }
}

function ageText(birthDate) {
  if (!birthDate) return '';
  var b = new Date(birthDate + 'T00:00:00');
  var m = (new Date().getFullYear() - b.getFullYear()) * 12 + (new Date().getMonth() - b.getMonth());
  if (m < 1) return '< 1 bulan';
  if (m < 12) return m + ' bulan';
  return Math.floor(m / 12) + ' th ' + (m % 12 ? (m % 12) + ' bln' : '');
}


/* ===================== 02_Db.gs ===================== */

/**
 * Lapisan database di atas Google Sheets.
 * - Satu sheet = satu tabel, baris 1 = header.
 * - Dibaca sekali per eksekusi lalu di-cache di memori (_DB).
 * - Semua sel berformat teks biasa agar tanggal & nomor HP tidak berubah.
 */
var _DB = {};

function db_ss_() {
  if (!_DB.__ss) {
    var id = prop('SPREADSHEET_ID');
    _DB.__ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
    if (!_DB.__ss) fail('Spreadsheet belum terhubung. Jalankan setup() dulu.', 500);
  }
  return _DB.__ss;
}

function db_pk_(name) { return PRIMARY_KEY[name] || 'id'; }

function db_table_(name) {
  if (_DB[name]) return _DB[name];
  if (!SCHEMA[name]) fail('Tabel tidak dikenal: ' + name, 500);
  var sheet = db_ss_().getSheetByName(name);
  if (!sheet) fail('Sheet "' + name + '" belum ada. Jalankan setup().', 500);
  var values = sheet.getDataRange().getValues();
  var headers = values.length ? values[0].map(String) : SCHEMA[name].slice();
  var jsonCols = JSON_COLS[name] || [];
  var rows = [];
  for (var i = 1; i < values.length; i++) {
    var r = values[i];
    if (r.join('') === '') continue;
    var o = { __row: i + 1 };
    for (var c = 0; c < headers.length; c++) {
      var v = r[c];
      if (v instanceof Date) v = isNaN(v.getTime()) ? '' : v.toISOString();
      if (jsonCols.indexOf(headers[c]) >= 0) {
        try { v = v === '' ? null : JSON.parse(v); } catch (e) { v = null; }
      }
      o[headers[c]] = v;
    }
    rows.push(o);
  }
  _DB[name] = { sheet: sheet, headers: headers, rows: rows };
  return _DB[name];
}

function db_cell_(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'object') return JSON.stringify(v);
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  if (typeof v === 'string' && /^[=+\-@]/.test(v) && !/^-?\d/.test(v)) return "'" + v; // cegah formula injection
  return v;
}

function db_clean_(o) {
  if (!o) return o;
  var c = {};
  for (var k in o) if (k !== '__row') c[k] = o[k];
  return c;
}

/** Semua baris (opsional difilter). Mengembalikan salinan tanpa __row. */
function dbAll(name, filterFn) {
  var rows = db_table_(name).rows;
  var out = [];
  for (var i = 0; i < rows.length; i++) if (!filterFn || filterFn(rows[i])) out.push(db_clean_(rows[i]));
  return out;
}

function dbWhere(name, match) {
  return dbAll(name, function (r) {
    for (var k in match) if (String(r[k]) !== String(match[k])) return false;
    return true;
  });
}

function dbFirst(name, match) { return dbWhere(name, match)[0] || null; }

function dbFind(name, id) {
  if (!id) return null;
  var pk = db_pk_(name);
  var rows = db_table_(name).rows;
  for (var i = 0; i < rows.length; i++) if (String(rows[i][pk]) === String(id)) return db_clean_(rows[i]);
  return null;
}

function dbGet(name, id, label) {
  var r = dbFind(name, id);
  if (!r) fail((label || 'Data') + ' tidak ditemukan', 404);
  return r;
}

function dbInsert(name, obj) {
  var t = db_table_(name);
  var pk = db_pk_(name);
  var o = {};
  for (var k in obj) o[k] = obj[k];
  if (pk === 'id' && !o.id) o.id = (SHARD() ? SHARD() + '-' : '') + uid(name.slice(0, 2).toUpperCase());
  if (t.headers.indexOf('createdAt') >= 0 && !o.createdAt) o.createdAt = nowIso();
  var row = t.headers.map(function (h) { return db_cell_(o[h]); });
  t.sheet.appendRow(row);
  o.__row = t.sheet.getLastRow();
  t.rows.push(o);
  return db_clean_(o);
}

function dbUpdate(name, id, patch) {
  var t = db_table_(name);
  var pk = db_pk_(name);
  var target = null;
  for (var i = 0; i < t.rows.length; i++) if (String(t.rows[i][pk]) === String(id)) { target = t.rows[i]; break; }
  if (!target) fail('Data tidak ditemukan untuk diperbarui', 404);
  for (var k in patch) if (k !== pk && k !== '__row' && t.headers.indexOf(k) >= 0) target[k] = patch[k];
  var row = t.headers.map(function (h) { return db_cell_(target[h]); });
  t.sheet.getRange(target.__row, 1, 1, t.headers.length).setValues([row]);
  return db_clean_(target);
}

function dbDelete(name, id) {
  var t = db_table_(name);
  var pk = db_pk_(name);
  for (var i = 0; i < t.rows.length; i++) {
    if (String(t.rows[i][pk]) === String(id)) {
      t.sheet.deleteRow(t.rows[i].__row);
      delete _DB[name]; // nomor baris bergeser, muat ulang
      return true;
    }
  }
  return false;
}

/** Urutkan terbaru dulu berdasarkan createdAt. */
function newest(rows, field) {
  field = field || 'createdAt';
  return rows.sort(function (a, b) { return String(b[field]).localeCompare(String(a[field])); });
}

function paginate(rows, data) {
  var limit = Math.min(num(data && data.limit, 50) || 50, 200);
  var offset = num(data && data.offset, 0);
  return { items: rows.slice(offset, offset + limit), total: rows.length, offset: offset, limit: limit };
}


/* ===================== 03_Auth.gs ===================== */

/** Autentikasi: registrasi, login, sesi token, reset password, PIN rekam medis. */

var SESSION_DAYS = 30;

function publicUser_(u) {
  if (!u) return null;
  var o = pick(u, ['id', 'email', 'phone', 'name', 'role', 'status', 'city', 'address', 'referralCode', 'membershipUntil', 'points', 'createdAt']);
  o.points = num(u.points);
  o.hasPin = !!u.pinHash;
  o.home = u.home || SHARD() || '';
  o.shards = u.shards || [];
  o.isMember = !!(u.membershipUntil && u.membershipUntil >= todayStr());
  if (u.role === 'partner') {
    var pp = dbFirst('Partners', { userId: u.id });
    if (pp) { pp = Object.assign({}, pp); delete pp.legalData; delete pp.verification; }
    o.partner = pp;
  }
  return o;
}

function auth_register(ctx, d) {
  req(d, ['name', 'email', 'phone', 'password']);
  var email = str(d.email, 120).toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) fail('Format email tidak valid');
  if (String(d.password).length < 8) fail('Password minimal 8 karakter');
  if (dbFirst('Users', { email: email })) fail('Email sudah terdaftar');
  var ptypes = d.partnerTypes || (d.partnerType ? [d.partnerType] : null);
  if (ptypes && !Array.isArray(ptypes)) ptypes = String(ptypes).split(',');
  var role = ptypes && ptypes.length ? 'partner' : 'owner';
  if (role === 'partner') ptypes.forEach(function (t) { if (PARTNER_TYPES.indexOf(t) < 0) fail('Jenis mitra tidak valid: ' + t); });
  registerInMaster_(email, true);

  var salt = uid('s');
  var referrer = d.referralCode ? dbFirst('Users', { referralCode: str(d.referralCode).toUpperCase() }) : null;
  var user = dbInsert('Users', {
    email: email, phone: str(d.phone, 20), name: str(d.name, 80), role: role,
    passHash: hashSecret(String(d.password), salt), salt: salt,
    status: 'active', city: str(d.city, 60), referralCode: shortCode(7),
    referredBy: referrer ? referrer.id : '', points: 0, home: SHARD()
  });

  if (role === 'partner') {
    dbInsert('Partners', {
      userId: user.id, type: ptypes[0], types: ptypes, onboardingStatus: 'draft', legalData: {}, verification: {}, name: str(d.businessName || d.name, 100), city: str(d.city, 60),
      address: str(d.address, 200), phone: user.phone, licenseNo: str(d.licenseNo, 60),
      rating: 0, ratingCount: 0, verified: false, online: false, chatPrice: ptypes.indexOf('vet') >= 0 || ptypes.indexOf('clinic') >= 0 ? 50000 : '',
      commissionRate: '', open24h: false, homeVisit: false, species: ['kucing', 'anjing'], specialties: []
    });
    // admin diberi tahu saat mitra mengirim data lengkap (partners.submitOnboarding)
  }
  if (referrer) {
    var bonus = num(setting('referral_bonus_points'));
    dbUpdate('Users', referrer.id, { points: num(referrer.points) + bonus });
    dbUpdate('Users', user.id, { points: bonus });
    notify(referrer.id, 'transaction', 'Bonus referral', user.name + ' bergabung memakai kodemu. +' + bonus + ' poin', '#/account');
  }
  notify(user.id, 'info', 'Selamat datang di ' + setting('appName') + '!', role === 'owner' ? 'Tambahkan hewan pertamamu untuk membuat jadwal vaksin otomatis.' : 'Lengkapi data & dokumen legal agar akunmu diverifikasi admin.', role === 'owner' ? '#/pets/new' : '#/p/onboarding');
  return auth_issue_(dbFind('Users', user.id));
}

function auth_login(ctx, d) {
  req(d, ['email', 'password']);
  var u = dbFirst('Users', { email: str(d.email).toLowerCase() });
  if (!u || !u.passHash || hashSecret(String(d.password), u.salt) !== u.passHash) fail('Email atau password salah', 401);
  if (u.status === 'suspended') fail('Akun dinonaktifkan. Hubungi CS.', 403);
  return auth_issue_(u);
}

function auth_issue_(u) {
  var sid = uid('S') + uid('');
  var exp = new Date(Date.now() + SESSION_DAYS * 864e5).toISOString();
  dbInsert('Sessions', { token: sid, userId: u.id, expiresAt: exp });
  return { token: makeToken_(u, sid), user: publicUser_(u) };
}

function auth_logout(ctx) {
  var t = parseToken_(ctx.token);
  if (t && t.s) { dbDelete('Sessions', t.s); CacheService.getScriptCache().put('sess_' + t.s, '', 1); }
  return true;
}

/** Daftarkan email ke direktori master (mode multi-kota). strict=true: tolak bila sudah ada. */
function registerInMaster_(email, strict) {
  if (!isSharded() || !prop('MASTER_URL')) return;
  try { postSigned_(prop('MASTER_URL'), 'registerUser', { email: email, shard: SHARD() }, null); }
  catch (e) { if (strict) fail(/terdaftar/.test(e.message) ? 'Email sudah terdaftar' : e.message); }
}

function auth_me(ctx) { return publicUser_(ctx.user); }

/** Dipanggil router: mengembalikan user dari token, atau null. */
function auth_resolve_(token) {
  if (!token) return null;
  var t = parseToken_(token);
  if (!t) return null;
  var here = SHARD() || 'LOCAL';
  if (t.h !== here) {
    // pengguna dari kota lain: dipercaya lewat tanda tangan token
    if (!isSharded()) return null;
    return { id: t.u, name: t.n, email: t.e, phone: t.p, role: t.r === 'owner' ? 'owner' : 'guest', home: t.h, remote: true, _tok: t, points: 0, membershipUntil: '' };
  }
  var cache = CacheService.getScriptCache();
  var userId = cache.get('sess_' + t.s);
  if (!userId) {
    var s = dbFind('Sessions', t.s);
    if (!s || s.expiresAt < nowIso()) return null;
    userId = s.userId;
    cache.put('sess_' + t.s, userId, 600);
  }
  var u = dbFind('Users', userId);
  if (!u || u.status === 'suspended' || u.status === 'remote') return null;
  return u;
}

function auth_updateProfile(ctx, d) {
  var patch = pick(d, ['name', 'phone', 'city', 'address']);
  for (var k in patch) patch[k] = str(patch[k], 200);
  return publicUser_(dbUpdate('Users', ctx.user.id, patch));
}

function auth_changePassword(ctx, d) {
  req(d, ['oldPassword', 'newPassword']);
  if (hashSecret(String(d.oldPassword), ctx.user.salt) !== ctx.user.passHash) fail('Password lama salah');
  if (String(d.newPassword).length < 8) fail('Password minimal 8 karakter');
  var salt = uid('s');
  dbUpdate('Users', ctx.user.id, { salt: salt, passHash: hashSecret(String(d.newPassword), salt) });
  return true;
}

function auth_requestReset(ctx, d) {
  req(d, ['email']);
  var u = dbFirst('Users', { email: str(d.email).toLowerCase() });
  if (u) {
    var code = String(Math.floor(100000 + Math.random() * 900000));
    dbUpdate('Users', u.id, { resetCode: hashSecret(code, u.salt), resetExpires: new Date(Date.now() + 30 * 60000).toISOString() });
    sendEmail_(u.email, 'Kode reset password ' + setting('appName'), 'Kode reset password kamu: ' + code + '\nBerlaku 30 menit. Abaikan email ini jika kamu tidak meminta reset.');
  }
  return { sent: true }; // jangan bocorkan apakah email terdaftar
}

function auth_resetPassword(ctx, d) {
  req(d, ['email', 'code', 'newPassword']);
  var u = dbFirst('Users', { email: str(d.email).toLowerCase() });
  if (!u || !u.resetCode || u.resetExpires < nowIso() || hashSecret(String(d.code), u.salt) !== u.resetCode) fail('Kode salah atau kedaluwarsa');
  if (String(d.newPassword).length < 8) fail('Password minimal 8 karakter');
  var salt = uid('s');
  dbUpdate('Users', u.id, { salt: salt, passHash: hashSecret(String(d.newPassword), salt), resetCode: '', resetExpires: '' });
  return true;
}

/** PIN 6 digit untuk membuka hasil lab & dokumen medis (pola verifikasi Sobat Bunda). */
function auth_setPin(ctx, d) {
  req(d, ['pin', 'password']);
  if (!/^\d{6}$/.test(String(d.pin))) fail('PIN harus 6 digit angka');
  if (hashSecret(String(d.password), ctx.user.salt) !== ctx.user.passHash) fail('Password salah');
  dbUpdate('Users', ctx.user.id, { pinHash: hashSecret(String(d.pin), ctx.user.salt + 'pin') });
  return true;
}

function checkPin_(user, pin) {
  if (isRemoteUser_(user.id)) { callShard(shardOf(user.id), 'checkPin', { userId: user.id, pin: pin }); return; }
  if (!user.pinHash) fail('Buat PIN dulu di menu Akun > PIN Rekam Medis', 412);
  if (hashSecret(String(pin || ''), user.salt + 'pin') !== user.pinHash) fail('PIN salah', 403);
}

function myPartner_(ctx) {
  if (ctx.partner) return ctx.partner;
  var p = dbFirst('Partners', { userId: ctx.user.id });
  if (!p) fail('Profil mitra tidak ditemukan', 404);
  return p;
}


/* ===================== 04_Router.gs ===================== */

/**
 * Router HTTP. Frontend memanggil:
 *   POST <WEB_APP_URL>  body: {"action":"pets.list","token":"...","data":{...}}
 *   Content-Type text/plain (agar tidak ada preflight CORS).
 * Webhook Mayar juga masuk ke doPost (dikenali dari field "event").
 *
 * Flag rute: a = butuh login, w = menulis (pakai lock), r = peran yang diizinkan.
 */
var _ROUTES = null;
function routes_() {
  if (_ROUTES) return _ROUTES;
  _ROUTES = {
  'public.home': { fn: public_home },
  'public.settings': { fn: public_settings },
  'public.partnerRequirements': { fn: public_partnerRequirements },
  'public.petCard': { fn: public_petCard },
  'public.reportFound': { fn: public_reportFound, w: 1 },
  'auth.register': { fn: auth_register, w: 1 },
  'auth.login': { fn: auth_login, w: 1 },
  'auth.logout': { fn: auth_logout, a: 1, w: 1 },
  'auth.me': { fn: auth_me, a: 1 },
  'auth.updateProfile': { fn: auth_updateProfile, a: 1, w: 1 },
  'auth.changePassword': { fn: auth_changePassword, a: 1, w: 1 },
  'auth.requestReset': { fn: auth_requestReset, w: 1 },
  'auth.resetPassword': { fn: auth_resetPassword, w: 1 },
  'auth.setPin': { fn: auth_setPin, a: 1, w: 1 },

  // Hewan & RME-H
  'pets.list': { fn: pets_list, a: 1 },
  'pets.get': { fn: pets_get, a: 1 },
  'pets.save': { fn: pets_save, a: 1, w: 1, r: ['owner', 'admin'] },
  'pets.byShareCode': { fn: pets_scan, a: 1, w: 1, r: ['partner'] },
  'pets.scan': { fn: pets_scan, a: 1, w: 1, r: ['partner'] },
  'pets.requestAccess': { fn: pets_requestAccess, a: 1, w: 1, r: ['partner'] },
  'pets.respondAccess': { fn: pets_respondAccess, a: 1, w: 1, r: ['owner'] },
  'pets.accessRequests': { fn: pets_accessRequests, a: 1, r: ['owner'] },
  'pets.idCard': { fn: pets_idCard, a: 1, w: 1, r: ['owner'] },
  'pets.grantAccess': { fn: pets_grantAccess, a: 1, w: 1, r: ['owner'] },
  'pets.revokeAccess': { fn: pets_revokeAccess, a: 1, w: 1, r: ['owner'] },
  'pets.addWeight': { fn: pets_addWeight, a: 1, w: 1 },
  'records.save': { fn: records_save, a: 1, w: 1, r: ['partner'] },
  'records.addendum': { fn: records_addendum, a: 1, w: 1, r: ['partner'] },
  'records.list': { fn: records_list, a: 1 },
  'vaccines.save': { fn: vaccines_save, a: 1, w: 1 },
  'prescriptions.save': { fn: prescriptions_save, a: 1, w: 1, r: ['partner'] },
  'prescriptions.mine': { fn: prescriptions_mine, a: 1, r: ['owner'] },
  'reminders.list': { fn: reminders_list, a: 1 },
  'reminders.done': { fn: reminders_done, a: 1, w: 1 },
  'files.upload': { fn: files_upload, a: 1, w: 1 },
  'files.get': { fn: files_get, a: 1 },

  // Mitra & layanan
  'partners.search': { fn: partners_search },
  'partners.get': { fn: partners_get },
  'partners.me': { fn: partners_me, a: 1, r: ['partner'] },
  'partners.update': { fn: partners_update, a: 1, w: 1, r: ['partner'] },
  'partners.setOnline': { fn: partners_setOnline, a: 1, w: 1, r: ['partner'] },
  'partners.onboarding': { fn: partners_onboarding, a: 1, r: ['partner'] },
  'partners.saveOnboarding': { fn: partners_saveOnboarding, a: 1, w: 1, r: ['partner'] },
  'partners.submitOnboarding': { fn: partners_submitOnboarding, a: 1, w: 1, r: ['partner'] },
  'services.save': { fn: services_save, a: 1, w: 1, r: ['partner'] },
  'services.delete': { fn: services_delete, a: 1, w: 1, r: ['partner'] },
  'services.mine': { fn: services_mine, a: 1, r: ['partner'] },
  'schedules.list': { fn: schedules_list },
  'schedules.save': { fn: schedules_save, a: 1, w: 1, r: ['partner'] },
  'schedules.generate': { fn: schedules_generate, a: 1, w: 1, r: ['partner'] },
  'schedules.delete': { fn: schedules_delete, a: 1, w: 1, r: ['partner'] },
  'reviews.create': { fn: reviews_create, a: 1, w: 1, r: ['owner'] },
  'reviews.list': { fn: reviews_list },

  // Booking (klinik, home visit, grooming, hotel, vaksin)
  'bookings.create': { fn: bookings_create, a: 1, w: 1, r: ['owner'] },
  'bookings.mine': { fn: bookings_mine, a: 1 },
  'bookings.get': { fn: bookings_get, a: 1 },
  'bookings.cancel': { fn: bookings_cancel, a: 1, w: 1 },
  'bookings.partnerList': { fn: bookings_partnerList, a: 1, r: ['partner'] },
  'bookings.checkIn': { fn: bookings_checkIn, a: 1, w: 1, r: ['partner'] },
  'bookings.complete': { fn: bookings_complete, a: 1, w: 1, r: ['partner'] },
  'bookings.walkIn': { fn: bookings_walkIn, a: 1, w: 1, r: ['partner'] },

  // Konsultasi chat/video
  'consult.vets': { fn: consult_vets },
  'consult.options': { fn: consult_options },
  'consult.queue': { fn: consult_queue, a: 1, r: ['partner'] },
  'consult.decline': { fn: consult_decline, a: 1, w: 1, r: ['partner'] },
  'consult.create': { fn: consult_create, a: 1, w: 1, r: ['owner'] },
  'consult.mine': { fn: consult_mine, a: 1 },
  'consult.get': { fn: consult_get, a: 1 },
  'consult.messages': { fn: consult_messages, a: 1 },
  'consult.send': { fn: consult_send, a: 1, w: 1 },
  'consult.accept': { fn: consult_accept, a: 1, w: 1, r: ['partner'] },
  'consult.finish': { fn: consult_finish, a: 1, w: 1, r: ['partner'] },
  'consult.followup': { fn: consult_followup, a: 1, w: 1, r: ['owner'] },
  'consult.requestRefund': { fn: consult_requestRefund, a: 1, w: 1, r: ['owner'] },
  'triage.check': { fn: triage_check },

  // Toko & apotek
  'products.search': { fn: products_search },
  'products.mine': { fn: products_mine, a: 1, r: ['partner'] },
  'products.save': { fn: products_save, a: 1, w: 1, r: ['partner'] },
  'orders.checkout': { fn: orders_checkout, a: 1, w: 1, r: ['owner'] },
  'orders.mine': { fn: orders_mine, a: 1 },
  'orders.partnerList': { fn: orders_partnerList, a: 1, r: ['partner'] },
  'orders.updateStatus': { fn: orders_updateStatus, a: 1, w: 1 },

  // Lab
  'lab.create': { fn: lab_create, a: 1, w: 1, r: ['owner'] },
  'lab.mine': { fn: lab_mine, a: 1, r: ['owner'] },
  'lab.view': { fn: lab_view, a: 1, r: ['owner'] },
  'lab.partnerList': { fn: lab_partnerList, a: 1, r: ['partner'] },
  'lab.saveResult': { fn: lab_saveResult, a: 1, w: 1, r: ['partner'] },

  // Pembayaran (Mayar), dompet mitra
  'payments.check': { fn: payments_check, a: 1, w: 1 },
  'payments.mockPay': { fn: payments_mockPay, a: 1, w: 1 },
  'payments.mine': { fn: payments_mine, a: 1 },
  'vouchers.check': { fn: vouchers_check, a: 1 },
  'wallet.summary': { fn: wallet_summary, a: 1, r: ['partner'] },
  'wallet.requestPayout': { fn: wallet_requestPayout, a: 1, w: 1, r: ['partner'] },
  'partner.report': { fn: partner_report, a: 1, r: ['partner'] },

  // Komunitas, membership, asuransi, dll.
  'events.list': { fn: events_list },
  'events.save': { fn: events_save, a: 1, w: 1, r: ['partner', 'admin'] },
  'events.buy': { fn: events_buy, a: 1, w: 1, r: ['owner'] },
  'events.myTickets': { fn: events_myTickets, a: 1 },
  'articles.list': { fn: articles_list },
  'articles.get': { fn: articles_get },
  'membership.plans': { fn: membership_plans },
  'membership.buy': { fn: membership_buy, a: 1, w: 1, r: ['owner'] },
  'insurance.apply': { fn: insurance_apply, a: 1, w: 1, r: ['owner'] },
  'lostfound.list': { fn: lostfound_list },
  'lostfound.save': { fn: lostfound_save, a: 1, w: 1 },
  'adoptions.list': { fn: adoptions_list },
  'adoptions.save': { fn: adoptions_save, a: 1, w: 1 },
  'adoptions.interest': { fn: adoptions_interest, a: 1, w: 1 },
  'emergency.list': { fn: emergency_list },
  'disputes.create': { fn: disputes_create, a: 1, w: 1 },
  'notifications.list': { fn: notifications_list, a: 1 },
  'notifications.read': { fn: notifications_read, a: 1, w: 1 },

  // Admin
  'admin.dashboard': { fn: admin_dashboard, a: 1, r: ['admin'] },
  'admin.partners': { fn: admin_partners, a: 1, r: ['admin'] },
  'admin.verifyPartner': { fn: admin_verifyPartner, a: 1, w: 1, r: ['admin'] },
  'admin.partnerDetail': { fn: admin_partnerDetail, a: 1, r: ['admin'] },
  'admin.reviewPartner': { fn: admin_reviewPartner, a: 1, w: 1, r: ['admin'] },
  'admin.users': { fn: admin_users, a: 1, r: ['admin'] },
  'admin.setUserStatus': { fn: admin_setUserStatus, a: 1, w: 1, r: ['admin'] },
  'admin.payments': { fn: admin_payments, a: 1, r: ['admin'] },
  'admin.markRefunded': { fn: admin_markRefunded, a: 1, w: 1, r: ['admin'] },
  'admin.payouts': { fn: admin_payouts, a: 1, r: ['admin'] },
  'admin.processPayout': { fn: admin_processPayout, a: 1, w: 1, r: ['admin'] },
  'admin.disputes': { fn: admin_disputes, a: 1, r: ['admin'] },
  'admin.resolveDispute': { fn: admin_resolveDispute, a: 1, w: 1, r: ['admin'] },
  'admin.settings': { fn: admin_settings, a: 1, r: ['admin'] },
  'admin.saveSetting': { fn: admin_saveSetting, a: 1, w: 1, r: ['admin'] },
  'admin.saveContent': { fn: admin_saveContent, a: 1, w: 1, r: ['admin'] },
  'admin.listContent': { fn: admin_listContent, a: 1, r: ['admin'] },
  'admin.deleteContent': { fn: admin_deleteContent, a: 1, w: 1, r: ['admin'] },
  'admin.dinasReport': { fn: admin_dinasReport, a: 1, r: ['admin'] },
  'admin.audit': { fn: admin_audit, a: 1, r: ['admin'] },
  'admin.insuranceLeads': { fn: admin_insuranceLeads, a: 1, r: ['admin'] }
  };
  return _ROUTES;
}

function doGet(e) {
  return json_({ ok: true, data: { app: 'PawCare API', time: nowIso(), mode: prop('MAYAR_MODE') || 'live' } });
}

function doPost(e) {
  var body = {};
  try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return json_({ ok: false, error: 'JSON tidak valid' }); }

  if (body.action === 'internal') return json_(internal_handle_(body));
  // Webhook Mayar: tidak punya "action", punya "event"
  if (!body.action && (body.event || (body.data && body.data.status))) {
    try { var w = mayar_webhook(body, e); flushOutbox_(); return json_({ ok: true, data: w }); }
    catch (err) { return json_({ ok: false, error: String(err.message || err) }); }
  }
  return json_(handle_(body));
}

/** Dipisahkan dari doPost agar bisa diuji tanpa HTTP. */
function handle_(body) {
  _OUTBOX = [];
  var route = routes_()[body.action];
  if (!route) return { ok: false, error: 'Aksi tidak dikenal: ' + body.action, code: 404 };
  var lock = null;
  try {
    var user = auth_resolve_(body.token);
    if (route.a && !user) return { ok: false, error: 'Sesi berakhir, silakan masuk lagi', code: 401 };
    if (route.r && route.r.indexOf(user.role) < 0) return { ok: false, error: 'Tidak punya akses', code: 403 };
    if (route.w) {
      lock = LockService.getScriptLock();
      lock.waitLock(25000);
      _HAS_LOCK = true;
      _DB = {}; _SETTINGS = null; // baca ulang data terbaru setelah dapat lock
      if (user && user.remote) { var tk = user._tok; user = ensureShadowUser_(tk); user.remote = true; user.home = tk.h; user._tok = tk; }
      else if (user) user = dbFind('Users', user.id);
    }
    var ctx = { user: user, token: body.token };
    var data = route.fn(ctx, body.data || {});
    flushOutbox_();
    return { ok: true, data: data === undefined ? null : data };
  } catch (err) {
    if (err instanceof AppError) return { ok: false, error: err.message, code: err.code };
    console.error(err && err.stack || err);
    return { ok: false, error: 'Terjadi kesalahan server: ' + (err && err.message || err), code: 500 };
  } finally {
    _HAS_LOCK = false;
    if (lock) try { lock.releaseLock(); } catch (e) { }
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Data beranda publik: banner, artikel, event, dokter online, pengaturan tampilan. */
function public_home(ctx, d) {
  var city = str(d.city);
  var partners = dbAll('Partners', function (p) { return bool(p.verified); });
  var online = partners.filter(function (p) { return isMedic_(p) && num(p.chatPrice) > 0 && bool(p.online); }).slice(0, 10);
  // mitra di kota pengguna tampil lebih dulu, lalu wilayah lain
  var same = function (p) { return city && String(p.city).toLowerCase() === city.toLowerCase() ? 1 : 0; };
  var nearby = partners.filter(function (p) { return hasAnyType_(p, ['clinic', 'groomer', 'hotel', 'shop', 'pharmacy', 'lab']); });
  nearby.sort(function (a, b) { return (same(b) - same(a)) || (num(b.rating) - num(a.rating)); });
  return {
    banners: dbAll('Banners', function (b) { return bool(b.active); }),
    onlineVets: online.map(partnerCard_),
    nearby: nearby.slice(0, 10).map(partnerCard_),
    events: newest(dbAll('Events', function (e) { return bool(e.active) && e.date >= todayStr(); }), 'date').reverse().slice(0, 8),
    articles: newest(dbAll('Articles', function (a) { return bool(a.published); })).slice(0, 6).map(function (a) { return pick(a, ['id', 'title', 'species', 'category', 'cover', 'createdAt']); })
  };
}

function public_settings() {
  return {
    appName: setting('appName'), bookingFee: num(setting('booking_fee')), shippingFlat: num(setting('shipping_flat')),
    supportWhatsapp: setting('support_whatsapp'), emergencyTips: setting('emergency_tips'),
    paymentMode: prop('MAYAR_MODE') || 'live', followupDays: num(setting('followup_days')),
    dispatchSeconds: num(setting('dispatch_seconds'), 30), consultAnyPrice: num(setting('consult_any_price')), idQrMinutes: num(setting('id_qr_minutes'), 10)
  };
}


/* ===================== 05_Shard.gs ===================== */

/**
 * MODE MULTI-KOTA (shard). Aktif jika Script Properties berisi:
 *   SHARD_CODE    = kode 3 huruf kota ini, mis. DPS, MKS, SUB
 *   MASTER_URL    = URL Web App proyek master
 *   SHARED_SECRET = rahasia yang SAMA di semua kota & master (min. 32 karakter)
 * Tanpa SHARD_CODE, backend berjalan sebagai server tunggal seperti biasa.
 *
 * Prinsip:
 * - Setiap ID diawali kode kota pembuatnya (DPS-PExxxx), jadi asal data selalu diketahui.
 * - Akun, hewan, rekam medis (RME-H), poin, notifikasi tinggal di KOTA ASAL pemilik.
 * - Transaksi (booking, chat, pesanan, lab) tinggal di kota MITRA yang melayani.
 * - Kota lain menyimpan "bayangan" (salinan ringkas) akun & hewan tamu untuk tampilan.
 * - Antar-server saling memanggil lewat aksi "internal" yang ditandatangani HMAC.
 */

var _OUTBOX = [];

function SHARD() {
  if (_DB.__shard === undefined) _DB.__shard = prop('SHARD_CODE').toUpperCase();
  return _DB.__shard;
}
function isSharded() { return !!SHARD(); }

function shardOf(id) {
  var m = String(id || '').match(/^([A-Z]{3})-/);
  return m ? m[1] : '';
}

/** true bila data dengan ID ini milik server ini. */
function isLocalId(id) {
  if (!isSharded()) return true;
  var s = shardOf(id);
  return !s || s === SHARD();
}

function secret_() {
  var s = prop('SHARED_SECRET');
  if (!s) fail('SHARED_SECRET belum diisi di Script Properties', 500);
  return s;
}

function hmacHex_(text) {
  var bytes = Utilities.computeHmacSha256Signature(String(text), secret_());
  return bytes.map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}

function b64url_(s) { return Utilities.base64EncodeWebSafe(s).replace(/=+$/, ''); }
function unb64url_(s) { return Utilities.newBlob(Utilities.base64DecodeWebSafe(s + '==='.slice((s.length + 3) % 4))).getDataAsString(); }

/* --------------------------- Token lintas kota --------------------------- */

var TOKEN_DAYS = 30;

/** Token bertanda tangan: bisa diverifikasi server kota mana pun tanpa database bersama. */
function makeToken_(u, sessionId) {
  var payload = { u: u.id, h: u.home || SHARD() || 'LOCAL', r: u.role, n: u.name, e: u.email, p: u.phone, s: sessionId, x: Date.now() + TOKEN_DAYS * 864e5 };
  var body = b64url_(JSON.stringify(payload));
  return body + '.' + hmacHex_('tok|' + body);
}

function parseToken_(token) {
  var parts = String(token || '').split('.');
  if (parts.length !== 2) return null;
  if (hmacHex_('tok|' + parts[0]) !== parts[1]) return null;
  var p;
  try { p = JSON.parse(unb64url_(parts[0])); } catch (e) { return null; }
  if (!p || p.x < Date.now()) return null;
  return p;
}

/* -------------------------- Panggilan antar-server -------------------------- */

/** Peta kode kota → URL, diambil dari master lalu di-cache 1 jam. */
function shardMap_() {
  var cache = CacheService.getScriptCache();
  var c = cache.get('shardmap');
  if (c) return JSON.parse(c);
  var map = {};
  var fixed = prop('SHARD_MAP');
  if (fixed) map = JSON.parse(fixed);
  else if (prop('MASTER_URL')) {
    var res = postSigned_(prop('MASTER_URL'), 'shards', {}, null);
    (res || []).forEach(function (s) { if (bool(s.active)) map[s.code] = s.apiUrl; });
  }
  cache.put('shardmap', JSON.stringify(map), 3600);
  return map;
}

function shardUrl_(code) {
  var url = shardMap_()[code];
  if (!url) fail('Server kota ' + code + ' tidak dikenal', 502);
  return url;
}

function postSigned_(url, op, data, actor) {
  var ts = Date.now();
  var payloadStr = JSON.stringify({ data: data || {}, actor: actor || null });
  var body = { action: 'internal', op: op, payload: payloadStr, from: SHARD() || 'MASTER', ts: ts, sig: hmacHex_('int|' + op + '|' + ts + '|' + payloadStr) };
  var res = UrlFetchApp.fetch(url, { method: 'post', contentType: 'text/plain', payload: JSON.stringify(body), muteHttpExceptions: true, followRedirects: true });
  var out;
  try { out = JSON.parse(res.getContentText()); } catch (e) { fail('Server kota tidak merespons dengan benar', 502); }
  if (!out.ok) fail(out.error || 'Gagal memanggil server kota', out.code || 502);
  return out.data;
}

/** Panggilan sinkron ke kota lain (menunggu jawaban). */
function callShard(code, op, data, actor) {
  if (code === SHARD()) return internalExec_(op, data || {}, actor || null);
  return postSigned_(shardUrl_(code), op, data, actor);
}

/** Antrekan panggilan; dikirim sekaligus (batch) per kota di akhir permintaan. */
function queueShard(code, op, data) {
  if (!code || code === SHARD()) return internalExec_(op, data || {}, null);
  _OUTBOX.push({ code: code, op: op, data: data });
}

function flushOutbox_() {
  if (!_OUTBOX.length) return;
  var byShard = {};
  _OUTBOX.forEach(function (o) { (byShard[o.code] = byShard[o.code] || []).push({ op: o.op, data: o.data }); });
  _OUTBOX = [];
  Object.keys(byShard).forEach(function (code) {
    try { postSigned_(shardUrl_(code), 'batch', { ops: byShard[code] }, null); }
    catch (e) { console.error('flush ke ' + code + ' gagal: ' + e.message); audit('', 'outbox_fail', code, '', JSON.stringify(byShard[code]).slice(0, 400)); }
  });
}

/** Aktor dari server lain: siapa yang meminta & atas nama mitra mana. */
function actorOf_(ctx) {
  var a = { userId: ctx.user.id, userName: ctx.user.name, role: ctx.user.role, shard: SHARD() };
  if (ctx.user.role === 'partner') {
    var p = ctx.partner || dbFirst('Partners', { userId: ctx.user.id });
    if (p) a.partner = { id: p.id, name: p.name, type: p.type, types: p.types || [p.type], verified: bool(p.verified), userId: p.userId };
  }
  return a;
}

/** Menerima panggilan internal dari kota lain / master. */
function internal_handle_(body) {
  if (Math.abs(Date.now() - num(body.ts)) > 5 * 60000) return { ok: false, error: 'Permintaan kedaluwarsa', code: 401 };
  if (hmacHex_('int|' + body.op + '|' + body.ts + '|' + body.payload) !== body.sig) return { ok: false, error: 'Tanda tangan tidak valid', code: 401 };
  var lock = LockService.getScriptLock();
  try {
    var p = JSON.parse(body.payload);
    lock.waitLock(25000);
    _DB = {}; _SETTINGS = null; _OUTBOX = [];
    var data = internalExec_(body.op, p.data || {}, p.actor);
    flushOutbox_();
    return { ok: true, data: data === undefined ? null : data };
  } catch (err) {
    if (err instanceof AppError) return { ok: false, error: err.message, code: err.code };
    console.error(err && err.stack || err);
    return { ok: false, error: 'Kesalahan server kota: ' + (err && err.message || err), code: 500 };
  } finally { try { lock.releaseLock(); } catch (e) { } }
}

/** Konteks tiruan untuk menjalankan fungsi biasa atas nama aktor dari kota lain. */
function actorCtx_(actor) {
  return { user: { id: actor.userId, name: actor.userName, role: actor.role, remote: true }, partner: actor.partner || null, remoteActor: true };
}

var RME_FUNCS = {
  'pets.get': function (c, d) { return pets_get(c, d); },
  'pets.byShareCode': function (c, d) { return pets_byShareCode(c, d); },
  'pets.addWeight': function (c, d) { return pets_addWeight(c, d); },
  'records.save': function (c, d) { return records_save(c, d); },
  'records.addendum': function (c, d) { return records_addendum(c, d); },
  'records.list': function (c, d) { return records_list(c, d); },
  'vaccines.save': function (c, d) { return vaccines_save(c, d); },
  'prescriptions.save': function (c, d) { return prescriptions_save(c, d); },
  'pets.scan': function (c, d) { return pets_scan(c, d); },
  'pets.requestAccess': function (c, d) { return pets_requestAccess(c, d); }
};

function internalExec_(op, d, actor) {
  switch (op) {
    case 'batch':
      return (d.ops || []).map(function (o) { try { return internalExec_(o.op, o.data, null); } catch (e) { return { error: e.message }; } });
    case 'rme': // operasi RME pada hewan milik kota ini, diminta mitra kota lain
      if (!actor || !RME_FUNCS[d.fn]) fail('Operasi tidak diizinkan', 403);
      return RME_FUNCS[d.fn](actorCtx_(actor), d.data || {});
    case 'petSnapshot': { // ringkasan hewan untuk bayangan di kota mitra
      var pet = dbGet('Pets', d.petId, 'Hewan');
      if (d.ownerId && pet.ownerId !== d.ownerId) fail('Bukan hewan milikmu', 403);
      return petSnapshot_(pet);
    }
    case 'walkinAttach': { // klinik kota lain memindai kode hewan dari kota ini
      var p2 = dbFirst('Pets', { shareCode: str(d.shareCode).toUpperCase() });
      if (!p2) fail('Kode hewan tidak ditemukan', 404);
      grantAccessLocal_(p2, d.partner, num(d.days, 30), 'walkin');
      return { pet: petSnapshot_(p2), owner: userSnapshot_(dbFind('Users', p2.ownerId)) };
    }
    case 'grant': {
      var p3 = dbFind('Pets', d.petId);
      if (p3) grantAccessLocal_(p3, d.partner, num(d.days, 30), d.grantedBy || 'consent');
      return true;
    }
    case 'notify': notify(d.userId, d.category, d.title, d.body, d.link); return true;
    case 'email': { var u = dbFind('Users', d.userId); if (u) sendEmail_(u.email, d.subject, d.body); return true; }
    case 'userInfo': { var u2 = dbGet('Users', d.userId); return { points: num(u2.points), membershipUntil: u2.membershipUntil || '', status: u2.status }; }
    case 'adjustPoints': { var u3 = dbFind('Users', d.userId); if (u3) dbUpdate('Users', u3.id, { points: Math.max(0, num(u3.points) + num(d.delta)) }); return true; }
    case 'touchShard': {
      var u4 = dbFind('Users', d.userId);
      if (u4) { var list = u4.shards || []; if (list.indexOf(d.shard) < 0) { list.push(d.shard); dbUpdate('Users', u4.id, { shards: list }); } }
      return true;
    }
    case 'checkPin': { var u5 = dbGet('Users', d.userId); checkPin_(u5, d.pin); return true; }
    case 'rxGet': {
      var rx = dbGet('Prescriptions', d.id, 'Resep');
      var pet4 = dbFind('Pets', rx.petId);
      if (!pet4 || pet4.ownerId !== d.ownerId) fail('Resep bukan milikmu', 403);
      return rx;
    }
    case 'rxRedeem': { var rx2 = dbFind('Prescriptions', d.id); if (rx2) dbUpdate('Prescriptions', rx2.id, { status: 'redeemed' }); return true; }
    case 'reminder': { var p5 = dbFind('Pets', d.petId); if (p5) addReminderLocal_(p5, d.kind, d.title, d.dueDate); return true; }
    case 'recordInsert': { // catatan non-SOAP (grooming/hotel/lab) dari mitra kota lain
      var p6 = dbFind('Pets', d.rec.petId);
      if (!p6) fail('Hewan tidak ditemukan', 404);
      var rec = d.rec; rec.locked = true;
      var r = dbInsert('MedicalRecords', rec);
      notify(p6.ownerId, 'transaction', 'Rekam medis ' + p6.name + ' diperbarui', (d.partnerName || '') + ': ' + (rec.assessment || rec.type), '#/pets/' + p6.id);
      return r;
    }
    case 'webhook': return mayarWebhookCore_(d.body);
    case 'adminDashboard': return admin_dashboard({ user: { id: 'MASTER', role: 'admin' } }, d);
    case 'dinasReport': return admin_dinasReport({ user: { id: 'MASTER', role: 'admin' } }, d);
    case 'saveSetting': return admin_saveSetting({ user: { id: 'MASTER', role: 'admin' } }, d);
    case 'saveContent': return upsertContent_(d.table, d.row);
    case 'deleteContent': return admin_deleteContent({ user: { id: 'MASTER', role: 'admin' } }, d);
    case 'ping': return { shard: SHARD(), time: nowIso() };
  }
  fail('Operasi internal tidak dikenal: ' + op, 404);
}

function upsertContent_(table, row) {
  if (CONTENT_TABLES.indexOf(table) < 0) fail('Tabel tidak diizinkan');
  if (row.id && dbFind(table, row.id)) return admin_saveContent({ user: { id: 'MASTER', role: 'admin' } }, { table: table, row: row });
  var cols = SCHEMA[table], clean = {};
  cols.forEach(function (c) { if (row[c] !== undefined && c !== 'createdAt') clean[c] = row[c]; });
  if (table === 'Vouchers' && clean.code) clean.code = String(clean.code).toUpperCase();
  return dbInsert(table, clean);
}

/* ------------------------- Bayangan pengguna & hewan ------------------------- */

function userSnapshot_(u) { return u ? pick(u, ['id', 'name', 'email', 'phone', 'city']) : null; }

function petSnapshot_(p) {
  var s = pick(p, ['id', 'ownerId', 'name', 'species', 'breed', 'sex', 'birthDate', 'weightKg', 'color', 'sterilized', 'allergies', 'chronic', 'behaviorNotes', 'photo', 'shareCode']);
  s.owner = userSnapshot_(dbFind('Users', p.ownerId));
  return s;
}

/** Simpan/ perbarui salinan akun tamu dari token (dipanggil sebelum menulis). */
function ensureShadowUser_(tok) {
  var u = dbFind('Users', tok.u);
  var row = { email: tok.e, phone: tok.p, name: tok.n, role: tok.r, home: tok.h, status: 'remote' };
  if (!u) {
    row.id = tok.u; row.points = 0;
    u = dbInsert('Users', row);
    queueShard(tok.h, 'touchShard', { userId: tok.u, shard: SHARD() });
  } else if (u.name !== tok.n || u.phone !== tok.p) {
    u = dbUpdate('Users', u.id, row);
  }
  return u;
}

/** Ambil hewan: lokal, atau bayangan yang diperbarui dari kota asal. */
function ensurePet_(ctx, petId) {
  if (isLocalId(petId)) return dbGet('Pets', petId, 'Hewan');
  var snap = callShard(shardOf(petId), 'petSnapshot', { petId: petId, ownerId: ctx.user.role === 'owner' ? ctx.user.id : '' });
  return upsertShadowPet_(snap);
}

function upsertShadowPet_(snap) {
  var row = pick(snap, ['ownerId', 'name', 'species', 'breed', 'sex', 'birthDate', 'weightKg', 'color', 'sterilized', 'allergies', 'chronic', 'behaviorNotes', 'photo', 'shareCode']);
  row.home = shardOf(snap.id);
  if (snap.owner && !dbFind('Users', snap.owner.id)) {
    dbInsert('Users', { id: snap.owner.id, name: snap.owner.name, email: snap.owner.email, phone: snap.owner.phone, city: snap.owner.city, role: 'owner', home: shardOf(snap.owner.id), status: 'remote', points: 0 });
  }
  if (dbFind('Pets', snap.id)) return dbUpdate('Pets', snap.id, row);
  row.id = snap.id;
  return dbInsert('Pets', row);
}

/** Pengguna ini tinggal di kota lain? */
function isRemoteUser_(userId) {
  if (!isSharded()) return false;
  return !isLocalId(userId);
}

/** Beri akses RME sementara ke mitra (otomatis saat booking/chat dengan persetujuan pemilik). */
function grantAccess_(pet, partner, days, grantedBy) {
  if (!pet || !pet.id || !partner) return;
  var pinfo = { id: partner.id, name: partner.name };
  if (isLocalId(pet.id)) grantAccessLocal_(pet, pinfo, days, grantedBy);
  else queueShard(shardOf(pet.id), 'grant', { petId: pet.id, partner: pinfo, days: days, grantedBy: grantedBy });
}

function grantAccessLocal_(pet, partner, days, grantedBy) {
  var until = days ? addDays(todayStr(), days) : '';
  var ex = dbAll('PetAccess', function (a) { return a.petId === pet.id && a.partnerId === partner.id && !bool(a.revoked); })[0];
  if (ex) {
    if (ex.until && (!until || until > ex.until)) dbUpdate('PetAccess', ex.id, { until: until });
    return ex;
  }
  return dbInsert('PetAccess', { petId: pet.id, partnerId: partner.id, partnerName: partner.name || '', grantedBy: grantedBy || '', until: until, revoked: false });
}

function addReminder_(pet, kind, title, dueDate) {
  if (isLocalId(pet.id)) addReminderLocal_(pet, kind, title, dueDate);
  else queueShard(shardOf(pet.id), 'reminder', { petId: pet.id, kind: kind, title: title, dueDate: dueDate });
}

function addReminderLocal_(pet, kind, title, dueDate) {
  dbInsert('Reminders', { petId: pet.id, ownerId: pet.ownerId, kind: kind, title: title, dueDate: dueDate, sent: false, done: false });
}

/** Catatan non-SOAP (grooming, hotel, lab) ke RME di kota asal hewan. */
function insertRecord_(rec, partnerName) {
  if (isLocalId(rec.petId)) return dbInsert('MedicalRecords', rec);
  queueShard(shardOf(rec.petId), 'recordInsert', { rec: rec, partnerName: partnerName });
  return rec;
}

/** Teruskan operasi RME ke kota asal hewan bila perlu. Mengembalikan undefined jika lokal. */
function forwardRme_(ctx, fn, petId, d) {
  if (!petId || isLocalId(petId) || ctx.remoteActor) return undefined;
  return callShard(shardOf(petId), 'rme', { fn: fn, data: d }, actorOf_(ctx));
}


/* ===================== 06_Legal.gs ===================== */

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


/* ===================== 07_PetId.gs ===================== */

/**
 * KARTU ID DIGITAL HEWAN — satu nomor untuk semua layanan.
 *
 * Nomor ID (14 digit): WWWW S YYMM NNNN C
 *   WWWW = kode wilayah Kemendagri kabupaten/kota pemilik saat mendaftar (Bali: 5101–5108, 5171; lainnya 0000)
 *   S    = kode spesies (1 kucing, 2 anjing, 3 kelinci, 4 burung, 5 hamster, 6 reptil, 7 ikan, 9 lainnya)
 *   YYMM = tahun & bulan pendaftaran
 *   NNNN = nomor urut dalam kelompok wilayah-spesies-bulan
 *   C    = check digit Luhn (mendeteksi salah ketik)
 * Di mode multi-kota nomor diawali kode server, mis. DPS-51712261200013.
 *
 * Dua jenis QR:
 *   - QR STATIS di kartu (boleh dicetak/dibagikan): tautan publik #/id/<nomor> → profil terbatas & tombol "Saya menemukan hewan ini".
 *     Memindai QR statis TIDAK membuka rekam medis; mitra harus meminta izin pemilik.
 *   - QR LAYANAN dinamis di aplikasi (berlaku 10 menit, ditandatangani): ditunjukkan pemilik di klinik → dipindai mitra →
 *     akses rekam medis 30 hari. Menunjukkan QR ini = persetujuan pemilik.
 */

var REGION_CODES = { denpasar: '5171', badung: '5103', gianyar: '5104', tabanan: '5102', buleleng: '5108', karangasem: '5107', bangli: '5106', klungkung: '5105', jembrana: '5101' };
var SPECIES_CODES = { kucing: '1', anjing: '2', kelinci: '3', burung: '4', hamster: '5', reptil: '6', ikan: '7' };

function luhnDigit_(digits) {
  var sum = 0, dbl = true;
  for (var i = digits.length - 1; i >= 0; i--) {
    var n = Number(digits.charAt(i));
    if (dbl) { n *= 2; if (n > 9) n -= 9; }
    sum += n; dbl = !dbl;
  }
  return String((10 - (sum % 10)) % 10);
}

function luhnValid_(digits) { return /^\d{14}$/.test(digits) && luhnDigit_(digits.slice(0, 13)) === digits.charAt(13); }

/** Normalisasi masukan pengguna: "5171 1 2612 0001 3", "dps-5171..." → bentuk kanonik. */
function normalizePetNo_(input) {
  var s = String(input || '').toUpperCase().trim();
  var m = s.match(/#\/ID\/([A-Z0-9-]+)/); // tautan dari QR statis
  if (m) s = m[1];
  var pre = s.match(/^([A-Z]{3})[\s-]*/);
  var prefix = pre ? pre[1] : '';
  var digits = s.replace(/^([A-Z]{3})/, '').replace(/\D/g, '');
  if (digits.length !== 14) return { ok: false, code: s, legacy: s.replace(/[\s]/g, '') };
  return { ok: luhnValid_(digits), digits: digits, code: (prefix ? prefix + '-' : '') + digits };
}

function newPetNo_(pet, ownerCity) {
  var region = REGION_CODES[String(ownerCity || '').toLowerCase().replace(/^(kota|kab\.?|kabupaten)\s+/, '')] || '0000';
  var sp = SPECIES_CODES[String(pet.species || '').toLowerCase()] || '9';
  var yymm = Utilities.formatDate(new Date(), tz_(), 'yyyy-MM-dd').replace(/^\d\d(\d\d)-(\d\d).*/, '$1$2');
  var base = region + sp + yymm;
  var pfx = isSharded() ? SHARD() + '-' : '';
  var max = 0;
  dbAll('Pets').forEach(function (p) {
    var c = String(p.shareCode || '').replace(/^[A-Z]{3}-/, '');
    if (c.indexOf(base) === 0 && c.length === 14) max = Math.max(max, Number(c.slice(9, 13)));
  });
  var body = base + ('0000' + (max + 1)).slice(-4);
  return pfx + body + luhnDigit_(body);
}

function formatPetNo(code) {
  var m = String(code || '').match(/^(?:([A-Z]{3})-)?(\d{4})(\d)(\d{4})(\d{4})(\d)$/);
  return m ? (m[1] ? m[1] + ' ' : '') + [m[2], m[3], m[4], m[5], m[6]].join(' ') : String(code || '');
}

function findPetByNo_(code) {
  var n = normalizePetNo_(code);
  if (n.ok) return dbFirst('Pets', { shareCode: n.code });
  return n.legacy ? dbFirst('Pets', { shareCode: n.legacy }) : null; // kode lama 8 karakter
}

/* ------------------------------ QR layanan (dinamis) ------------------------------ */

function qrToken_(pet) {
  var exp = Date.now() + num(setting('id_qr_minutes'), 10) * 60000;
  var sig = hmacHex_('qr|' + pet.shareCode + '|' + exp).slice(0, 20);
  return 'PCID1.' + pet.shareCode + '.' + exp.toString(36) + '.' + sig;
}

function parseQrToken_(s) {
  var m = String(s || '').trim().match(/^PCID1\.([A-Z]{3}-)?(\d{14})\.([0-9a-z]+)\.([0-9a-f]{20})$/);
  if (!m) return null;
  var code = (m[1] || '') + m[2], exp = parseInt(m[3], 36);
  var valid = hmacHex_('qr|' + code + '|' + exp).slice(0, 20) === m[4];
  return { code: code, exp: exp, valid: valid, expired: exp < Date.now() };
}

/** Pemilik: data kartu + QR layanan yang berlaku singkat. */
function pets_idCard(ctx, d) {
  var pet = dbGet('Pets', d.id, 'Hewan');
  if (pet.ownerId !== ctx.user.id) fail('Bukan hewan milikmu', 403);
  if (!/^(?:[A-Z]{3}-)?\d{14}$/.test(pet.shareCode)) pet = dbUpdate('Pets', pet.id, { shareCode: newPetNo_(pet, ctx.user.city) }); // migrasi kode lama
  var rabies = newest(dbAll('Vaccinations', function (v) { return v.petId === pet.id && /rabies/i.test(v.name); }), 'date')[0] || null;
  return {
    pet: pick(pet, ['id', 'name', 'species', 'breed', 'sex', 'birthDate', 'color', 'microchip', 'photo', 'sterilized', 'allergies', 'createdAt']),
    number: pet.shareCode, numberFormatted: formatPetNo(pet.shareCode),
    owner: { name: ctx.user.name, city: ctx.user.city || '' },
    rabies: rabies ? { date: rabies.date, nextDue: rabies.nextDue, valid: !!(rabies.nextDue ? rabies.nextDue >= todayStr() : addDays(rabies.date, 365) >= todayStr()) } : null,
    issuer: setting('appName') + ' · ' + setting('region_name'),
    publicUrl: String(setting('frontendUrl')).replace(/#.*$/, '') + '#/id/' + pet.shareCode,
    serviceQr: qrToken_(pet), serviceQrExpiresAt: new Date(Date.now() + num(setting('id_qr_minutes'), 10) * 60000).toISOString(),
    requests: dbAll('AccessRequests', function (r) { return r.petId === pet.id && r.status === 'pending'; })
  };
}

/**
 * Mitra memindai QR / mengetik nomor ID.
 * - QR layanan sah → akses 30 hari + rekam medis lengkap.
 * - Nomor ID / QR statis → profil terbatas; bila belum punya akses, mitra bisa meminta izin pemilik.
 */
function pets_scan(ctx, d) {
  req(d, ['code']);
  var raw = String(d.code).trim();
  var tok = parseQrToken_(raw);
  var code = tok ? tok.code : (normalizePetNo_(raw).code || raw);
  var fw = forwardRme_(ctx, 'pets.scan', code, d); if (fw !== undefined) return fw;
  var partner = ctx.partner || myPartner_(ctx);
  if (!bool(partner.verified)) fail('Akun mitra belum terverifikasi', 403);
  if (tok) {
    if (!tok.valid) fail('QR tidak sah', 403);
    if (tok.expired) fail('QR layanan kedaluwarsa. Minta pemilik membuka ulang kartu ID di aplikasi.', 410);
    var pet = findPetByNo_(tok.code);
    if (!pet) fail('Hewan tidak ditemukan', 404);
    grantAccessLocal_(pet, partner, 30, 'qr');
    notify(pet.ownerId, 'info', partner.name + ' membuka rekam medis ' + pet.name, 'Melalui pemindaian QR layanan. Akses berlaku 30 hari; cabut kapan saja di menu Akses.', '#/pets/' + pet.id + '?t=akses');
    audit(ctx.user.id, 'scan_qr', 'Pets', pet.id, partner.id);
    var full = pets_get(ctx, { id: pet.id }); full.via = 'qr'; return full;
  }
  var n = normalizePetNo_(raw);
  if (!n.ok && !/^[A-Z0-9]{8}$/.test(n.legacy || '')) fail('Nomor ID tidak valid. Periksa kembali 14 digit pada kartu.');
  var p2 = findPetByNo_(raw);
  if (!p2) fail('Hewan dengan nomor ini tidak ditemukan', 404);
  if (petAccess_(ctx, p2)) { var f2 = pets_get(ctx, { id: p2.id }); f2.via = 'id'; return f2; }
  var pending = dbAll('AccessRequests', function (r) { return r.petId === p2.id && r.partnerId === partner.id && r.status === 'pending'; })[0];
  return { locked: true, pet: pick(p2, ['id', 'name', 'species', 'breed', 'sex', 'photo', 'shareCode']), numberFormatted: formatPetNo(p2.shareCode), requestPending: !!pending, message: 'Minta pemilik menunjukkan QR layanan di aplikasi, atau kirim permintaan akses.' };
}

function pets_requestAccess(ctx, d) {
  req(d, ['code']);
  var fw = forwardRme_(ctx, 'pets.requestAccess', normalizePetNo_(d.code).code || d.code, d); if (fw !== undefined) return fw;
  var partner = ctx.partner || myPartner_(ctx);
  var pet = findPetByNo_(d.code);
  if (!pet) fail('Hewan tidak ditemukan', 404);
  var ex = dbAll('AccessRequests', function (r) { return r.petId === pet.id && r.partnerId === partner.id && r.status === 'pending'; })[0];
  if (ex) return ex;
  var r = dbInsert('AccessRequests', { petId: pet.id, partnerId: partner.id, partnerName: partner.name, reason: str(d.reason, 200), status: 'pending' });
  notify(pet.ownerId, 'info', partner.name + ' meminta akses rekam medis ' + pet.name, str(d.reason, 120) || 'Setujui bila kamu sedang/akan dilayani mitra ini.', '#/pets/' + pet.id + '?t=akses');
  return r;
}

function pets_respondAccess(ctx, d) {
  req(d, ['id']);
  var r = dbGet('AccessRequests', d.id, 'Permintaan');
  var pet = dbGet('Pets', r.petId);
  if (pet.ownerId !== ctx.user.id) fail('Tidak punya akses', 403);
  if (r.status !== 'pending') fail('Permintaan sudah diproses');
  var approve = bool(d.approve);
  dbUpdate('AccessRequests', r.id, { status: approve ? 'approved' : 'denied' });
  if (approve) grantAccessLocal_(pet, { id: r.partnerId, name: r.partnerName }, 30, 'request');
  var partnerUser = isLocalId(r.partnerId) ? (dbFind('Partners', r.partnerId) || {}).userId : '';
  if (partnerUser) notify(partnerUser, 'info', 'Permintaan akses ' + (approve ? 'disetujui' : 'ditolak'), pet.name + ' (' + formatPetNo(pet.shareCode) + ')', '#/p/patients');
  return dbFind('AccessRequests', r.id);
}

function pets_accessRequests(ctx) {
  var mine = dbWhere('Pets', { ownerId: ctx.user.id }).map(function (p) { return p.id; });
  return newest(dbAll('AccessRequests', function (r) { return mine.indexOf(r.petId) >= 0 && r.status === 'pending'; }));
}

/* ------------------------------ Halaman publik ------------------------------ */

/** Profil terbatas dari QR statis: tanpa rekam medis, tanpa kontak pemilik. */
function public_petCard(ctx, d) {
  var pet = findPetByNo_(d.no);
  if (!pet || bool(pet.deceased)) fail('Kartu tidak ditemukan', 404);
  var rabies = newest(dbAll('Vaccinations', function (v) { return v.petId === pet.id && /rabies/i.test(v.name); }), 'date')[0];
  var lost = dbAll('LostFound', function (x) { return x.petId === pet.id && x.type === 'lost' && x.status === 'open'; })[0];
  var owner = dbFind('Users', pet.ownerId) || {};
  return {
    name: pet.name, species: pet.species, breed: pet.breed, sex: pet.sex, color: pet.color, photo: pet.photo,
    numberFormatted: formatPetNo(pet.shareCode), registeredCity: owner.city || '', issuer: setting('appName'),
    rabies: rabies ? { date: rabies.date, valid: !!(rabies.nextDue ? rabies.nextDue >= todayStr() : addDays(rabies.date, 365) >= todayStr()) } : null,
    lost: lost ? { since: String(lost.createdAt).slice(0, 10), lastSeen: lost.lastSeen } : null
  };
}

/** Penemu hewan mengirim pesan ke pemilik (tanpa login). Dibatasi 5 pesan/jam per hewan. */
function public_reportFound(ctx, d) {
  req(d, ['no', 'name', 'phone']);
  var pet = findPetByNo_(d.no);
  if (!pet) fail('Kartu tidak ditemukan', 404);
  var cache = CacheService.getScriptCache(), key = 'found_' + pet.id, n = num(cache.get(key));
  if (n >= 5) fail('Terlalu banyak laporan. Coba lagi nanti.', 429);
  cache.put(key, String(n + 1), 3600);
  var msg = 'Penemu: ' + str(d.name, 60) + ' · ' + str(d.phone, 20) + (d.location ? ' · Lokasi: ' + str(d.location, 120) : '') + (d.message ? ' · "' + str(d.message, 200) + '"' : '');
  notify(pet.ownerId, 'reminder', 'Seseorang menemukan ' + pet.name + '!', msg, '#/pets/' + pet.id);
  var owner = dbFind('Users', pet.ownerId);
  if (owner) sendEmail_(owner.email, 'Seseorang menemukan ' + pet.name, msg + '\nHubungi penemu secepatnya.');
  audit('', 'found_report', 'Pets', pet.id, msg.slice(0, 200));
  return { sent: true };
}


/* ===================== 10_Pets.gs ===================== */

/** Profil hewan, RME-H (rekam medis elektronik hewan), vaksin, resep, pengingat, file. */

var PET_FIELDS = ['name', 'species', 'breed', 'sex', 'birthDate', 'weightKg', 'color', 'sterilized', 'microchip', 'allergies', 'chronic', 'bloodType', 'behaviorNotes', 'photo', 'deceased'];

function pets_list(ctx) {
  var pets = dbWhere('Pets', { ownerId: ctx.user.id }).filter(function (p) { return !bool(p.deceased); });
  return pets.map(function (p) {
    p.age = ageText(p.birthDate);
    p.nextReminder = dbWhere('Reminders', { petId: p.id }).filter(function (r) { return !bool(r.done); })
      .sort(function (a, b) { return String(a.dueDate).localeCompare(String(b.dueDate)); })[0] || null;
    return p;
  });
}

/** Apakah user boleh membaca/menulis RME hewan ini? */
function petAccess_(ctx, pet) {
  if (!pet) return false;
  if (ctx.user.role === 'admin') return true;
  if (pet.ownerId === ctx.user.id) return true;
  if (ctx.user.role !== 'partner') return false;
  var partner = ctx.partner || dbFirst('Partners', { userId: ctx.user.id });
  if (!partner || !bool(partner.verified)) return false;
  // Akses permanen (diberi pemilik) atau sementara 30 hari (otomatis saat booking/chat/lab yang disetujui)
  var today = todayStr();
  return dbAll('PetAccess', function (a) { return a.petId === pet.id && a.partnerId === partner.id && !bool(a.revoked) && (!a.until || a.until >= today); }).length > 0;
}

function getPetChecked_(ctx, petId) {
  var pet = dbGet('Pets', petId, 'Hewan');
  if (!petAccess_(ctx, pet)) fail('Tidak punya akses ke rekam medis hewan ini. Minta pemilik membagikan akses.', 403);
  return pet;
}

function pets_get(ctx, d) {
  var fw = forwardRme_(ctx, 'pets.get', d.id, d); if (fw !== undefined) return fw;
  var pet = getPetChecked_(ctx, d.id);
  if (ctx.user.role === 'admin') audit(ctx.user.id, 'read_rme', 'Pets', pet.id);
  pet.age = ageText(pet.birthDate);
  pet.numberFormatted = formatPetNo(pet.shareCode);
  pet.owner = pick(dbFind('Users', pet.ownerId) || {}, ['id', 'name', 'phone', 'city']);
  var partnerName = partnerNameMap_();
  var records = newest(dbWhere('MedicalRecords', { petId: pet.id }), 'visitDate').map(function (r) { r.partnerName = r.partnerName || partnerName[r.partnerId] || ''; return r; });
  var vaccines = newest(dbWhere('Vaccinations', { petId: pet.id }), 'date').map(function (v) { v.partnerName = v.partnerName || partnerName[v.partnerId] || ''; return v; });
  var labs = newest(dbWhere('LabOrders', { petId: pet.id })).map(function (l) {
    return { id: l.id, tests: l.tests, status: l.status, partnerName: partnerName[l.partnerId] || '', releasedAt: l.releasedAt, createdAt: l.createdAt };
  });
  var out = {
    pet: pet,
    records: records,
    vaccines: vaccines,
    weights: dbWhere('Weights', { petId: pet.id }).sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }),
    prescriptions: newest(dbWhere('Prescriptions', { petId: pet.id })).map(function (p) { p.partnerName = p.partnerName || partnerName[p.partnerId] || ''; return p; }),
    labs: labs,
    services: records.filter(function (r) { return ['grooming', 'hotel', 'sitter'].indexOf(r.type) >= 0; }).map(function (r) { return { category: r.type, partnerName: r.partnerName, date: r.visitDate, partnerNotes: [r.objective, r.assessment].filter(String).join(' · ') }; }),
    reminders: dbWhere('Reminders', { petId: pet.id }).filter(function (r) { return !bool(r.done); }).sort(function (a, b) { return String(a.dueDate).localeCompare(String(b.dueDate)); })
  };
  if (pet.ownerId === ctx.user.id) {
    out.requests = dbAll('AccessRequests', function (r) { return r.petId === pet.id && r.status === 'pending'; });
    out.access = dbAll('PetAccess', function (a) { return a.petId === pet.id && !bool(a.revoked) && (!a.until || a.until >= todayStr()); }).map(function (a) { a.partnerName = a.partnerName || partnerName[a.partnerId] || ''; return a; });
  }
  return out;
}

function partnerNameMap_() {
  var m = {};
  dbAll('Partners').forEach(function (p) { m[p.id] = p.name; });
  return m;
}

function pets_save(ctx, d) {
  req(d, ['name', 'species']);
  var patch = {};
  PET_FIELDS.forEach(function (f) { if (d[f] !== undefined) patch[f] = typeof d[f] === 'string' ? str(d[f], 300) : d[f]; });
  if (d.id) {
    var pet = dbGet('Pets', d.id, 'Hewan');
    if (pet.ownerId !== ctx.user.id && ctx.user.role !== 'admin') fail('Bukan hewan milikmu', 403);
    var updated = dbUpdate('Pets', pet.id, patch);
    if (patch.weightKg && num(patch.weightKg) !== num(pet.weightKg)) dbInsert('Weights', { petId: pet.id, date: todayStr(), weightKg: num(patch.weightKg) });
    return updated;
  }
  patch.ownerId = ctx.user.id;
  patch.shareCode = newPetNo_(patch, ctx.user.city);
  patch.home = SHARD();
  var created = dbInsert('Pets', patch);
  if (patch.weightKg) dbInsert('Weights', { petId: created.id, date: todayStr(), weightKg: num(patch.weightKg) });
  generateReminders_(created);
  return created;
}

/** Jadwal preventif bawaan per spesies. Harus ditinjau penasihat medis sebelum produksi. */
function generateReminders_(pet) {
  var sp = String(pet.species).toLowerCase();
  var today = todayStr();
  var birth = pet.birthDate || '';
  var ageDays = birth ? Math.floor((Date.now() - new Date(birth + 'T00:00:00').getTime()) / 864e5) : 365;
  var list = [];
  function add(kind, title, date) { if (date >= today) list.push({ kind: kind, title: title, dueDate: date }); }
  if (sp === 'kucing' || sp === 'anjing') {
    var core = sp === 'kucing' ? 'Vaksin F3 (Tricat)' : 'Vaksin DHPPi';
    if (ageDays < 140 && birth) {
      [56, 84, 112].forEach(function (w, i) { add('vaccine', core + ' dosis ' + (i + 1), addDays(birth, w)); });
      add('vaccine', 'Vaksin Rabies', addDays(birth, 90));
    } else {
      add('vaccine', core + ' booster tahunan', addDays(today, 30));
      add('vaccine', 'Vaksin Rabies tahunan' + (bool(setting('rabies_endemic')) ? ' (wilayah endemis rabies)' : ''), addDays(today, bool(setting('rabies_endemic')) ? 7 : 30));
    }
    add('deworm', 'Obat cacing (tiap 3 bulan)', addDays(today, 7));
    add('flea', 'Obat kutu/kutu telinga (bulanan)', addDays(today, 14));
  } else {
    add('checkup', 'Pemeriksaan rutin ' + pet.species + ' (tiap 6 bulan)', addDays(today, 30));
  }
  list.forEach(function (r) {
    dbInsert('Reminders', { petId: pet.id, ownerId: pet.ownerId, kind: r.kind, title: r.title + ' — ' + pet.name, dueDate: r.dueDate, sent: false, done: false });
  });
}

function newShareCode_() { return isSharded() ? SHARD() + '-' + shortCode(6) : shortCode(8); }

function pets_byShareCode(ctx, d) {
  req(d, ['code']);
  var code0 = str(d.code).toUpperCase();
  var fw = forwardRme_(ctx, 'pets.byShareCode', code0, { code: code0 }); if (fw !== undefined) return fw;
  var pet = dbFirst('Pets', { shareCode: str(d.code).toUpperCase() });
  if (!pet) fail('Kode hewan tidak ditemukan', 404);
  if (!petAccess_(ctx, pet)) {
    return { pet: pick(pet, ['id', 'name', 'species', 'breed', 'sex', 'photo']), locked: true, message: 'Minta pemilik memberikan akses dari menu Hewanku > Bagikan akses.' };
  }
  return pets_get(ctx, { id: pet.id });
}

function pets_grantAccess(ctx, d) {
  req(d, ['petId', 'partnerId']);
  var pet = dbGet('Pets', d.petId, 'Hewan');
  if (pet.ownerId !== ctx.user.id) fail('Bukan hewan milikmu', 403);
  var partner = isLocalId(d.partnerId) ? dbGet('Partners', d.partnerId, 'Mitra') : { id: d.partnerId, name: str(d.partnerName, 100) };
  var existing = dbAll('PetAccess', function (a) { return a.petId === pet.id && a.partnerId === d.partnerId && !bool(a.revoked) && !a.until; })[0];
  if (existing) return existing;
  var a = dbInsert('PetAccess', { petId: pet.id, partnerId: d.partnerId, partnerName: partner.name, grantedBy: ctx.user.id, until: '', revoked: false });
  if (partner.userId) notify(partner.userId, 'info', 'Akses rekam medis diberikan', ctx.user.name + ' membagikan RME ' + pet.name, '#/p/patients');
  audit(ctx.user.id, 'grant_access', 'Pets', pet.id, d.partnerId);
  return a;
}

function pets_revokeAccess(ctx, d) {
  req(d, ['accessId']);
  var a = dbGet('PetAccess', d.accessId);
  var pet = dbGet('Pets', a.petId);
  if (pet.ownerId !== ctx.user.id) fail('Bukan hewan milikmu', 403);
  audit(ctx.user.id, 'revoke_access', 'Pets', pet.id, a.partnerId);
  return dbUpdate('PetAccess', a.id, { revoked: true });
}

function pets_addWeight(ctx, d) {
  req(d, ['petId', 'weightKg']);
  var fw = forwardRme_(ctx, 'pets.addWeight', d.petId, d); if (fw !== undefined) return fw;
  var pet = getPetChecked_(ctx, d.petId);
  dbUpdate('Pets', pet.id, { weightKg: num(d.weightKg) });
  return dbInsert('Weights', { petId: pet.id, date: str(d.date) || todayStr(), weightKg: num(d.weightKg) });
}

/** Catatan SOAP per kunjungan. Catatan yang dikunci hanya bisa ditambah addendum. */
function records_save(ctx, d) {
  req(d, ['petId', 'type']);
  var fw = forwardRme_(ctx, 'records.save', d.petId, d); if (fw !== undefined) return fw;
  var pet = getPetChecked_(ctx, d.petId);
  var partner = myPartner_(ctx);
  var fields = ['type', 'visitDate', 'subjective', 'objective', 'temp', 'pulse', 'resp', 'weightKg', 'bcs', 'assessment', 'diagnosisCode', 'diagnosisName', 'plan', 'nextControl', 'refType', 'refId'];
  var rec = pick(d, fields);
  for (var k in rec) if (typeof rec[k] === 'string') rec[k] = str(rec[k], 3000);
  if (rec.diagnosisCode) rec.diagnosisCode = String(rec.diagnosisCode).toUpperCase();
  rec.visitDate = rec.visitDate || todayStr();
  if (d.id) {
    var old = dbGet('MedicalRecords', d.id);
    if (bool(old.locked)) fail('Catatan sudah dikunci. Gunakan addendum.');
    if (old.partnerId !== partner.id) fail('Hanya penulis yang bisa mengubah', 403);
    rec.locked = bool(d.lock);
    return dbUpdate('MedicalRecords', old.id, rec);
  }
  rec.petId = pet.id; rec.partnerId = partner.id; rec.partnerName = partner.name; rec.authorUserId = ctx.user.id; rec.locked = bool(d.lock);
  var created = dbInsert('MedicalRecords', rec);
  if (rec.weightKg) { dbInsert('Weights', { petId: pet.id, date: rec.visitDate, weightKg: num(rec.weightKg) }); dbUpdate('Pets', pet.id, { weightKg: num(rec.weightKg) }); }
  if (rec.nextControl) dbInsert('Reminders', { petId: pet.id, ownerId: pet.ownerId, kind: 'control', title: 'Kontrol ke ' + partner.name + ' — ' + pet.name, dueDate: rec.nextControl, sent: false, done: false });
  notify(pet.ownerId, 'transaction', 'Rekam medis ' + pet.name + ' diperbarui', partner.name + ': ' + (rec.diagnosisName || rec.assessment || rec.type), '#/pets/' + pet.id);
  audit(ctx.user.id, 'write_rme', 'MedicalRecords', created.id, pet.id);
  return created;
}

function records_addendum(ctx, d) {
  req(d, ['id', 'text']);
  var fw = forwardRme_(ctx, 'records.addendum', d.id, d); if (fw !== undefined) return fw;
  var r = dbGet('MedicalRecords', d.id);
  getPetChecked_(ctx, r.petId);
  var add = (r.addendum ? r.addendum + '\n' : '') + '[' + nowIso().slice(0, 16) + ' ' + ctx.user.name + '] ' + str(d.text, 1000);
  return dbUpdate('MedicalRecords', r.id, { addendum: add });
}

function records_list(ctx, d) {
  var fw = forwardRme_(ctx, 'records.list', d.petId, d); if (fw !== undefined) return fw;
  getPetChecked_(ctx, d.petId);
  return newest(dbWhere('MedicalRecords', { petId: d.petId }), 'visitDate');
}

function vaccines_save(ctx, d) {
  req(d, ['petId', 'name', 'date']);
  var fw = forwardRme_(ctx, 'vaccines.save', d.petId, d); if (fw !== undefined) return fw;
  var pet = getPetChecked_(ctx, d.petId);
  var partnerId = '', partnerNm = '';
  if (ctx.user.role === 'partner') { var pp = myPartner_(ctx); partnerId = pp.id; partnerNm = pp.name; }
  var v = dbInsert('Vaccinations', {
    petId: pet.id, kind: str(d.kind) || 'vaccine', name: str(d.name, 100), batch: str(d.batch, 60),
    date: str(d.date), nextDue: str(d.nextDue), partnerId: partnerId, partnerName: partnerNm, notes: str(d.notes, 300) + (partnerId ? '' : ' (dicatat pemilik)')
  });
  // tandai pengingat sejenis selesai, buat pengingat berikutnya
  dbAll('Reminders', function (r) { return r.petId === pet.id && r.kind === (d.kind || 'vaccine') && !bool(r.done) && r.dueDate <= addDays(d.date, 30); })
    .forEach(function (r) { dbUpdate('Reminders', r.id, { done: true }); });
  if (d.nextDue) dbInsert('Reminders', { petId: pet.id, ownerId: pet.ownerId, kind: str(d.kind) || 'vaccine', title: d.name + ' berikutnya — ' + pet.name, dueDate: d.nextDue, sent: false, done: false });
  return v;
}

/** E-resep. items: [{name, dose, route, freq, days, qty}] */
function prescriptions_save(ctx, d) {
  req(d, ['petId', 'items']);
  var fw = forwardRme_(ctx, 'prescriptions.save', d.petId, d); if (fw !== undefined) return fw;
  var pet = getPetChecked_(ctx, d.petId);
  var partner = myPartner_(ctx);
  if (!isMedic_(partner)) fail('Hanya dokter hewan/klinik yang dapat menulis resep', 403);
  var items = (d.items || []).filter(function (i) { return i && i.name; }).slice(0, 20);
  if (!items.length) fail('Resep kosong');
  var warnings = drugWarnings_(pet, items);
  var rx = dbInsert('Prescriptions', {
    petId: pet.id, recordId: str(d.recordId), partnerId: partner.id, partnerName: partner.name, items: items, notes: str(d.notes, 500),
    validUntil: str(d.validUntil) || addDays(todayStr(), 30), status: 'active'
  });
  notify(pet.ownerId, 'transaction', 'E-resep untuk ' + pet.name, 'Tebus di menu Toko & Apotek', '#/shop?rx=' + rx.id);
  rx.warnings = warnings;
  return rx;
}

/** Peringatan sederhana obat berbahaya per spesies (tidak menggantikan penilaian dokter). */
function drugWarnings_(pet, items) {
  var sp = String(pet.species).toLowerCase();
  var rules = {
    kucing: ['parasetamol', 'paracetamol', 'acetaminophen', 'permetrin', 'permethrin', 'ibuprofen', 'aspirin'],
    anjing: ['xylitol', 'ibuprofen', 'naproxen', 'parasetamol', 'paracetamol']
  };
  var bad = rules[sp] || [];
  var out = [];
  items.forEach(function (i) {
    var n = String(i.name).toLowerCase();
    bad.forEach(function (b) { if (n.indexOf(b) >= 0) out.push(i.name + ' berisiko untuk ' + sp + '. Periksa kembali.'); });
    if (pet.allergies && String(pet.allergies).toLowerCase().indexOf(n.split(' ')[0]) >= 0) out.push('Pasien tercatat alergi: ' + pet.allergies);
  });
  return out;
}

function prescriptions_mine(ctx) {
  var petIds = dbWhere('Pets', { ownerId: ctx.user.id }).map(function (p) { return p.id; });
  var names = partnerNameMap_();
  return newest(dbAll('Prescriptions', function (r) { return petIds.indexOf(r.petId) >= 0; })).map(function (r) {
    r.partnerName = r.partnerName || names[r.partnerId] || '';
    r.petName = (dbFind('Pets', r.petId) || {}).name;
    if (r.status === 'active' && r.validUntil < todayStr()) r.status = 'expired';
    return r;
  });
}

function reminders_list(ctx) {
  return dbAll('Reminders', function (r) { return r.ownerId === ctx.user.id && !bool(r.done); })
    .sort(function (a, b) { return String(a.dueDate).localeCompare(String(b.dueDate)); });
}

function reminders_done(ctx, d) {
  var r = dbGet('Reminders', d.id);
  if (r.ownerId !== ctx.user.id) fail('Tidak punya akses', 403);
  return dbUpdate('Reminders', r.id, { done: true });
}

/** Upload file (base64) ke Google Drive. private=true untuk dokumen medis/izin. */
function files_upload(ctx, d) {
  req(d, ['name', 'mime', 'base64']);
  if (String(d.base64).length > 7 * 1024 * 1024) fail('File maksimal ±5 MB');
  var allowed = /^(image\/(png|jpeg|webp|gif)|application\/pdf)$/;
  if (!allowed.test(d.mime)) fail('Tipe file harus gambar atau PDF');
  var folderId = prop('DRIVE_FOLDER_ID');
  var folder = folderId ? DriveApp.getFolderById(folderId) : DriveApp.getRootFolder();
  var blob = Utilities.newBlob(Utilities.base64Decode(String(d.base64).replace(/^data:[^,]+,/, '')), d.mime, str(d.name, 100));
  var file = folder.createFile(blob);
  var isPrivate = bool(d.private);
  if (!isPrivate) file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  var rec = dbInsert('Files', { ownerId: ctx.user.id, driveId: file.getId(), name: str(d.name, 100), mime: d.mime, refType: str(d.refType), refId: str(d.refId), private: isPrivate });
  return { id: rec.id, url: isPrivate ? '' : 'https://drive.google.com/thumbnail?id=' + file.getId() + '&sz=w1000' };
}

/** Ambil file privat sebagai base64 bila berhak. */
function files_get(ctx, d) {
  var f = dbGet('Files', d.id, 'File');
  var ok = f.ownerId === ctx.user.id || ctx.user.role === 'admin' || !bool(f.private);
  if (!ok && f.refType === 'lab') {
    var lab = dbFind('LabOrders', f.refId);
    if (lab && lab.ownerId === ctx.user.id) { checkPin_(ctx.user, d.pin); ok = true; }
  }
  if (!ok && f.refType === 'pet') ok = petAccess_(ctx, dbFind('Pets', f.refId));
  if (!ok) fail('Tidak punya akses ke file ini', 403);
  var blob = DriveApp.getFileById(f.driveId).getBlob();
  return { name: f.name, mime: f.mime, base64: Utilities.base64Encode(blob.getBytes()) };
}


/* ===================== 11_Partners.gs ===================== */

/** Mitra (dokter, klinik, groomer, hotel, toko, lab), layanan, jadwal & kuota, ulasan. */

function partnerCard_(p) {
  return pick(p, ['id', 'type', 'types', 'name', 'city', 'address', 'photo', 'rating', 'ratingCount', 'online', 'chatPrice', 'specialties', 'species', 'open24h', 'homeVisit', 'bio', 'lat', 'lng', 'verified']);
}

function partners_search(ctx, d) {
  var q = str(d.q).toLowerCase();
  var city = str(d.city).toLowerCase();
  var categoryPartners = null;
  if (d.category) {
    categoryPartners = {};
    dbAll('Services', function (s) { return s.category === d.category && bool(s.active); }).forEach(function (s) { categoryPartners[s.partnerId] = true; });
  }
  var rows = dbAll('Partners', function (p) {
    if (!bool(p.verified)) return false;
    if (d.type && !hasType_(p, d.type)) return false;
    if (categoryPartners && !categoryPartners[p.id]) return false;
    if (city && String(p.city).toLowerCase().indexOf(city) < 0) return false;
    if (d.open24h && !bool(p.open24h)) return false;
    if (d.homeVisit && !bool(p.homeVisit)) return false;
    if (d.species && (p.species || []).indexOf(d.species) < 0) return false;
    if (q) {
      var hay = [p.name, p.city, p.address, p.bio, (p.specialties || []).join(' ')].join(' ').toLowerCase();
      if (hay.indexOf(q) < 0) return false;
    }
    return true;
  });
  if (d.lat && d.lng) {
    rows.forEach(function (p) { p.distanceKm = p.lat ? Math.round(distKm_(num(d.lat), num(d.lng), num(p.lat), num(p.lng)) * 10) / 10 : null; });
    rows.sort(function (a, b) { return (a.distanceKm === null ? 9999 : a.distanceKm) - (b.distanceKm === null ? 9999 : b.distanceKm); });
  } else {
    rows.sort(function (a, b) { return num(b.rating) * Math.log(1 + num(b.ratingCount)) - num(a.rating) * Math.log(1 + num(a.ratingCount)); });
  }
  return paginate(rows.map(function (p) { var c = partnerCard_(p); c.distanceKm = p.distanceKm; return c; }), d);
}

function distKm_(lat1, lon1, lat2, lon2) {
  var R = 6371, dLat = (lat2 - lat1) * Math.PI / 180, dLon = (lon2 - lon1) * Math.PI / 180;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function partners_get(ctx, d) {
  var p = dbGet('Partners', d.id, 'Mitra');
  if (!bool(p.verified) && !(ctx.user && (ctx.user.role === 'admin' || ctx.user.id === p.userId))) fail('Mitra belum terverifikasi', 404);
  return {
    partner: partnerCard_(p),
    services: dbAll('Services', function (s) { return s.partnerId === p.id && bool(s.active); }),
    reviews: newest(dbAll('Reviews', function (r) { return r.partnerId === p.id && !bool(r.hidden); })).slice(0, 20).map(function (r) {
      r.userName = String((dbFind('Users', r.userId) || {}).name || 'Pengguna').split(' ')[0];
      return r;
    }),
    products: hasAnyType_(p, ['shop', 'pharmacy', 'clinic', 'vet']) ? dbAll('Products', function (x) { return x.partnerId === p.id && bool(x.active) && bool(x.listed); }).slice(0, 30) : [],
    events: dbAll('Events', function (e) { return e.partnerId === p.id && bool(e.active) && e.date >= todayStr(); })
  };
}

function partners_me(ctx) {
  var p = myPartner_(ctx);
  return { partner: p, services: services_mine(ctx), user: publicUser_(ctx.user) };
}

function partners_update(ctx, d) {
  var p = myPartner_(ctx);
  // Data legal & rekening hanya lewat partners.saveOnboarding (diverifikasi admin), bukan di sini.
  var fields = ['name', 'city', 'address', 'lat', 'lng', 'phone', 'bio', 'specialties', 'species', 'open24h', 'homeVisit', 'chatPrice', 'photo'];
  var patch = pick(d, fields);
  ['name', 'city', 'address', 'phone', 'bio'].forEach(function (k) { if (patch[k] !== undefined) patch[k] = str(patch[k], 500); });
  if (typeof patch.specialties === 'string') patch.specialties = patch.specialties.split(',').map(function (s) { return s.trim(); }).filter(String);
  if (typeof patch.species === 'string') patch.species = patch.species.split(',').map(function (s) { return s.trim().toLowerCase(); }).filter(String);
  if (patch.chatPrice !== undefined) patch.chatPrice = Math.max(0, num(patch.chatPrice));
  return dbUpdate('Partners', p.id, patch);
}

function partners_setOnline(ctx, d) {
  var p = myPartner_(ctx);
  if (!bool(p.verified)) fail('Akun belum diverifikasi admin');
  return dbUpdate('Partners', p.id, { online: bool(d.online) });
}

var SERVICE_CATEGORIES = ['clinic', 'homevisit', 'vaccine', 'grooming', 'hotel', 'sitter', 'lab'];

function services_mine(ctx) {
  var p = myPartner_(ctx);
  return dbWhere('Services', { partnerId: p.id });
}

function services_save(ctx, d) {
  req(d, ['name', 'category', 'price']);
  if (SERVICE_CATEGORIES.indexOf(d.category) < 0) fail('Kategori layanan tidak valid');
  var p = myPartner_(ctx);
  var row = {
    category: d.category, name: str(d.name, 100), description: str(d.description, 500),
    price: Math.max(0, num(d.price)), durationMin: num(d.durationMin, 30), sizePricing: d.sizePricing || null,
    active: d.active === undefined ? true : bool(d.active)
  };
  if (d.id) {
    var s = dbGet('Services', d.id);
    if (s.partnerId !== p.id) fail('Bukan layananmu', 403);
    return dbUpdate('Services', s.id, row);
  }
  row.partnerId = p.id;
  return dbInsert('Services', row);
}

function services_delete(ctx, d) {
  var p = myPartner_(ctx);
  var s = dbGet('Services', d.id);
  if (s.partnerId !== p.id) fail('Bukan layananmu', 403);
  return dbUpdate('Services', s.id, { active: false });
}

/** Jadwal tersedia untuk 1 mitra (opsional per layanan), mulai hari ini. */
function schedules_list(ctx, d) {
  req(d, ['partnerId']);
  var from = str(d.from) || todayStr();
  var to = addDays(from, num(d.days, 14));
  return dbAll('Schedules', function (s) {
    return s.partnerId === d.partnerId && (!d.serviceId || !s.serviceId || s.serviceId === d.serviceId) && s.date >= from && s.date <= to;
  }).sort(function (a, b) { return (a.date + a.start).localeCompare(b.date + b.start); }).map(function (s) {
    s.remaining = num(s.quota) - num(s.booked);
    s.past = s.date === todayStr() && String(s.end) < Utilities.formatDate(new Date(), tz_(), 'HH:mm');
    return s;
  });
}

function schedules_save(ctx, d) {
  req(d, ['date', 'start', 'end', 'quota']);
  var p = myPartner_(ctx);
  var row = { serviceId: str(d.serviceId), date: str(d.date), start: str(d.start), end: str(d.end), quota: Math.max(1, num(d.quota)), location: str(d.location, 100) || p.name };
  if (d.id) {
    var s = dbGet('Schedules', d.id);
    if (s.partnerId !== p.id) fail('Bukan jadwalmu', 403);
    if (row.quota < num(s.booked)) fail('Kuota tidak boleh lebih kecil dari jumlah yang sudah booking');
    return dbUpdate('Schedules', s.id, row);
  }
  row.partnerId = p.id; row.booked = 0;
  return dbInsert('Schedules', row);
}

/** Buat jadwal berulang: weekdays [1..7] (1=Senin), untuk N hari ke depan. */
function schedules_generate(ctx, d) {
  req(d, ['weekdays', 'start', 'end', 'quota']);
  var p = myPartner_(ctx);
  var days = Math.min(num(d.days, 14), 60);
  var created = 0;
  var existing = {};
  dbWhere('Schedules', { partnerId: p.id }).forEach(function (s) { existing[s.date + s.start + s.serviceId] = 1; });
  for (var i = 0; i < days; i++) {
    var date = addDays(todayStr(), i);
    var wd = new Date(date + 'T00:00:00').getDay() || 7;
    if (d.weekdays.indexOf(wd) < 0) continue;
    if (existing[date + d.start + str(d.serviceId)]) continue;
    dbInsert('Schedules', { partnerId: p.id, serviceId: str(d.serviceId), date: date, start: d.start, end: d.end, quota: num(d.quota), booked: 0, location: str(d.location) || p.name });
    created++;
  }
  return { created: created };
}

function schedules_delete(ctx, d) {
  var p = myPartner_(ctx);
  var s = dbGet('Schedules', d.id);
  if (s.partnerId !== p.id) fail('Bukan jadwalmu', 403);
  if (num(s.booked) > 0) fail('Jadwal sudah ada yang booking, tidak bisa dihapus');
  return dbDelete('Schedules', s.id);
}

function reviews_create(ctx, d) {
  req(d, ['refType', 'refId', 'rating']);
  var table = { booking: 'Bookings', consult: 'Consultations', order: 'Orders' }[d.refType];
  if (!table) fail('Jenis ulasan tidak valid');
  var ref = dbGet(table, d.refId);
  if (ref.ownerId !== ctx.user.id) fail('Tidak punya akses', 403);
  var doneStatus = { Bookings: 'done', Consultations: 'done', Orders: 'delivered' }[table];
  if (ref.status !== doneStatus) fail('Ulasan bisa diberikan setelah layanan selesai');
  if (dbFirst('Reviews', { refType: d.refType, refId: d.refId })) fail('Sudah memberi ulasan');
  var rating = Math.min(5, Math.max(1, Math.round(num(d.rating))));
  var r = dbInsert('Reviews', { userId: ctx.user.id, partnerId: ref.partnerId, refType: d.refType, refId: d.refId, rating: rating, comment: str(d.comment, 500), hidden: false });
  var p = dbFind('Partners', ref.partnerId);
  var count = num(p.ratingCount) + 1;
  dbUpdate('Partners', p.id, { rating: Math.round(((num(p.rating) * num(p.ratingCount)) + rating) / count * 10) / 10, ratingCount: count });
  return r;
}

function reviews_list(ctx, d) {
  return paginate(newest(dbAll('Reviews', function (r) { return r.partnerId === d.partnerId && !bool(r.hidden); })), d);
}


/* ===================== 12_Bookings.gs ===================== */

/** Booking layanan: klinik, home visit, vaksin, grooming, pet hotel, sitter. Pola 3 langkah: tanggal → sesi → hewan. */

function sizeOf_(pet) {
  var w = num(pet.weightKg);
  return w <= 0 ? 'M' : w < 5 ? 'S' : w < 15 ? 'M' : 'L';
}

function servicePrice_(service, pet) {
  var sp = service.sizePricing;
  if (sp && typeof sp === 'object') {
    var s = sizeOf_(pet);
    if (sp[s] !== undefined && sp[s] !== '') return num(sp[s]);
  }
  return num(service.price);
}

function commissionRate_(partner, category) {
  if (partner.commissionRate !== '' && partner.commissionRate !== null && partner.commissionRate !== undefined) return num(partner.commissionRate);
  return num(setting(CATEGORY_COMMISSION[category] || 'commission_clinic'));
}

/** Diskon member + voucher + poin. Mengembalikan {discount, pointsUsed, voucher}. */
function applyDiscounts_(user, base, category, d) {
  var discount = 0, voucher = null, pointsUsed = 0;
  // poin & membership tersimpan di kota asal pengguna
  var info = isRemoteUser_(user.id) ? callShard(shardOf(user.id), 'userInfo', { userId: user.id }) : user;
  if (info.membershipUntil && info.membershipUntil >= todayStr()) {
    var plan = dbAll('MembershipPlans', function (p) { return bool(p.active); })[0];
    if (plan) {
      var pct = category === 'consult_chat' ? num(plan.chatDiscountPct) : num(plan.serviceDiscountPct);
      discount += Math.round(base * pct / 100);
    }
  }
  if (d.voucherCode) {
    voucher = voucherValidate_(d.voucherCode, base, category);
    discount += voucher.amount;
  }
  discount = Math.min(discount, base);
  if (bool(d.usePoints)) {
    pointsUsed = Math.min(num(info.points), base - discount);
    discount += pointsUsed;
  }
  return { discount: discount, voucher: voucher, pointsUsed: pointsUsed };
}

function bookings_create(ctx, d) {
  req(d, ['partnerId', 'serviceId', 'scheduleId', 'petId']);
  if (!bool(d.consent)) fail('Setujui pembagian rekam medis ke mitra untuk melanjutkan');
  var partner = dbGet('Partners', d.partnerId, 'Mitra');
  if (!bool(partner.verified)) fail('Mitra belum aktif');
  var service = dbGet('Services', d.serviceId, 'Layanan');
  if (service.partnerId !== partner.id || !bool(service.active)) fail('Layanan tidak tersedia');
  var sched = dbGet('Schedules', d.scheduleId, 'Jadwal');
  if (sched.partnerId !== partner.id) fail('Jadwal tidak valid');
  if (sched.serviceId && sched.serviceId !== service.id) fail('Jadwal bukan untuk layanan ini');
  if (sched.date < todayStr()) fail('Jadwal sudah lewat');
  if (num(sched.booked) >= num(sched.quota)) fail('Kuota sesi ini sudah penuh. Pilih sesi lain.');
  var pet = ensurePet_(ctx, d.petId);
  if (pet.ownerId !== ctx.user.id) fail('Bukan hewan milikmu', 403);
  if (service.category === 'homevisit' && !str(d.address)) fail('Alamat kunjungan wajib diisi');

  var price = servicePrice_(service, pet);
  var fee = num(setting('booking_fee'));
  var disc = applyDiscounts_(ctx.user, price, service.category, d);
  var amount = Math.max(0, price - disc.discount) + fee;
  var commission = Math.round(price * commissionRate_(partner, service.category));

  dbUpdate('Schedules', sched.id, { booked: num(sched.booked) + 1 });
  var b = dbInsert('Bookings', {
    code: shortCode(6), ownerId: ctx.user.id, petId: pet.id, partnerId: partner.id, serviceId: service.id, scheduleId: sched.id,
    category: service.category, date: sched.date, start: sched.start, address: str(d.address, 300), notes: str(d.notes, 500),
    status: 'pending_payment', amount: amount, discount: disc.discount, commission: commission, payMethod: 'app', walkIn: false, consent: true
  });
  consumeDiscounts_(ctx.user, disc);
  var pay = payments_create_(ctx.user, 'booking', b.id, amount, service.name + ' — ' + partner.name + ' (' + sched.date + ' ' + sched.start + ')');
  return { booking: dbFind('Bookings', b.id), payment: pay };
}

function consumeDiscounts_(user, disc) {
  if (disc.pointsUsed) {
    if (isRemoteUser_(user.id)) queueShard(shardOf(user.id), 'adjustPoints', { userId: user.id, delta: -disc.pointsUsed });
    else { var fresh = dbFind('Users', user.id); dbUpdate('Users', user.id, { points: num(fresh.points) - disc.pointsUsed }); }
  }
  if (disc.voucher) dbUpdate('Vouchers', disc.voucher.id, { used: num(disc.voucher.used) + 1 });
}

/** Dipanggil saat pembayaran booking lunas. */
function bookings_onPaid_(b) {
  dbUpdate('Bookings', b.id, { status: 'paid' });
  var partner = dbFind('Partners', b.partnerId);
  var pet = dbFind('Pets', b.petId) || {};
  var gross = b.amount - num(setting('booking_fee'));
  ledgerHold_(partner.id, 'booking', b.id, gross + num(b.discount), b.commission);
  grantAccess_(pet, partner, 30, 'booking');
  notify(partner.userId, 'transaction', 'Booking baru: ' + pet.name, b.date + ' ' + b.start + ' · kode ' + b.code, '#/p/bookings');
  notify(b.ownerId, 'transaction', 'Booking dikonfirmasi', partner.name + ', ' + b.date + ' ' + b.start + '. Tunjukkan kode ' + b.code + ' saat datang.', '#/activity/booking/' + b.id);
}

function bookingView_(b) {
  var s = dbFind('Services', b.serviceId) || {};
  var p = dbFind('Partners', b.partnerId) || {};
  var pet = dbFind('Pets', b.petId) || {};
  var o = dbFind('Users', b.ownerId) || {};
  b.serviceName = s.name; b.partnerName = p.name; b.partnerAddress = p.address; b.partnerPhone = p.phone;
  b.petName = pet.name; b.petSpecies = pet.species; b.petShareCode = pet.shareCode; b.ownerName = o.name; b.ownerPhone = o.phone;
  b.reviewed = !!dbFirst('Reviews', { refType: 'booking', refId: b.id });
  return b;
}

function bookings_mine(ctx, d) {
  var rows = newest(dbAll('Bookings', function (b) { return b.ownerId === ctx.user.id && (!d.category || b.category === d.category); }));
  return rows.map(bookingView_);
}

function bookingChecked_(ctx, id) {
  var b = dbGet('Bookings', id, 'Booking');
  if (ctx.user.role === 'admin' || b.ownerId === ctx.user.id) return b;
  if (ctx.user.role === 'partner' && myPartner_(ctx).id === b.partnerId) return b;
  fail('Tidak punya akses', 403);
}

function bookings_get(ctx, d) {
  var b = bookingChecked_(ctx, d.id);
  var v = bookingView_(b);
  var pay = b.paymentId ? dbFind('Payments', b.paymentId) : null;
  v.payment = pay ? pick(pay, ['id', 'status', 'link', 'amount']) : null;
  return v;
}

function bookings_cancel(ctx, d) {
  var b = bookingChecked_(ctx, d.id);
  if (['done', 'cancelled', 'refunded', 'refund_requested'].indexOf(b.status) >= 0) fail('Booking tidak bisa dibatalkan');
  var byPartner = ctx.user.role === 'partner';
  var sched = dbFind('Schedules', b.scheduleId);
  if (sched) dbUpdate('Schedules', sched.id, { booked: Math.max(0, num(sched.booked) - 1) });
  if (b.status === 'pending_payment') {
    var pay = dbFind('Payments', b.paymentId);
    if (pay && pay.status === 'pending') dbUpdate('Payments', pay.id, { status: 'cancelled' });
    return dbUpdate('Bookings', b.id, { status: 'cancelled' });
  }
  // sudah dibayar → ajukan refund (diproses admin di dashboard Mayar)
  var hoursLeft = (new Date(b.date + 'T' + (b.start || '00:00') + ':00').getTime() - Date.now()) / 36e5;
  if (!byPartner && hoursLeft < 24 && ctx.user.role !== 'admin') fail('Pembatalan oleh pemilik maksimal 24 jam sebelum jadwal. Hubungi CS untuk kendala lain.');
  dbUpdate('Bookings', b.id, { status: 'refund_requested' });
  ledgerCancel_('booking', b.id);
  dbInsert('Disputes', { userId: ctx.user.id, refType: 'booking', refId: b.id, reason: (byPartner ? 'Dibatalkan mitra: ' : 'Dibatalkan pemilik: ') + str(d.reason, 300), status: 'open' });
  notifyAdmins_('Permintaan refund booking', b.code + ' ' + rupiah(b.amount), '#/admin/disputes');
  notify(byPartner ? b.ownerId : dbFind('Partners', b.partnerId).userId, 'transaction', 'Booking dibatalkan', 'Kode ' + b.code + '. Refund diproses admin.', '#/activity');
  return dbFind('Bookings', b.id);
}

function bookings_partnerList(ctx, d) {
  var p = myPartner_(ctx);
  var rows = dbAll('Bookings', function (b) {
    if (b.partnerId !== p.id) return false;
    if (d.date && b.date !== d.date) return false;
    if (d.status && b.status !== d.status) return false;
    return b.status !== 'pending_payment';
  });
  rows.sort(function (a, b) { return (a.date + a.start).localeCompare(b.date + b.start); });
  if (d.upcoming) rows = rows.filter(function (b) { return b.date >= todayStr(); });
  return rows.map(bookingView_);
}

function bookings_checkIn(ctx, d) {
  var p = myPartner_(ctx);
  var b = d.code ? dbFirst('Bookings', { code: str(d.code).toUpperCase(), partnerId: p.id }) : dbFind('Bookings', d.id);
  if (!b || b.partnerId !== p.id) fail('Booking tidak ditemukan', 404);
  if (b.status !== 'paid') fail('Status booking: ' + b.status);
  return bookingView_(dbUpdate('Bookings', b.id, { status: 'checked_in' }));
}

/** Selesaikan layanan. Opsional menulis catatan SOAP sekaligus. */
function bookings_complete(ctx, d) {
  var p = myPartner_(ctx);
  var b = dbGet('Bookings', d.id, 'Booking');
  if (b.partnerId !== p.id) fail('Tidak punya akses', 403);
  if (['paid', 'checked_in'].indexOf(b.status) < 0) fail('Status booking: ' + b.status);
  dbUpdate('Bookings', b.id, { status: 'done', partnerNotes: str(d.partnerNotes, 1000), beforePhoto: str(d.beforePhoto), afterPhoto: str(d.afterPhoto) });
  var pet = dbFind('Pets', b.petId);
  if (d.record && isMedic_(p)) {
    var rec = d.record; rec.petId = b.petId; rec.type = rec.type || 'visit'; rec.refType = 'booking'; rec.refId = b.id;
    records_save(ctx, rec);
  } else if (['grooming', 'hotel', 'sitter'].indexOf(b.category) >= 0) {
    insertRecord_({
      petId: b.petId, partnerId: p.id, partnerName: p.name, authorUserId: ctx.user.id, visitDate: b.date, type: b.category,
      subjective: '', objective: str(d.partnerNotes, 1000), assessment: str(d.finding, 300), plan: '', refType: 'booking', refId: b.id, locked: true
    }, p.name);
    if (str(d.finding)) {
      notify(b.ownerId, 'reminder', 'Temuan saat ' + b.category + ': ' + pet.name, str(d.finding, 200) + '. Konsultasikan ke dokter hewan — ada diskon chat untukmu.', '#/consult/new?pet=' + pet.id);
    }
    if (b.category === 'grooming') addReminder_(pet, 'grooming', 'Grooming berikutnya — ' + pet.name, addDays(todayStr(), 42));
  }
  if (b.category === 'vaccine' && d.vaccine) {
    var v = d.vaccine; v.petId = b.petId; v.date = v.date || todayStr();
    vaccines_save(ctx, v);
  }
  if (!bool(b.walkIn)) {
    ledgerRelease_('booking', b.id);
    awardPoints_(b.ownerId, b.amount);
    notify(b.ownerId, 'transaction', 'Layanan selesai', 'Bagaimana pengalamanmu di ' + p.name + '? Beri ulasan.', '#/activity/booking/' + b.id);
  }
  return bookingView_(dbFind('Bookings', b.id));
}

/**
 * Pasien datang langsung (walk-in). Klinik mencatat di sistem tanpa komisi platform
 * (prinsip "bawa pasienmu"): pembayaran tunai/QRIS milik klinik, tetap masuk RME-H.
 */
function bookings_walkIn(ctx, d) {
  var p = myPartner_(ctx);
  if (!bool(p.verified)) fail('Akun belum diverifikasi');
  var pet;
  if (d.shareCode) d.shareCode = normalizePetNo_(d.shareCode).code || str(d.shareCode).toUpperCase();
  if (d.shareCode && !isLocalId(d.shareCode)) {
    var att = callShard(shardOf(d.shareCode), 'walkinAttach', { shareCode: d.shareCode, partner: { id: p.id, name: p.name } });
    pet = upsertShadowPet_(att.pet);
  } else if (d.shareCode) {
    pet = findPetByNo_(d.shareCode);
    if (!pet) fail('Nomor ID hewan tidak ditemukan');
  } else {
    req(d, ['ownerName', 'ownerPhone', 'petName', 'species']);
    var phone = str(d.ownerPhone, 20);
    var owner = dbFirst('Users', { phone: phone });
    if (!owner) {
      var salt = uid('s');
      owner = dbInsert('Users', {
        email: str(d.ownerEmail).toLowerCase() || ('walkin+' + phone + '@pawcare.local'), phone: phone, name: str(d.ownerName, 80), role: 'owner',
        passHash: hashSecret(uid('x'), salt), salt: salt, status: 'invited', referralCode: shortCode(7), points: 0, city: p.city, home: SHARD()
      });
      if (d.ownerEmail) registerInMaster_(str(d.ownerEmail).toLowerCase(), false);
    }
    var newPet = { ownerId: owner.id, name: str(d.petName, 60), species: str(d.species, 30), breed: str(d.breed, 60), sex: str(d.sex), weightKg: num(d.weightKg) || '', home: SHARD() };
    newPet.shareCode = newPetNo_(newPet, owner.city || p.city);
    pet = dbInsert('Pets', newPet);
    generateReminders_(pet);
  }
  var service = d.serviceId ? dbGet('Services', d.serviceId) : null;
  var b = dbInsert('Bookings', {
    code: shortCode(6), ownerId: pet.ownerId, petId: pet.id, partnerId: p.id, serviceId: service ? service.id : '', scheduleId: '',
    category: service ? service.category : 'clinic', date: todayStr(), start: Utilities.formatDate(new Date(), tz_(), 'HH:mm'),
    notes: str(d.notes, 500), status: 'checked_in', amount: num(d.amount) || (service ? num(service.price) : 0), discount: 0, commission: 0,
    payMethod: str(d.payMethod) || 'cash', walkIn: true, consent: true
  });
  if (isLocalId(pet.id)) grantAccessLocal_(pet, p, 0, 'walkin');
  return bookingView_(b);
}


/* ===================== 13_Consult.gs ===================== */

/**
 * Konsultasi chat & video dengan dokter hewan + DISPATCH ala Halodoc/Gojek:
 *  1. Pemilik memilih dokter tertentu ATAU "dokter mana saja yang tersedia", dan waktu: sekarang atau slot terjadwal.
 *  2. Setelah bayar (dan saat slot tiba), dokter pilihan mendapat tawaran. Jika tidak merespons dalam
 *     `dispatch_seconds` (bawaan 30 detik), tawaran dibuka ke SEMUA dokter yang online & sesuai spesies.
 *  3. Dokter pertama yang menekan "Ambil" mendapatkan konsultasi (dikunci, tidak bisa dobel).
 *  Pembayaran dikunci di escrow; bagian dokter dicatat atas nama dokter yang benar-benar melayani.
 */

function dispatchSeconds_() { return num(setting('dispatch_seconds'), 30); }
function secondsSince_(iso) { return iso ? (Date.now() - new Date(iso).getTime()) / 1000 : Infinity; }

/** Dokter yang boleh menerima tawaran konsultasi ini sekarang. */
function eligibleVet_(p, c, petSpecies) {
  if (!isMedic_(p) || !bool(p.verified) || num(p.chatPrice) <= 0 || !bool(p.online)) return false;
  if (petSpecies && (p.species || []).length && p.species.indexOf(petSpecies) < 0) return false;
  if ((c.declinedBy || []).indexOf(p.id) >= 0) return false;
  return true;
}

function consult_vets(ctx, d) {
  var rows = dbAll('Partners', function (p) {
    if (!isMedic_(p) || !bool(p.verified) || num(p.chatPrice) <= 0) return false;
    if (!d.includeOffline && !bool(p.online)) return false;
    if (d.category && d.category !== 'umum' && (p.specialties || []).join(' ').toLowerCase().indexOf(String(d.category).toLowerCase()) < 0) return false;
    if (d.species && (p.species || []).length && p.species.indexOf(d.species) < 0) return false;
    return true;
  });
  rows.sort(function (a, b) { return (bool(b.online) - bool(a.online)) || (num(b.rating) - num(a.rating)); });
  return rows.map(partnerCard_);
}

/** Info untuk layar pilih dokter: harga "dokter mana saja" & jumlah dokter online. */
function consult_options(ctx, d) {
  var online = dbAll('Partners', function (p) { return isMedic_(p) && bool(p.verified) && bool(p.online) && num(p.chatPrice) > 0; });
  return { anyPrice: num(setting('consult_any_price')), onlineCount: online.length, dispatchSeconds: dispatchSeconds_(), slotStart: 7, slotEnd: 22 };
}

function consult_create(ctx, d) {
  req(d, ['petId', 'complaint']);
  if (!bool(d.consent)) fail('Setujui pembagian rekam medis ke dokter untuk melanjutkan');
  var vet = null, price;
  if (d.partnerId) {
    vet = dbGet('Partners', d.partnerId, 'Dokter');
    if (!bool(vet.verified) || num(vet.chatPrice) <= 0 || !isMedic_(vet)) fail('Dokter tidak menerima konsultasi');
    price = num(vet.chatPrice);
  } else {
    price = num(setting('consult_any_price'));
  }
  var scheduledAt = '';
  if (d.scheduledAt) {
    var t = new Date(d.scheduledAt).getTime();
    if (isNaN(t) || t < Date.now() - 60000) fail('Waktu jadwal sudah lewat');
    if (t > Date.now() + 7 * 864e5) fail('Jadwal maksimal 7 hari ke depan');
    scheduledAt = new Date(t).toISOString();
  }
  var pet = ensurePet_(ctx, d.petId);
  if (pet.ownerId !== ctx.user.id) fail('Bukan hewan milikmu', 403);
  var disc = applyDiscounts_(ctx.user, price, 'consult_chat', d);
  var amount = Math.max(0, price - disc.discount);
  var c = dbInsert('Consultations', {
    ownerId: ctx.user.id, petId: pet.id, partnerId: '', requestedPartnerId: vet ? vet.id : '', mode: vet ? 'direct' : 'any',
    scheduledAt: scheduledAt, stage: 'pending', status: 'pending_payment', complaint: str(d.complaint, 2000),
    category: str(d.category) || 'umum', amount: amount, discount: disc.discount, commission: 0, consent: true, declinedBy: []
  });
  consumeDiscounts_(ctx.user, disc);
  if (d.fileId) dbInsert('Messages', { consultationId: c.id, senderId: ctx.user.id, text: '(lampiran keluhan)', fileId: str(d.fileId) });
  var pay = payments_create_(ctx.user, 'consult', c.id, amount, 'Konsultasi ' + (vet ? vet.name : 'dokter hewan tersedia') + ' untuk ' + pet.name);
  return { consultation: dbFind('Consultations', c.id), payment: pay };
}

function consult_onPaid_(c) {
  dbUpdate('Consultations', c.id, { status: 'waiting' });
  c = dbFind('Consultations', c.id);
  if (c.scheduledAt && c.scheduledAt > nowIso()) {
    dbUpdate('Consultations', c.id, { stage: 'scheduled' });
    if (c.requestedPartnerId) {
      var v = dbFind('Partners', c.requestedPartnerId);
      if (v) notify(v.userId, 'transaction', 'Konsultasi terjadwal ' + c.scheduledAt.slice(0, 16).replace('T', ' '), 'Pasien memilih Anda. Tawaran aktif saat jadwal tiba.', '#/p/consults');
    }
    return;
  }
  startDispatch_(c);
}

/** Mulai tawaran: ke dokter pilihan (30 detik) atau langsung ke semua dokter tersedia. */
function startDispatch_(c) {
  if (c.mode === 'direct' && c.requestedPartnerId) {
    dbUpdate('Consultations', c.id, { stage: 'offered', offeredAt: nowIso() });
    var vet = dbFind('Partners', c.requestedPartnerId), pet = dbFind('Pets', c.petId) || {};
    if (vet) {
      notify(vet.userId, 'transaction', 'Konsultasi baru — terima dalam ' + dispatchSeconds_() + ' detik', pet.name + ' (' + pet.species + '): ' + String(c.complaint).slice(0, 80), '#/p/consults');
      try { sendEmail_(dbFind('Users', vet.userId).email, 'Konsultasi baru menunggu', 'Pasien ' + pet.name + ' menunggu. Buka aplikasi mitra untuk menerima.'); } catch (e) { }
    }
  } else {
    broadcastConsult_(c);
  }
}

function broadcastConsult_(c) {
  dbUpdate('Consultations', c.id, { stage: 'broadcast', broadcastAt: nowIso(), offeredAt: c.offeredAt || nowIso() });
  var pet = dbFind('Pets', c.petId) || {};
  var vets = dbAll('Partners', function (p) { return eligibleVet_(p, c, pet.species); });
  vets.forEach(function (v) { notify(v.userId, 'transaction', 'Konsultasi terbuka — siapa cepat dia dapat', pet.name + ' (' + pet.species + '): ' + String(c.complaint).slice(0, 80), '#/p/consults'); });
  dbInsert('Messages', { consultationId: c.id, senderId: 'system', text: c.mode === 'direct' ? 'Dokter pilihan belum merespons. Konsultasi ditawarkan ke ' + vets.length + ' dokter lain yang tersedia.' : 'Mencari dokter yang tersedia (' + vets.length + ' online)…' });
}

var _HAS_LOCK = false;

function needsTick_(c) {
  if (!c || c.status !== 'waiting') return false;
  if (c.stage === 'scheduled') return !!c.scheduledAt && c.scheduledAt <= nowIso();
  if (c.stage === 'offered') return secondsSince_(c.offeredAt) >= dispatchSeconds_();
  return false;
}

/** Maju ke tahap berikutnya bila waktunya tiba. Aman dipanggil dari permintaan baca (polling). */
function dispatchTick_(c) {
  if (!needsTick_(c)) return c;
  var lock = null;
  if (!_HAS_LOCK) { lock = LockService.getScriptLock(); if (!lock.tryLock(8000)) return c; }
  try {
    delete _DB.Consultations; delete _DB.Messages; delete _DB.Notifications;
    var f = dbFind('Consultations', c.id);
    if (needsTick_(f)) { if (f.stage === 'scheduled') startDispatch_(f); else broadcastConsult_(f); }
    flushOutbox_();
    return dbFind('Consultations', c.id);
  } finally { if (lock) lock.releaseLock(); }
}

function consultChecked_(ctx, id) {
  var c = dispatchTick_(dbGet('Consultations', id, 'Konsultasi'));
  if (ctx.user.role === 'admin' || c.ownerId === ctx.user.id) return c;
  if (ctx.user.role === 'partner') {
    var me = myPartner_(ctx);
    if (me.id === c.partnerId) return c;
    if (c.status === 'waiting' && !c.partnerId) {
      if (c.requestedPartnerId === me.id) return c;
      if (c.stage === 'broadcast' && eligibleVet_(me, c, (dbFind('Pets', c.petId) || {}).species)) return c;
    }
  }
  fail('Tidak punya akses', 403);
}

function consultView_(c) {
  var vet = dbFind('Partners', c.partnerId || c.requestedPartnerId) || {};
  var pet = dbFind('Pets', c.petId) || {};
  var owner = dbFind('Users', c.ownerId) || {};
  c.vetName = c.partnerId || c.requestedPartnerId ? vet.name : 'Dokter hewan tersedia';
  c.vetPhoto = vet.photo; c.petName = pet.name; c.petSpecies = pet.species; c.petId = pet.id;
  c.requestedName = c.requestedPartnerId ? (dbFind('Partners', c.requestedPartnerId) || {}).name : '';
  c.takenOver = !!(c.partnerId && c.requestedPartnerId && c.partnerId !== c.requestedPartnerId);
  c.ownerName = owner.name;
  c.durationMin = num(setting('consult_duration_minutes'));
  c.dispatchSeconds = dispatchSeconds_();
  c.offerSecondsLeft = c.status === 'waiting' && c.stage === 'offered' ? Math.max(0, Math.ceil(dispatchSeconds_() - secondsSince_(c.offeredAt))) : null;
  c.minutesLeft = c.status === 'active' && c.acceptedAt ? Math.max(0, Math.round(c.durationMin - minutesSince(c.acceptedAt))) : null;
  var startedAt = c.offeredAt || c.broadcastAt || paidAt_(c);
  c.canRefund = c.status === 'waiting' && c.stage !== 'scheduled' && minutesSince(startedAt) > num(setting('consult_accept_minutes'));
  c.canFollowup = c.status === 'done' && c.followupUntil >= todayStr() && !dbFirst('Consultations', { parentId: c.id });
  c.reviewed = !!dbFirst('Reviews', { refType: 'consult', refId: c.id });
  return c;
}

function paidAt_(ref) {
  var p = ref.paymentId ? dbFind('Payments', ref.paymentId) : null;
  return p && p.paidAt ? p.paidAt : ref.createdAt;
}

/** Antrean dokter: tawaran untuk saya, tawaran terbuka, dan sesi saya. */
function consult_queue(ctx) {
  var me = myPartner_(ctx);
  var waiting = dbAll('Consultations', function (c) { return c.status === 'waiting' && !c.partnerId; }).map(dispatchTick_);
  var offers = [], open = [], scheduled = [];
  waiting.forEach(function (c) {
    if (c.status !== 'waiting' || c.partnerId) return;
    var species = (dbFind('Pets', c.petId) || {}).species;
    if (c.stage === 'scheduled' && c.requestedPartnerId === me.id) scheduled.push(consultView_(c));
    else if (c.stage === 'offered' && c.requestedPartnerId === me.id) offers.push(consultView_(c));
    else if (c.stage === 'broadcast' && eligibleVet_(me, c, species)) open.push(consultView_(c));
  });
  // konsultasi dari versi sebelum dispatch (partnerId sudah terisi, belum diterima)
  dbAll('Consultations', function (c) { return c.status === 'waiting' && c.partnerId === me.id && !c.stage; }).forEach(function (c) { offers.push(consultView_(c)); });
  var mine = newest(dbAll('Consultations', function (c) { return c.partnerId === me.id && c.status === 'active'; })).map(consultView_);
  return { online: bool(me.online), offers: offers, open: newest(open), scheduled: scheduled, active: mine, serverTime: nowIso() };
}

function consult_mine(ctx, d) {
  var rows;
  if (ctx.user.role === 'partner') {
    var p = myPartner_(ctx);
    if (d.status === 'waiting') { var q = consult_queue(ctx); return q.offers.concat(q.open, q.scheduled); }
    rows = dbAll('Consultations', function (c) { return c.partnerId === p.id && c.status !== 'pending_payment' && (!d.status || c.status === d.status); });
  } else {
    rows = dbAll('Consultations', function (c) { return c.ownerId === ctx.user.id; }).map(dispatchTick_);
  }
  return newest(rows).map(consultView_);
}

function consult_get(ctx, d) {
  var c = consultView_(consultChecked_(ctx, d.id));
  if (ctx.user.role === 'partner') {
    if (c.partnerId && c.partnerId === myPartner_(ctx).id) {
      var full = pets_get(ctx, { id: c.petId }); // diteruskan ke kota asal bila hewan tamu
      c.pet = full.pet; c.history = full.records.slice(0, 5); c.vaccines = full.vaccines.slice(0, 5);
    } else {
      var p = dbFind('Pets', c.petId) || {};
      c.pet = pick(p, ['name', 'species', 'breed', 'sex', 'birthDate', 'weightKg', 'allergies', 'chronic']);
      c.history = []; c.vaccines = []; c.historyLocked = true;
    }
  }
  return c;
}

function consult_messages(ctx, d) {
  var c = consultChecked_(ctx, d.id);
  var since = str(d.since);
  var msgs = dbAll('Messages', function (m) { return m.consultationId === c.id && (!since || m.createdAt > since); })
    .sort(function (a, b) { return String(a.createdAt).localeCompare(String(b.createdAt)); });
  var v = consultView_(c);
  return { status: c.status, stage: c.stage, offerSecondsLeft: v.offerSecondsLeft, vetName: v.vetName, takenOver: v.takenOver, minutesLeft: v.minutesLeft, videoRoom: c.status === 'active' ? c.videoRoom : '', messages: msgs };
}

/** Samarkan nomor telepon/rekening agar transaksi tidak pindah ke luar aplikasi. */
function maskContacts_(text) {
  return String(text)
    .replace(/(\+?62|0)[\s\-.]?8[\d\s\-.]{7,13}/g, '[nomor disembunyikan]')
    .replace(/\b\d{10,16}\b/g, '[nomor disembunyikan]')
    .replace(/(wa\.me|whatsapp\.com)\/\S+/gi, '[tautan disembunyikan]');
}

function consult_send(ctx, d) {
  req(d, ['id']);
  var c = consultChecked_(ctx, d.id);
  var isOwner = c.ownerId === ctx.user.id;
  if (c.status === 'active' && (isOwner || ctx.user.role === 'admin' || c.partnerId === myPartner_(ctx).id)) { /* ok */ }
  else if (c.status === 'waiting' && isOwner) { /* pemilik boleh menambah info sambil menunggu */ }
  else fail('Sesi konsultasi tidak aktif');
  if (!str(d.text) && !d.fileId) fail('Pesan kosong');
  return dbInsert('Messages', { consultationId: c.id, senderId: ctx.user.id, text: maskContacts_(str(d.text, 2000)), fileId: str(d.fileId) });
}

/** Ambil konsultasi. Dokter pilihan selama 30 detik pertama; setelah itu dokter tersedia mana pun. Pertama menang. */
function consult_accept(ctx, d) {
  var c = consultChecked_(ctx, d.id);
  var me = myPartner_(ctx);
  if (c.partnerId && c.partnerId !== me.id) fail('Konsultasi sudah diambil dokter lain', 409);
  if (c.status !== 'waiting') fail('Status konsultasi: ' + c.status, 409);
  if (c.stage === 'scheduled') fail('Belum waktunya. Tawaran aktif pada ' + String(c.scheduledAt).slice(0, 16).replace('T', ' '));
  if (c.stage === 'offered' && c.requestedPartnerId !== me.id) fail('Masih dalam waktu tunggu dokter pilihan pasien');
  if (!bool(me.online) && c.requestedPartnerId !== me.id) fail('Aktifkan status Online untuk mengambil konsultasi');
  var base = num(c.amount) + num(c.discount);
  var commission = Math.round(base * commissionRate_(me, 'consult_chat'));
  var room = 'pawcare-' + c.id.toLowerCase() + '-' + shortCode(5).toLowerCase();
  dbUpdate('Consultations', c.id, { partnerId: me.id, stage: 'assigned', status: 'active', acceptedAt: nowIso(), videoRoom: room, commission: commission });
  if (base > 0) ledgerHold_(me.id, 'consult', c.id, base, commission);
  grantAccess_(dbFind('Pets', c.petId), me, 30, 'consult');
  var takeover = c.requestedPartnerId && c.requestedPartnerId !== me.id;
  dbInsert('Messages', { consultationId: c.id, senderId: 'system', text: (takeover ? me.name + ' mengambil alih konsultasi. ' : me.name + ' telah bergabung. ') + 'Sesi berlangsung ' + setting('consult_duration_minutes') + ' menit.' });
  notify(c.ownerId, 'transaction', takeover ? me.name + ' mengambil alih konsultasimu' : 'Dokter siap berkonsultasi', 'Buka chat sekarang', '#/consult/' + c.id);
  if (takeover) { var rq = dbFind('Partners', c.requestedPartnerId); if (rq) notify(rq.userId, 'info', 'Konsultasi diambil dokter lain', 'Pasien ' + (dbFind('Pets', c.petId) || {}).name + ' dilayani ' + me.name + '.', '#/p/consults'); }
  return consultView_(dbFind('Consultations', c.id));
}

/** Dokter pilihan menolak → langsung ditawarkan ke dokter lain. */
function consult_decline(ctx, d) {
  var c = consultChecked_(ctx, d.id);
  var me = myPartner_(ctx);
  if (c.status !== 'waiting' || c.partnerId) fail('Konsultasi tidak dalam tahap tawaran');
  var list = (c.declinedBy || []).concat([me.id]);
  dbUpdate('Consultations', c.id, { declinedBy: list });
  if (c.requestedPartnerId === me.id && (c.stage === 'offered' || c.stage === 'scheduled')) broadcastConsult_(dbFind('Consultations', c.id));
  return { declined: true };
}

/**
 * Akhiri sesi. outcome: home_care | prescription | referral.
 * Ringkasan otomatis masuk RME-H; resep (opsional) dibuat sebagai e-resep.
 */
function consult_finish(ctx, d) {
  req(d, ['id', 'summary', 'outcome']);
  var c = consultChecked_(ctx, d.id);
  var p = myPartner_(ctx);
  if (c.status !== 'active' || c.partnerId !== p.id) fail('Hanya dokter yang menangani sesi aktif yang dapat mengakhiri');
  var rec = records_save(ctx, {
    petId: c.petId, type: 'chat', subjective: c.complaint, assessment: str(d.summary, 2000),
    diagnosisCode: str(d.diagnosisCode), diagnosisName: str(d.diagnosisName), plan: str(d.plan, 1000) || str(d.summary, 300),
    refType: 'consult', refId: c.id, lock: true
  });
  var rx = null;
  if (d.outcome === 'prescription' && d.items && d.items.length) rx = prescriptions_save(ctx, { petId: c.petId, recordId: rec.id, items: d.items, notes: str(d.rxNotes) });
  dbUpdate('Consultations', c.id, {
    status: 'done', endedAt: nowIso(), summary: str(d.summary, 2000), outcome: d.outcome,
    referralPartnerId: str(d.referralPartnerId), followupUntil: addDays(todayStr(), num(setting('followup_days')))
  });
  dbInsert('Messages', { consultationId: c.id, senderId: 'system', text: 'Sesi selesai. Ringkasan dokter tersimpan di rekam medis.' });
  ledgerRelease_('consult', c.id);
  awardPoints_(c.ownerId, c.amount);
  var link = d.outcome === 'referral' && d.referralPartnerId ? '#/partner/' + d.referralPartnerId : '#/consult/' + c.id;
  notify(c.ownerId, 'transaction', 'Ringkasan konsultasi tersedia', d.outcome === 'referral' ? 'Dokter menyarankan pemeriksaan langsung. Buat janji sekarang.' : 'Lihat saran dokter' + (rx ? ' dan tebus e-resep' : ''), link);
  return { consultation: consultView_(dbFind('Consultations', c.id)), prescription: rx, record: rec, by: p.name };
}

function consult_followup(ctx, d) {
  var parent = consultChecked_(ctx, d.id);
  var v = consultView_(parent);
  if (!v.canFollowup) fail('Konsultasi lanjutan gratis tidak tersedia');
  var c = dbInsert('Consultations', {
    ownerId: parent.ownerId, petId: parent.petId, partnerId: '', requestedPartnerId: parent.partnerId, mode: 'direct', stage: 'pending',
    status: 'waiting', complaint: 'Lanjutan: ' + str(d.complaint, 1500), category: parent.category, amount: 0, discount: 0, commission: 0,
    parentId: parent.id, consent: true, declinedBy: []
  });
  startDispatch_(dbFind('Consultations', c.id));
  return consultView_(dbFind('Consultations', c.id));
}

function consult_requestRefund(ctx, d) {
  var c = consultChecked_(ctx, d.id);
  if (!consultView_(c).canRefund) fail('Refund hanya bisa diajukan jika dokter belum merespons dalam ' + setting('consult_accept_minutes') + ' menit');
  dbUpdate('Consultations', c.id, { status: 'refund_requested' });
  ledgerCancel_('consult', c.id);
  dbInsert('Disputes', { userId: ctx.user.id, refType: 'consult', refId: c.id, reason: 'Dokter tidak merespons', status: 'open' });
  notifyAdmins_('Refund konsultasi', rupiah(c.amount), '#/admin/disputes');
  return consultView_(dbFind('Consultations', c.id));
}

/**
 * Triase gejala berbasis aturan (bukan diagnosis). Mengembalikan tingkat urgensi dan saran langkah.
 */
var TRIAGE_RULES = [
  { level: 'darurat', words: ['digigit', 'menggigit orang', 'gigitan anjing', 'gigitan kucing', 'air liur berlebihan', 'ngiler terus', 'takut air', 'agresif tiba-tiba', 'tidak bernapas', 'sesak', 'napas berat', 'kejang', 'pingsan', 'tidak sadar', 'perdarahan', 'berdarah banyak', 'tertabrak', 'keracunan', 'racun', 'perut kembung keras', 'tidak bisa kencing', 'susah kencing', 'gusi pucat', 'gusi biru', 'melahirkan lebih dari', 'heatstroke', 'tersengat'] },
  { level: 'segera', words: ['muntah terus', 'muntah darah', 'diare darah', 'berak darah', 'tidak makan 2 hari', 'tidak mau makan', 'lemas', 'demam', 'pincang', 'mata merah', 'bengkak', 'luka', 'kencing darah', 'batuk terus', 'dehidrasi'] },
  { level: 'konsultasi', words: ['gatal', 'rontok', 'jamur', 'kutu', 'bersin', 'pilek', 'muntah', 'diare', 'mencret', 'telinga', 'bau mulut', 'cacing', 'nafsu makan turun', 'berat turun', 'perilaku'] }
];

function triage_check(ctx, d) {
  var text = str(d.symptoms, 1000).toLowerCase();
  if (!text) fail('Tuliskan gejala yang terlihat');
  var found = { darurat: [], segera: [], konsultasi: [] };
  TRIAGE_RULES.forEach(function (r) { r.words.forEach(function (w) { if (text.indexOf(w) >= 0) found[r.level].push(w); }); });
  var level = found.darurat.length ? 'darurat' : found.segera.length ? 'segera' : 'konsultasi';
  var advice = {
    darurat: 'Kemungkinan kondisi darurat. Segera bawa ke klinik 24 jam terdekat. Jangan menunggu chat.',
    segera: 'Sebaiknya diperiksa dokter hari ini. Mulai dengan chat dokter, dokter dapat merujuk ke klinik.',
    konsultasi: 'Konsultasikan dengan dokter hewan lewat chat untuk saran awal.'
  }[level];
  var bite = /digigit|menggigit|gigitan|air liur berlebihan|ngiler terus|takut air|agresif tiba-tiba/.test(text);
  if (bite) advice = 'Waspada rabies. Jika ada orang tergigit/tercakar: segera cuci luka dengan sabun di air mengalir selama 15 menit, lalu ke Puskesmas atau Rabies Center terdekat untuk vaksin anti-rabies (VAR). Amankan hewan tanpa menyentuhnya dengan tangan kosong, jangan dibunuh, dan laporkan ke dokter hewan/Dinas untuk observasi 14 hari.';
  return {
    level: level, matched: found[level], advice: advice, rabiesAlert: bite,
    action: level === 'darurat' ? '#/emergency' : '#/consult/new',
    disclaimer: 'Hasil ini panduan awal berbasis kata kunci, bukan diagnosis. Keputusan medis tetap oleh dokter hewan.'
  };
}


/* ===================== 14_Shop.gs ===================== */

/** Toko & apotek (marketplace), langganan pakan otomatis, laboratorium. */

var PRODUCT_CATEGORIES = ['food', 'treat', 'accessory', 'vitamin', 'grooming', 'medicine_otc', 'medicine_rx', 'other'];

function products_search(ctx, d) {
  var q = str(d.q).toLowerCase();
  var verified = {};
  dbAll('Partners', function (p) { return bool(p.verified); }).forEach(function (p) { verified[p.id] = p; });
  var rows = dbAll('Products', function (x) {
    if (!bool(x.active) || !bool(x.listed) || !verified[x.partnerId] || num(x.stock) <= 0) return false;
    if (d.partnerId && x.partnerId !== d.partnerId) return false;
    if (d.category && x.category !== d.category) return false;
    if (d.species && x.species && String(x.species).toLowerCase().indexOf(String(d.species).toLowerCase()) < 0) return false;
    if (q && (x.name + ' ' + x.description).toLowerCase().indexOf(q) < 0) return false;
    return true;
  }).map(function (x) { x.partnerName = verified[x.partnerId].name; x.partnerCity = verified[x.partnerId].city; return x; });
  return paginate(rows, d);
}

function products_mine(ctx) {
  return dbWhere('Products', { partnerId: myPartner_(ctx).id });
}

function products_save(ctx, d) {
  req(d, ['name', 'category', 'price']);
  var p = myPartner_(ctx);
  if (!hasAnyType_(p, ['shop', 'pharmacy', 'clinic', 'vet'])) fail('Jenis mitra ini tidak menjual produk', 403);
  if (PRODUCT_CATEGORIES.indexOf(d.category) < 0) fail('Kategori produk tidak valid');
  // Permentan 18/2009: peredaran obat hewan hanya oleh pemegang izin usaha obat hewan / sarana medik veteriner
  if (/^medicine_/.test(d.category) && !hasAnyType_(p, ['pharmacy', 'clinic', 'vet'])) fail('Menjual obat hewan memerlukan izin usaha obat hewan. Tambahkan jenis "Depo / toko obat hewan" di data mitra.', 403);
  var row = {
    name: str(d.name, 120), category: d.category, species: str(d.species, 60), price: Math.max(0, num(d.price)),
    stock: Math.max(0, Math.round(num(d.stock))), description: str(d.description, 1000), photo: str(d.photo),
    requiresRx: d.category === 'medicine_rx' || bool(d.requiresRx), listed: d.listed === undefined ? true : bool(d.listed),
    active: d.active === undefined ? true : bool(d.active)
  };
  if (d.id) {
    var x = dbGet('Products', d.id);
    if (x.partnerId !== p.id) fail('Bukan produkmu', 403);
    return dbUpdate('Products', x.id, row);
  }
  row.partnerId = p.id;
  return dbInsert('Products', row);
}

/** Checkout 1 toko per pesanan. items: [{productId, qty}] */
function orders_checkout(ctx, d) {
  req(d, ['items', 'address']);
  var items = [], partnerId = null, subtotal = 0, needRx = false;
  (d.items || []).forEach(function (it) {
    var x = dbGet('Products', it.productId, 'Produk');
    var qty = Math.max(1, Math.round(num(it.qty, 1)));
    if (!bool(x.active) || !bool(x.listed)) fail(x.name + ' tidak tersedia');
    if (num(x.stock) < qty) fail('Stok ' + x.name + ' tersisa ' + x.stock);
    if (partnerId && partnerId !== x.partnerId) fail('Satu pesanan hanya untuk satu toko. Checkout per toko.');
    partnerId = x.partnerId;
    if (bool(x.requiresRx)) needRx = true;
    items.push({ productId: x.id, name: x.name, price: num(x.price), qty: qty, requiresRx: bool(x.requiresRx) });
    subtotal += num(x.price) * qty;
  });
  if (!items.length) fail('Keranjang kosong');
  var rx = null;
  if (needRx) {
    if (!d.prescriptionId) fail('Produk obat keras memerlukan e-resep dokter hewan yang masih berlaku');
    if (isLocalId(d.prescriptionId)) {
      rx = dbGet('Prescriptions', d.prescriptionId, 'Resep');
      var pet = dbFind('Pets', rx.petId);
      if (!pet || pet.ownerId !== ctx.user.id) fail('Resep bukan milikmu', 403);
    } else {
      rx = callShard(shardOf(d.prescriptionId), 'rxGet', { id: d.prescriptionId, ownerId: ctx.user.id });
    }
    if (rx.status !== 'active' || rx.validUntil < todayStr()) fail('Resep sudah tidak berlaku');
  }
  var partner = dbGet('Partners', partnerId);
  var shipping = num(setting('shipping_flat'));
  var disc = applyDiscounts_(ctx.user, subtotal, 'shop', d);
  var total = Math.max(0, subtotal - disc.discount) + shipping;
  items.forEach(function (it) { var x = dbFind('Products', it.productId); dbUpdate('Products', x.id, { stock: num(x.stock) - it.qty }); });
  var repeat = Math.max(0, Math.round(num(d.repeatWeeks)));
  var o = dbInsert('Orders', {
    ownerId: ctx.user.id, partnerId: partnerId, items: items, subtotal: subtotal, shipping: shipping, discount: disc.discount, total: total,
    commission: Math.round(subtotal * commissionRate_(partner, 'shop')), address: str(d.address, 300), courier: str(d.courier) || 'reguler',
    status: 'pending_payment', prescriptionId: rx ? rx.id : '', repeatWeeks: needRx ? 0 : repeat, nextRepeat: repeat && !needRx ? addDays(todayStr(), repeat * 7) : ''
  });
  consumeDiscounts_(ctx.user, disc);
  var pay = payments_create_(ctx.user, 'order', o.id, total, 'Pesanan ' + partner.name + ' (' + items.length + ' item)');
  return { order: dbFind('Orders', o.id), payment: pay };
}

function orders_onPaid_(o) {
  dbUpdate('Orders', o.id, { status: 'paid' });
  if (o.prescriptionId) {
    if (isLocalId(o.prescriptionId)) dbUpdate('Prescriptions', o.prescriptionId, { status: 'redeemed' });
    else queueShard(shardOf(o.prescriptionId), 'rxRedeem', { id: o.prescriptionId });
  }
  var p = dbFind('Partners', o.partnerId);
  ledgerHold_(p.id, 'order', o.id, num(o.subtotal), o.commission);
  notify(p.userId, 'transaction', 'Pesanan baru', rupiah(o.total) + ' · ' + o.items.length + ' item', '#/p/orders');
  notify(o.ownerId, 'transaction', 'Pembayaran diterima', 'Pesanan diteruskan ke ' + p.name, '#/activity');
}

function orderRestock_(o) {
  (o.items || []).forEach(function (it) { var x = dbFind('Products', it.productId); if (x) dbUpdate('Products', x.id, { stock: num(x.stock) + it.qty }); });
}

function orderView_(o) {
  o.partnerName = (dbFind('Partners', o.partnerId) || {}).name;
  o.ownerName = (dbFind('Users', o.ownerId) || {}).name;
  o.reviewed = !!dbFirst('Reviews', { refType: 'order', refId: o.id });
  if (o.prescriptionId && isLocalId(o.prescriptionId)) o.prescription = dbFind('Prescriptions', o.prescriptionId);
  return o;
}

function orders_mine(ctx) {
  return newest(dbWhere('Orders', { ownerId: ctx.user.id })).map(orderView_);
}

function orders_partnerList(ctx, d) {
  var p = myPartner_(ctx);
  return newest(dbAll('Orders', function (o) { return o.partnerId === p.id && o.status !== 'pending_payment' && (!d.status || o.status === d.status); })).map(orderView_);
}

/** Mitra: paid→processing→shipped / cancelled. Pemilik: shipped→delivered (konfirmasi terima). */
function orders_updateStatus(ctx, d) {
  req(d, ['id', 'status']);
  var o = dbGet('Orders', d.id, 'Pesanan');
  var isOwner = o.ownerId === ctx.user.id;
  var isPartner = ctx.user.role === 'partner' && myPartner_(ctx).id === o.partnerId;
  if (!isOwner && !isPartner && ctx.user.role !== 'admin') fail('Tidak punya akses', 403);
  var allowed = {
    partner: { paid: ['processing', 'cancelled'], processing: ['shipped', 'cancelled'] },
    owner: { shipped: ['delivered'], pending_payment: ['cancelled'] }
  }[isPartner ? 'partner' : 'owner'];
  if (ctx.user.role !== 'admin' && (!allowed[o.status] || allowed[o.status].indexOf(d.status) < 0)) fail('Perubahan status tidak diizinkan: ' + o.status + ' → ' + d.status);
  var patch = { status: d.status };
  if (d.trackingNo) patch.trackingNo = str(d.trackingNo, 60);
  if (d.courier) patch.courier = str(d.courier, 60);
  if (d.status === 'cancelled') {
    orderRestock_(o);
    if (o.status !== 'pending_payment') {
      patch.status = 'refund_requested';
      ledgerCancel_('order', o.id);
      dbInsert('Disputes', { userId: ctx.user.id, refType: 'order', refId: o.id, reason: 'Pesanan dibatalkan ' + (isPartner ? 'toko' : 'admin') + ': ' + str(d.reason, 200), status: 'open' });
      notifyAdmins_('Refund pesanan', rupiah(o.total), '#/admin/disputes');
    }
  }
  if (d.status === 'shipped') notify(o.ownerId, 'transaction', 'Pesanan dikirim', (patch.courier || o.courier) + ' ' + (patch.trackingNo || ''), '#/activity');
  if (d.status === 'delivered') { ledgerRelease_('order', o.id); awardPoints_(o.ownerId, o.total); }
  return orderView_(dbUpdate('Orders', o.id, patch));
}

/** Dijalankan trigger harian: buat pesanan ulang untuk langganan pakan. */
function orders_runRepeats_() {
  var today = todayStr();
  dbAll('Orders', function (o) { return num(o.repeatWeeks) > 0 && o.nextRepeat && o.nextRepeat <= today && ['delivered', 'shipped', 'processing', 'paid'].indexOf(o.status) >= 0; })
    .forEach(function (o) {
      dbUpdate('Orders', o.id, { nextRepeat: '' }); // hanya pesanan terbaru yang meneruskan langganan
      try {
        var user = dbFind('Users', o.ownerId);
        var res = orders_checkout({ user: user }, { items: o.items.map(function (i) { return { productId: i.productId, qty: i.qty }; }), address: o.address, repeatWeeks: o.repeatWeeks });
        notify(o.ownerId, 'transaction', 'Langganan pakan siap dibayar', 'Pesanan rutin ' + rupiah(res.order.total) + ' sudah dibuat', res.payment.link);
      } catch (e) {
        notify(o.ownerId, 'info', 'Langganan pakan tertunda', String(e.message || e), '#/shop');
      }
    });
}

/* ------------------------------ LAB ------------------------------ */

function lab_create(ctx, d) {
  req(d, ['partnerId', 'petId', 'serviceIds']);
  var lab = dbGet('Partners', d.partnerId, 'Lab');
  if (!bool(lab.verified)) fail('Lab belum aktif');
  var pet = ensurePet_(ctx, d.petId);
  if (pet.ownerId !== ctx.user.id) fail('Bukan hewan milikmu', 403);
  var tests = [], subtotal = 0;
  d.serviceIds.forEach(function (sid) {
    var s = dbGet('Services', sid, 'Pemeriksaan');
    if (s.partnerId !== lab.id || s.category !== 'lab' || !bool(s.active)) fail('Pemeriksaan tidak tersedia');
    tests.push({ serviceId: s.id, name: s.name, price: num(s.price) });
    subtotal += num(s.price);
  });
  var l = dbInsert('LabOrders', {
    petId: pet.id, ownerId: ctx.user.id, partnerId: lab.id, tests: tests, status: 'pending_payment', amount: subtotal,
    commission: Math.round(subtotal * commissionRate_(lab, 'lab'))
  });
  var pay = payments_create_(ctx.user, 'lab', l.id, subtotal, 'Pemeriksaan lab ' + lab.name + ' untuk ' + pet.name);
  return { lab: l, payment: pay };
}

function lab_onPaid_(l) {
  dbUpdate('LabOrders', l.id, { status: 'paid' });
  var p = dbFind('Partners', l.partnerId);
  ledgerHold_(p.id, 'lab', l.id, l.amount, l.commission);
  grantAccess_(dbFind('Pets', l.petId), p, 30, 'lab');
  notify(p.userId, 'transaction', 'Order lab baru', (l.tests || []).map(function (t) { return t.name; }).join(', '), '#/p/labs');
  notify(l.ownerId, 'transaction', 'Order lab dikonfirmasi', 'Bawa hewan/sampel ke ' + p.name, '#/activity');
}

function labView_(l, withResults) {
  var pet = dbFind('Pets', l.petId) || {};
  var p = dbFind('Partners', l.partnerId) || {};
  var o = { id: l.id, petId: l.petId, petName: pet.name, petSpecies: pet.species, partnerName: p.name, tests: l.tests, status: l.status, amount: l.amount, verifiedBy: l.verifiedBy, releasedAt: l.releasedAt, createdAt: l.createdAt, shareCode: pet.shareCode };
  if (withResults) { o.results = l.results; o.resultFileId = l.resultFileId; }
  return o;
}

function lab_mine(ctx) {
  return newest(dbWhere('LabOrders', { ownerId: ctx.user.id })).map(function (l) { return labView_(l, false); });
}

/** Membuka hasil lab memerlukan PIN 6 digit. */
function lab_view(ctx, d) {
  var l = dbGet('LabOrders', d.id, 'Hasil lab');
  if (l.ownerId !== ctx.user.id) fail('Tidak punya akses', 403);
  checkPin_(ctx.user, d.pin);
  if (l.status !== 'released') fail('Hasil belum keluar');
  return labView_(l, true);
}

function lab_partnerList(ctx, d) {
  var p = myPartner_(ctx);
  return newest(dbAll('LabOrders', function (l) { return l.partnerId === p.id && l.status !== 'pending_payment'; })).map(function (l) { return labView_(l, true); });
}

/** results: [{name, value, unit, normal, flag}] */
function lab_saveResult(ctx, d) {
  req(d, ['id']);
  var p = myPartner_(ctx);
  var l = dbGet('LabOrders', d.id);
  if (l.partnerId !== p.id) fail('Tidak punya akses', 403);
  if (['paid', 'processing', 'released'].indexOf(l.status) < 0) fail('Status order: ' + l.status);
  var release = bool(d.release);
  if (release && !str(d.verifiedBy)) fail('Isi nama dokter/analis verifikator sebelum merilis hasil');
  var patch = { results: d.results || l.results || [], resultFileId: str(d.resultFileId) || l.resultFileId, verifiedBy: str(d.verifiedBy, 100), status: release ? 'released' : 'processing' };
  if (release && l.status !== 'released') {
    patch.releasedAt = nowIso();
    insertRecord_({
      petId: l.petId, partnerId: p.id, partnerName: p.name, authorUserId: ctx.user.id, visitDate: todayStr(), type: 'lab',
      objective: (patch.results || []).map(function (r) { return r.name + ': ' + r.value + ' ' + (r.unit || '') + (r.flag ? ' (' + r.flag + ')' : ''); }).join('; ').slice(0, 3000),
      assessment: 'Hasil lab diverifikasi ' + patch.verifiedBy, refType: 'lab', refId: l.id, locked: true
    }, p.name);
    if (patch.resultFileId) { var f = dbFind('Files', patch.resultFileId); if (f) dbUpdate('Files', f.id, { refType: 'lab', refId: l.id, private: true }); }
    ledgerRelease_('lab', l.id);
    awardPoints_(l.ownerId, l.amount);
    notify(l.ownerId, 'transaction', 'Hasil lab sudah keluar', 'Buka dengan PIN untuk melihat hasil', '#/labs/' + l.id);
  }
  return labView_(dbUpdate('LabOrders', l.id, patch), true);
}


/* ===================== 16_Payments.gs ===================== */

/**
 * Pembayaran via Mayar.id (Headless API v1: invoice/create & invoice/{id}).
 * Script Properties:
 *   MAYAR_MODE      = mock | sandbox | live   (mock: tombol simulasi bayar, tanpa Mayar)
 *   MAYAR_API_KEY   = API key dari dashboard Mayar (Integration → API Key)
 *   MAYAR_BASE_URL  = opsional, override base URL (default live https://api.mayar.id/hl/v1, sandbox https://api.mayar.io/hl/v1, sesuai dokumentasi invoice Mayar)
 *   WEBHOOK_TOKEN   = opsional, string acak; daftarkan webhook sebagai <WEB_APP_URL>?token=<WEBHOOK_TOKEN>
 * Status pembayaran SELALU diverifikasi ulang ke API Mayar; isi webhook tidak dipercaya mentah-mentah.
 */

function mayarBase_() {
  var override = prop('MAYAR_BASE_URL');
  if (override) return override.replace(/\/$/, '');
  return prop('MAYAR_MODE') === 'sandbox' ? 'https://api.mayar.io/hl/v1' : 'https://api.mayar.id/hl/v1';
}

function mayarMode_() { return prop('MAYAR_MODE') || 'mock'; }

function mayarFetch_(method, path, payload) {
  var key = prop('MAYAR_API_KEY');
  if (!key) fail('MAYAR_API_KEY belum diisi di Script Properties', 500);
  var opt = { method: method, muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + key }, contentType: 'application/json' };
  if (payload) opt.payload = JSON.stringify(payload);
  var res = UrlFetchApp.fetch(mayarBase_() + path, opt);
  var text = res.getContentText();
  var body;
  try { body = JSON.parse(text); } catch (e) { fail('Respons Mayar tidak valid: ' + text.slice(0, 200), 502); }
  if (res.getResponseCode() >= 300 || (body.statusCode && body.statusCode >= 300)) fail('Mayar: ' + (body.messages || body.message || text.slice(0, 200)), 502);
  return body;
}

/** Membuat tagihan untuk sebuah transaksi. Mengembalikan {id, status, link, amount}. */
function payments_create_(user, refType, refId, amount, description) {
  amount = Math.round(num(amount));
  var table = refTable_(refType);
  var pay = dbInsert('Payments', { userId: user.id, refType: refType, refId: refId, amount: amount, description: str(description, 250), status: 'pending' });
  dbUpdate(table, refId, { paymentId: pay.id });
  if (amount <= 0) {
    markPaid_(dbFind('Payments', pay.id), { note: 'gratis/diskon penuh' });
    return { id: pay.id, status: 'paid', link: '', amount: 0 };
  }
  var front = String(setting('frontendUrl')).replace(/#.*$/, '');
  var link;
  if (mayarMode_() === 'mock') {
    link = front + '#/mockpay/' + pay.id;
  } else {
    var body = mayarFetch_('post', '/invoice/create', {
      name: user.name, email: user.email, mobile: user.phone || '080000000000',
      redirectUrl: front + '#/payment/' + pay.id,
      description: str(description, 250),
      expiredAt: new Date(Date.now() + 24 * 36e5).toISOString(),
      items: [{ quantity: 1, rate: amount, description: str(description, 200) }],
      extraData: { noCustomer: user.id, idProd: pay.id }
    });
    var data = Array.isArray(body.data) ? body.data[0] : body.data;
    link = data.link;
    dbUpdate('Payments', pay.id, { mayarId: data.id, mayarTxId: data.transactionId || data.transaction_id || '' });
  }
  dbUpdate('Payments', pay.id, { link: link });
  return { id: pay.id, status: 'pending', link: link, amount: amount };
}

function refTable_(refType) {
  var t = { booking: 'Bookings', consult: 'Consultations', order: 'Orders', lab: 'LabOrders', event: 'EventTickets', membership: 'MembershipPlans' }[refType];
  if (!t) fail('Jenis transaksi tidak dikenal: ' + refType, 500);
  return t;
}

function isPaidStatus_(s) {
  return ['paid', 'success', 'settled', 'settlement', 'completed'].indexOf(String(s || '').toLowerCase()) >= 0;
}

/** Cek status ke Mayar; tandai lunas bila sudah dibayar. */
function verifyPayment_(pay) {
  if (pay.status !== 'pending' || mayarMode_() === 'mock' || !pay.mayarId) return pay;
  var body = mayarFetch_('get', '/invoice/' + encodeURIComponent(pay.mayarId));
  var data = Array.isArray(body.data) ? body.data[0] : body.data;
  if (data && isPaidStatus_(data.status)) return markPaid_(pay, { status: data.status, transactionId: data.transactionId, checkedAt: nowIso() });
  if (data && String(data.status).toLowerCase() === 'expired') { expirePayment_(pay); return dbFind('Payments', pay.id); }
  return pay;
}

/** Idempoten: aman dipanggil berkali-kali (webhook + cek manual + trigger). */
function markPaid_(pay, raw) {
  var fresh = dbFind('Payments', pay.id);
  if (fresh.status === 'paid') return fresh;
  dbUpdate('Payments', pay.id, { status: 'paid', paidAt: nowIso(), raw: raw || null });
  var t = refTable_(pay.refType);
  var ref = pay.refType === 'membership' ? null : dbFind(t, pay.refId);
  switch (pay.refType) {
    case 'booking': bookings_onPaid_(ref); break;
    case 'consult': consult_onPaid_(ref); break;
    case 'order': orders_onPaid_(ref); break;
    case 'lab': lab_onPaid_(ref); break;
    case 'event': events_onPaid_(ref); break;
    case 'membership': membership_onPaid_(pay); break;
  }
  audit(pay.userId, 'payment_paid', 'Payments', pay.id, pay.refType + ':' + pay.refId + ' ' + pay.amount);
  return dbFind('Payments', pay.id);
}

/** Tagihan kedaluwarsa: lepas kuota/stok yang ditahan. */
function expirePayment_(pay) {
  if (pay.status !== 'pending') return;
  dbUpdate('Payments', pay.id, { status: 'expired' });
  if (pay.refType === 'booking') {
    var b = dbFind('Bookings', pay.refId);
    if (b && b.status === 'pending_payment') {
      var s = dbFind('Schedules', b.scheduleId);
      if (s) dbUpdate('Schedules', s.id, { booked: Math.max(0, num(s.booked) - 1) });
      dbUpdate('Bookings', b.id, { status: 'cancelled' });
    }
  } else if (pay.refType === 'order') {
    var o = dbFind('Orders', pay.refId);
    if (o && o.status === 'pending_payment') { orderRestock_(o); dbUpdate('Orders', o.id, { status: 'cancelled' }); }
  } else if (pay.refType === 'consult') {
    var c = dbFind('Consultations', pay.refId);
    if (c && c.status === 'pending_payment') dbUpdate('Consultations', c.id, { status: 'expired' });
  } else if (pay.refType === 'lab') {
    var l = dbFind('LabOrders', pay.refId);
    if (l && l.status === 'pending_payment') dbUpdate('LabOrders', l.id, { status: 'cancelled' });
  } else if (pay.refType === 'event') {
    var t = dbFind('EventTickets', pay.refId);
    if (t && t.status === 'pending_payment') {
      dbUpdate('EventTickets', t.id, { status: 'cancelled' });
      var ev = dbFind('Events', t.eventId);
      if (ev) dbUpdate('Events', ev.id, { booked: Math.max(0, num(ev.booked) - 1) });
    }
  }
}

/** Webhook Mayar (event payment.received, dll.). */
function mayar_webhook(body, e) {
  var expected = prop('WEBHOOK_TOKEN');
  var given = e && e.parameter ? e.parameter.token : '';
  if (expected && given !== expected) return { ignored: 'token tidak cocok' };
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    _DB = {}; _SETTINGS = null;
    return mayarWebhookCore_(body);
  } finally { lock.releaseLock(); }
}

/** Inti pemrosesan webhook (tanpa lock; dipakai juga saat diteruskan master). */
function mayarWebhookCore_(body) {
  {
    var data = body.data || {};
    var ids = [data.id, data.transactionId, data.transaction_id, data.paymentLinkId, data.invoiceId, data.paymentLinkTransactionId].filter(String);
    var pay = dbAll('Payments', function (p) { return p.status === 'pending' && (ids.indexOf(p.mayarId) >= 0 || ids.indexOf(p.mayarTxId) >= 0); })[0];
    if (!pay && data.customerEmail && data.amount) {
      // fallback: cocokkan email + nominal pada tagihan tertunda 48 jam terakhir
      var u = dbFirst('Users', { email: String(data.customerEmail).toLowerCase() });
      var since = new Date(Date.now() - 48 * 36e5).toISOString();
      pay = u ? newest(dbAll('Payments', function (p) { return p.userId === u.id && p.status === 'pending' && num(p.amount) === num(data.amount) && p.createdAt >= since; }))[0] : null;
    }
    audit('', 'webhook', 'Payments', pay ? pay.id : '', String(body.event || '') + ' ' + JSON.stringify(ids));
    if (!pay) return { matched: false };
    var res = verifyPayment_(pay);
    return { matched: true, status: res.status };
  }
}

function payments_check(ctx, d) {
  var pay = dbGet('Payments', d.id, 'Pembayaran');
  if (pay.userId !== ctx.user.id && ctx.user.role !== 'admin') fail('Tidak punya akses', 403);
  pay = verifyPayment_(pay);
  return paymentView_(pay);
}

function paymentView_(pay) {
  var links = { booking: '#/activity/booking/' + pay.refId, consult: '#/consult/' + pay.refId, order: '#/activity', lab: '#/activity', event: '#/tickets', membership: '#/account' };
  return { id: pay.id, status: pay.status, amount: pay.amount, description: pay.description, link: pay.link, refType: pay.refType, refId: pay.refId, next: links[pay.refType], createdAt: pay.createdAt, paidAt: pay.paidAt };
}

/** Hanya mode mock: simulasikan pembayaran berhasil untuk pengujian. */
function payments_mockPay(ctx, d) {
  if (mayarMode_() !== 'mock') fail('Simulasi bayar hanya tersedia di mode mock', 403);
  var pay = dbGet('Payments', d.id, 'Pembayaran');
  if (pay.userId !== ctx.user.id) fail('Tidak punya akses', 403);
  return paymentView_(markPaid_(pay, { mock: true }));
}

function payments_mine(ctx) {
  return newest(dbWhere('Payments', { userId: ctx.user.id })).map(paymentView_);
}

/** Trigger berkala: verifikasi tagihan tertunda & kedaluwarsakan yang lewat 24 jam. */
function reconcilePayments() {
  _DB = {}; _SETTINGS = null;
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var cutoff = new Date(Date.now() - 24 * 36e5).toISOString();
    dbAll('Payments', function (p) { return p.status === 'pending'; }).forEach(function (p) {
      try {
        var v = verifyPayment_(p);
        if (v.status === 'pending' && p.createdAt < cutoff) expirePayment_(p);
      } catch (e) { console.warn('reconcile ' + p.id + ': ' + e.message); }
    });
    flushOutbox_();
  } finally { lock.releaseLock(); }
}

/* ---------------------------- Voucher ---------------------------- */

function voucherValidate_(code, base, category) {
  var v = dbFirst('Vouchers', { code: str(code).toUpperCase() });
  if (!v || !bool(v.active)) fail('Voucher tidak valid');
  if (v.validUntil && v.validUntil < todayStr()) fail('Voucher sudah kedaluwarsa');
  if (num(v.quota) > 0 && num(v.used) >= num(v.quota)) fail('Kuota voucher habis');
  if (num(v.minSpend) > base) fail('Minimal transaksi ' + rupiah(v.minSpend));
  if (v.appliesTo && v.appliesTo.length && v.appliesTo.indexOf(category) < 0) fail('Voucher tidak berlaku untuk layanan ini');
  var amount = v.type === 'pct' ? Math.round(base * num(v.value) / 100) : num(v.value);
  if (num(v.maxDiscount) > 0) amount = Math.min(amount, num(v.maxDiscount));
  return { id: v.id, used: v.used, amount: Math.min(amount, base), code: v.code };
}

function vouchers_check(ctx, d) {
  var v = voucherValidate_(d.code, num(d.amount), str(d.category));
  return { code: v.code, amount: v.amount };
}

/* ------------------------- Ledger & dompet mitra ------------------------- */

function ledgerHold_(partnerId, refType, refId, gross, commission) {
  if (dbFirst('Ledger', { refType: refType, refId: refId })) return;
  dbInsert('Ledger', { partnerId: partnerId, refType: refType, refId: refId, gross: Math.round(gross), commission: Math.round(commission), net: Math.round(gross - commission), status: 'held' });
}

function ledgerRelease_(refType, refId) {
  var l = dbFirst('Ledger', { refType: refType, refId: refId });
  if (l && l.status === 'held') dbUpdate('Ledger', l.id, { status: 'available', releasedAt: nowIso() });
}

function ledgerCancel_(refType, refId) {
  var l = dbFirst('Ledger', { refType: refType, refId: refId });
  if (l && (l.status === 'held' || l.status === 'available')) dbUpdate('Ledger', l.id, { status: 'cancelled' });
}

function awardPoints_(userId, amount) {
  var pts = Math.floor(num(amount) * num(setting('points_rate')));
  if (isRemoteUser_(userId)) { if (pts > 0) queueShard(shardOf(userId), 'adjustPoints', { userId: userId, delta: pts }); return; }
  var u = dbFind('Users', userId);
  if (!u) return;
  if (pts > 0) dbUpdate('Users', u.id, { points: num(u.points) + pts });
}

function wallet_summary(ctx) {
  var p = myPartner_(ctx);
  var rows = newest(dbWhere('Ledger', { partnerId: p.id }));
  var sum = function (st) { return rows.filter(function (r) { return r.status === st; }).reduce(function (a, r) { return a + num(r.net); }, 0); };
  return {
    held: sum('held'), available: sum('available'), inPayout: sum('in_payout'), paidOut: sum('paid_out'),
    commissionTotal: rows.filter(function (r) { return r.status !== 'cancelled'; }).reduce(function (a, r) { return a + num(r.commission); }, 0),
    ledger: rows.slice(0, 100), payouts: newest(dbWhere('Payouts', { partnerId: p.id })),
    minPayout: num(setting('min_payout')), bankReady: !!(p.bankName && p.bankAccount && p.bankHolder)
  };
}

function wallet_requestPayout(ctx) {
  var p = myPartner_(ctx);
  if (!(p.bankName && p.bankAccount && p.bankHolder)) fail('Lengkapi data rekening di Profil terlebih dahulu');
  var rows = dbAll('Ledger', function (r) { return r.partnerId === p.id && r.status === 'available'; });
  var total = rows.reduce(function (a, r) { return a + num(r.net); }, 0);
  if (total < num(setting('min_payout'))) fail('Saldo tersedia ' + rupiah(total) + ', minimal pencairan ' + rupiah(setting('min_payout')));
  var po = dbInsert('Payouts', { partnerId: p.id, amount: total, status: 'requested', note: p.bankName + ' ' + p.bankAccount + ' a.n. ' + p.bankHolder });
  rows.forEach(function (r) { dbUpdate('Ledger', r.id, { status: 'in_payout', payoutId: po.id }); });
  notifyAdmins_('Permintaan pencairan', p.name + ' ' + rupiah(total), '#/admin/payouts');
  return po;
}

/** Laporan klinik/mitra: pendapatan, kunjungan, diagnosis terbanyak. */
function partner_report(ctx, d) {
  var p = myPartner_(ctx);
  var from = str(d.from) || addDays(todayStr(), -30), to = str(d.to) || todayStr();
  var inRange = function (date) { date = String(date).slice(0, 10); return date >= from && date <= to; };
  var bookings = dbAll('Bookings', function (b) { return b.partnerId === p.id && inRange(b.date) && ['paid', 'checked_in', 'done'].indexOf(b.status) >= 0; });
  var ledger = dbAll('Ledger', function (l) { return l.partnerId === p.id && inRange(l.createdAt) && l.status !== 'cancelled'; });
  var records = dbAll('MedicalRecords', function (r) { return r.partnerId === p.id && inRange(r.visitDate); });
  var dx = {};
  records.forEach(function (r) { var k = r.diagnosisName || r.diagnosisCode; if (k) dx[k] = (dx[k] || 0) + 1; });
  var byCat = {};
  bookings.forEach(function (b) { byCat[b.category] = (byCat[b.category] || 0) + 1; });
  var daily = {};
  bookings.forEach(function (b) { daily[b.date] = (daily[b.date] || 0) + 1; });
  return {
    from: from, to: to,
    visits: bookings.length, walkIns: bookings.filter(function (b) { return bool(b.walkIn); }).length,
    appRevenueNet: ledger.reduce(function (a, l) { return a + num(l.net); }, 0),
    appGross: ledger.reduce(function (a, l) { return a + num(l.gross); }, 0),
    walkInRevenue: bookings.filter(function (b) { return bool(b.walkIn); }).reduce(function (a, b) { return a + num(b.amount); }, 0),
    consults: dbAll('Consultations', function (c) { return c.partnerId === p.id && c.status === 'done' && inRange(c.createdAt); }).length,
    byCategory: byCat, daily: daily,
    topDiagnoses: Object.keys(dx).map(function (k) { return { name: k, count: dx[k] }; }).sort(function (a, b) { return b.count - a.count; }).slice(0, 10),
    rating: p.rating, ratingCount: p.ratingCount
  };
}


/* ===================== 17_Community.gs ===================== */

/** Event, artikel, membership, asuransi, hilang & temu, adopsi, darurat, sengketa, notifikasi, job terjadwal. */

/* ----------------------------- Event ----------------------------- */

function events_list(ctx, d) {
  var city = str(d.city).toLowerCase();
  var names = partnerNameMap_();
  return dbAll('Events', function (e) { return bool(e.active) && e.date >= todayStr() && (!city || String(e.city).toLowerCase().indexOf(city) >= 0); })
    .sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); })
    .map(function (e) { e.partnerName = names[e.partnerId] || 'PawCare'; e.remaining = num(e.quota) - num(e.booked); return e; });
}

function events_save(ctx, d) {
  req(d, ['title', 'date', 'price', 'quota']);
  var partnerId = ctx.user.role === 'partner' ? myPartner_(ctx).id : str(d.partnerId);
  var row = {
    title: str(d.title, 120), description: str(d.description, 2000), date: str(d.date), time: str(d.time), city: str(d.city, 60),
    location: str(d.location, 200), price: Math.max(0, num(d.price)), quota: Math.max(1, num(d.quota)), photo: str(d.photo), active: d.active === undefined ? true : bool(d.active)
  };
  if (d.id) {
    var e = dbGet('Events', d.id);
    if (ctx.user.role !== 'admin' && e.partnerId !== partnerId) fail('Bukan event milikmu', 403);
    return dbUpdate('Events', e.id, row);
  }
  row.partnerId = partnerId; row.booked = 0;
  return dbInsert('Events', row);
}

function events_buy(ctx, d) {
  var e = dbGet('Events', d.eventId, 'Event');
  if (!bool(e.active) || e.date < todayStr()) fail('Event tidak tersedia');
  if (num(e.booked) >= num(e.quota)) fail('Kuota event penuh');
  dbUpdate('Events', e.id, { booked: num(e.booked) + 1 });
  var t = dbInsert('EventTickets', { eventId: e.id, userId: ctx.user.id, status: 'pending_payment', code: shortCode(6) });
  var pay = payments_create_(ctx.user, 'event', t.id, num(e.price), 'Tiket ' + e.title);
  return { ticket: dbFind('EventTickets', t.id), payment: pay };
}

function events_onPaid_(t) {
  dbUpdate('EventTickets', t.id, { status: 'paid' });
  var e = dbFind('Events', t.eventId);
  if (e && e.partnerId && num(e.price) > 0) {
    var p = dbFind('Partners', e.partnerId);
    if (p) { ledgerHold_(p.id, 'event', t.id, num(e.price), Math.round(num(e.price) * commissionRate_(p, 'event'))); ledgerRelease_('event', t.id); }
  }
  notify(t.userId, 'transaction', 'Tiket event terbit', (e ? e.title : '') + ' · kode ' + t.code, '#/tickets');
}

function events_myTickets(ctx) {
  return newest(dbWhere('EventTickets', { userId: ctx.user.id })).map(function (t) { t.event = dbFind('Events', t.eventId); return t; });
}

/* ---------------------------- Artikel ---------------------------- */

function articles_list(ctx, d) {
  return newest(dbAll('Articles', function (a) { return bool(a.published) && (!d.species || !a.species || a.species === d.species); }))
    .map(function (a) { return pick(a, ['id', 'title', 'species', 'category', 'cover', 'createdAt']); });
}

function articles_get(ctx, d) {
  var a = dbGet('Articles', d.id, 'Artikel');
  if (!bool(a.published)) fail('Artikel tidak ditemukan', 404);
  return a;
}

/* --------------------------- Membership --------------------------- */

function membership_plans() {
  return dbAll('MembershipPlans', function (p) { return bool(p.active); });
}

function membership_buy(ctx, d) {
  var plan = dbGet('MembershipPlans', d.planId, 'Paket');
  if (!bool(plan.active)) fail('Paket tidak tersedia');
  return { payment: payments_create_(ctx.user, 'membership', plan.id, num(plan.price), 'Membership ' + plan.name + ' ' + plan.months + ' bulan') };
}

function membership_onPaid_(pay) {
  var plan = dbFind('MembershipPlans', pay.refId);
  var u = dbFind('Users', pay.userId);
  var start = u.membershipUntil && u.membershipUntil > todayStr() ? u.membershipUntil : todayStr();
  var until = addDays(start, num(plan.months, 1) * 30);
  dbUpdate('Users', u.id, { membershipUntil: until });
  notify(u.id, 'transaction', 'Membership aktif', plan.name + ' berlaku sampai ' + until, '#/account');
}

/* ---------------------------- Asuransi ---------------------------- */

/** Platform hanya mengumpulkan minat; polis diterbitkan perusahaan asuransi berizin mitra. */
function insurance_apply(ctx, d) {
  req(d, ['petId', 'plan']);
  var pet = dbGet('Pets', d.petId, 'Hewan');
  if (pet.ownerId !== ctx.user.id) fail('Bukan hewan milikmu', 403);
  var lead = dbInsert('InsuranceLeads', { userId: ctx.user.id, petId: pet.id, plan: str(d.plan, 60), phone: str(d.phone) || ctx.user.phone, status: 'new', notes: str(d.notes, 300) });
  notifyAdmins_('Minat asuransi hewan', ctx.user.name + ' · ' + pet.name + ' · ' + d.plan, '#/admin/insurance');
  return lead;
}

/* ------------------------- Hilang & temu ------------------------- */

function lostfound_list(ctx, d) {
  var city = str(d.city).toLowerCase();
  return newest(dbAll('LostFound', function (x) { return x.status === 'open' && (!d.type || x.type === d.type) && (!city || String(x.city).toLowerCase().indexOf(city) >= 0); }));
}

function lostfound_save(ctx, d) {
  if (d.id) {
    var x = dbGet('LostFound', d.id);
    if (x.userId !== ctx.user.id && ctx.user.role !== 'admin') fail('Tidak punya akses', 403);
    return dbUpdate('LostFound', x.id, pick(d, ['status', 'description', 'lastSeen', 'photo']));
  }
  req(d, ['type', 'title', 'city']);
  var row = { userId: ctx.user.id, petId: str(d.petId), type: d.type === 'found' ? 'found' : 'lost', title: str(d.title, 100), description: str(d.description, 1000), city: str(d.city, 60), lastSeen: str(d.lastSeen, 200), photo: str(d.photo), contact: str(d.contact) || ctx.user.phone, status: 'open' };
  if (row.petId) { var pet = dbFind('Pets', row.petId); if (pet && pet.ownerId === ctx.user.id && !row.photo) row.photo = pet.photo; }
  return dbInsert('LostFound', row);
}

/* ----------------------------- Adopsi ----------------------------- */

function adoptions_list(ctx, d) {
  return newest(dbAll('Adoptions', function (a) { return a.status === 'open' && (!d.species || a.species === d.species); }));
}

function adoptions_save(ctx, d) {
  if (d.id) {
    var a = dbGet('Adoptions', d.id);
    if (a.posterId !== ctx.user.id && ctx.user.role !== 'admin') fail('Tidak punya akses', 403);
    return dbUpdate('Adoptions', a.id, pick(d, ['status', 'description', 'photo']));
  }
  req(d, ['name', 'species', 'city']);
  return dbInsert('Adoptions', { posterId: ctx.user.id, name: str(d.name, 60), species: str(d.species, 30), breed: str(d.breed, 60), ageText: str(d.ageText, 30), city: str(d.city, 60), description: str(d.description, 1000), photo: str(d.photo), status: 'open' });
}

function adoptions_interest(ctx, d) {
  var a = dbGet('Adoptions', d.id, 'Adopsi');
  notify(a.posterId, 'info', 'Ada yang tertarik mengadopsi ' + a.name, ctx.user.name + ' (' + ctx.user.phone + '): ' + str(d.message, 300), '#/adoption');
  return { sent: true };
}

/* ----------------------------- Darurat ----------------------------- */

function emergency_list(ctx, d) {
  var res = partners_search(ctx, { open24h: true, city: d.city, lat: d.lat, lng: d.lng, limit: 20 });
  return { partners: res.items, tips: setting('emergency_tips'), supportWhatsapp: setting('support_whatsapp') };
}

/* ----------------------------- Sengketa ----------------------------- */

function disputes_create(ctx, d) {
  req(d, ['refType', 'refId', 'reason']);
  var x = dbInsert('Disputes', { userId: ctx.user.id, refType: str(d.refType), refId: str(d.refId), reason: str(d.reason, 1000), status: 'open' });
  notifyAdmins_('Komplain baru', str(d.reason, 100), '#/admin/disputes');
  return x;
}

/* --------------------------- Notifikasi --------------------------- */

function notify(userId, category, title, body, link) {
  if (!userId) return;
  if (isRemoteUser_(userId)) { queueShard(shardOf(userId), 'notify', { userId: userId, category: category, title: title, body: body, link: link }); return; }
  dbInsert('Notifications', { userId: userId, category: category || 'info', title: str(title, 120), body: str(body, 400), link: str(link, 300), read: false });
}

function notifyAdmins_(title, body, link) {
  dbAll('Users', function (u) { return u.role === 'admin' && u.status === 'active'; }).forEach(function (u) { notify(u.id, 'info', title, body, link); });
}

function sendEmail_(to, subject, body) {
  if (!to || /@pawcare\.local$/.test(to)) return;
  try { MailApp.sendEmail({ to: to, subject: subject, body: body + '\n\n— ' + setting('appName') }); }
  catch (e) { console.warn('email gagal: ' + e.message); }
}

function notifications_list(ctx, d) {
  var rows = newest(dbAll('Notifications', function (n) { return n.userId === ctx.user.id && (!d.category || n.category === d.category); }));
  var res = paginate(rows, d);
  res.unread = rows.filter(function (n) { return !bool(n.read); }).length;
  return res;
}

function notifications_read(ctx, d) {
  dbAll('Notifications', function (n) { return n.userId === ctx.user.id && !bool(n.read) && (d.all || n.id === d.id); })
    .forEach(function (n) { dbUpdate('Notifications', n.id, { read: true }); });
  return true;
}

/* -------------------------- Job terjadwal -------------------------- */

/** Trigger harian (06:00): pengingat kesehatan, H-1 booking, auto-selesai pesanan, langganan pakan. */
function dailyJobs() {
  _DB = {}; _SETTINGS = null;
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var soon = addDays(todayStr(), 3);
    dbAll('Reminders', function (r) { return !bool(r.done) && !bool(r.sent) && r.dueDate <= soon; }).forEach(function (r) {
      notify(r.ownerId, 'reminder', 'Pengingat: ' + r.title, 'Jatuh tempo ' + r.dueDate + '. Buat janji sekarang.', '#/booking?category=' + (r.kind === 'grooming' ? 'grooming' : r.kind === 'vaccine' ? 'vaccine' : 'clinic'));
      var u = dbFind('Users', r.ownerId);
      if (u) sendEmail_(u.email, 'Pengingat kesehatan: ' + r.title, 'Jatuh tempo ' + r.dueDate + '. Buka aplikasi untuk membuat janji.');
      dbUpdate('Reminders', r.id, { sent: true });
    });
    var tomorrow = addDays(todayStr(), 1);
    dbAll('Bookings', function (b) { return b.date === tomorrow && b.status === 'paid'; }).forEach(function (b) {
      var p = dbFind('Partners', b.partnerId) || {};
      notify(b.ownerId, 'reminder', 'Besok: jadwal di ' + p.name, b.start + ' · kode ' + b.code, '#/activity/booking/' + b.id);
    });
    var weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();
    dbAll('Orders', function (o) { return o.status === 'shipped' && o.createdAt < weekAgo; }).forEach(function (o) {
      dbUpdate('Orders', o.id, { status: 'delivered' });
      ledgerRelease_('order', o.id);
    });
    // Booking lewat tanggal yang tidak diselesaikan mitra: tetap dilepas setelah 3 hari
    var threeAgo = addDays(todayStr(), -3);
    dbAll('Bookings', function (b) { return ['paid', 'checked_in'].indexOf(b.status) >= 0 && b.date < threeAgo && !bool(b.walkIn); }).forEach(function (b) {
      dbUpdate('Bookings', b.id, { status: 'done' });
      ledgerRelease_('booking', b.id);
    });
    // Konsultasi aktif yang lewat 2x durasi ditutup otomatis
    var limit = num(setting('consult_duration_minutes')) * 2;
    dbAll('Consultations', function (c) { return c.status === 'active' && minutesSince(c.acceptedAt) > limit; }).forEach(function (c) {
      dbUpdate('Consultations', c.id, { status: 'done', endedAt: nowIso(), summary: c.summary || '(ditutup otomatis)', followupUntil: addDays(todayStr(), num(setting('followup_days'))) });
      ledgerRelease_('consult', c.id);
    });
    orders_runRepeats_();
    checkLicenseExpiry_();
    flushOutbox_();
  } finally { lock.releaseLock(); }
}


/* ===================== 19_Admin.gs ===================== */

/** Panel admin: verifikasi mitra, keuangan, sengketa, konten, pengaturan, laporan Dinas. */

function admin_dashboard(ctx, d) {
  var days = num(d.days, 30);
  var since = addDays(todayStr(), -days);
  var paid = dbAll('Payments', function (p) { return p.status === 'paid'; });
  var paidRange = paid.filter(function (p) { return String(p.paidAt).slice(0, 10) >= since; });
  var ledger = dbAll('Ledger', function (l) { return l.status !== 'cancelled'; });
  var bookingFees = dbAll('Bookings', function (b) { return !bool(b.walkIn) && ['paid', 'checked_in', 'done'].indexOf(b.status) >= 0; }).length * num(setting('booking_fee'));
  var membership = paid.filter(function (p) { return p.refType === 'membership'; }).reduce(function (a, p) { return a + num(p.amount); }, 0);
  var daily = {};
  paidRange.forEach(function (p) { var k = String(p.paidAt).slice(0, 10); daily[k] = (daily[k] || 0) + num(p.amount); });
  var byType = {};
  paidRange.forEach(function (p) { byType[p.refType] = (byType[p.refType] || 0) + num(p.amount); });
  var users = dbAll('Users');
  var partners = dbAll('Partners');
  var pets = dbAll('Pets');
  var activePets = {};
  dbAll('MedicalRecords', function (r) { return r.visitDate >= since; }).forEach(function (r) { activePets[r.petId] = 1; });
  return {
    gmvTotal: paid.reduce(function (a, p) { return a + num(p.amount); }, 0),
    gmvRange: paidRange.reduce(function (a, p) { return a + num(p.amount); }, 0),
    takeCommission: ledger.reduce(function (a, l) { return a + num(l.commission); }, 0),
    takeBookingFees: bookingFees, takeMembership: membership,
    transactions: paidRange.length, daily: daily, byType: byType,
    owners: users.filter(function (u) { return u.role === 'owner' && u.status !== 'remote'; }).length,
    guestOwners: users.filter(function (u) { return u.status === 'remote'; }).length,
    shard: SHARD() || '',
    partnersVerified: partners.filter(function (p) { return bool(p.verified); }).length,
    partnersPending: partners.filter(function (p) { return !bool(p.verified) && p.onboardingStatus === 'submitted'; }).length,
    pets: pets.length, activePets: Object.keys(activePets).length,
    openDisputes: dbAll('Disputes', function (x) { return x.status === 'open'; }).length,
    payoutRequests: dbAll('Payouts', function (x) { return x.status === 'requested'; }).length,
    days: days
  };
}

function admin_partners(ctx, d) {
  var users = {};
  dbAll('Users').forEach(function (u) { users[u.id] = u; });
  return newest(dbAll('Partners', function (p) {
    if (d.status === 'pending' && (bool(p.verified) || p.onboardingStatus !== 'submitted')) return false;
    if (d.status === 'draft' && (bool(p.verified) || p.onboardingStatus === 'submitted')) return false;
    if (d.status === 'verified' && !bool(p.verified)) return false;
    if (d.type && !hasType_(p, d.type)) return false;
    return true;
  })).map(function (p) { var u = users[p.userId] || {}; p.email = u.email; p.ownerName = u.name; p.legalData = pick(p.legalData || {}, ['sipNo', 'sipExpiry', 'nib']); delete p.verification; return p; });
}

function admin_verifyPartner(ctx, d) {
  req(d, ['id']);
  var p = dbGet('Partners', d.id, 'Mitra');
  if (bool(d.verified) && !onboardingStatus_(p).complete) fail('Data & dokumen mitra belum lengkap. Tinjau lewat halaman detail mitra.');
  var patch = { verified: bool(d.verified), onboardingStatus: bool(d.verified) ? 'verified' : 'revision' };
  if (d.commissionRate !== undefined) patch.commissionRate = d.commissionRate === '' ? '' : num(d.commissionRate);
  if (!patch.verified) patch.online = false;
  dbUpdate('Partners', p.id, patch);
  notify(p.userId, 'info', patch.verified ? 'Akun mitra terverifikasi' : 'Verifikasi mitra ditunda', patch.verified ? 'Kamu sudah tampil di aplikasi. Atur layanan & jadwal.' : str(d.note, 300) || 'Periksa kembali dokumen izin.', '#/p/home');
  audit(ctx.user.id, patch.verified ? 'verify_partner' : 'unverify_partner', 'Partners', p.id, d.note);
  return dbFind('Partners', p.id);
}

function admin_users(ctx, d) {
  var q = str(d.q).toLowerCase();
  return paginate(newest(dbAll('Users', function (u) { return !q || (u.name + ' ' + u.email + ' ' + u.phone).toLowerCase().indexOf(q) >= 0; })).map(publicUser_), d);
}

function admin_setUserStatus(ctx, d) {
  req(d, ['id']);
  var patch = {};
  if (d.status) { if (['active', 'suspended'].indexOf(d.status) < 0) fail('Status tidak valid'); patch.status = d.status; }
  if (d.role) { if (ROLES.indexOf(d.role) < 0) fail('Peran tidak valid'); patch.role = d.role; }
  if (d.id === ctx.user.id) fail('Tidak bisa mengubah akun sendiri');
  audit(ctx.user.id, 'set_user', 'Users', d.id, JSON.stringify(patch));
  if (patch.status === 'suspended') dbAll('Sessions', function (s) { return s.userId === d.id; }).forEach(function (s) { dbDelete('Sessions', s.token); });
  return publicUser_(dbUpdate('Users', d.id, patch));
}

function admin_payments(ctx, d) {
  var users = {};
  dbAll('Users').forEach(function (u) { users[u.id] = u.name; });
  return paginate(newest(dbAll('Payments', function (p) { return !d.status || p.status === d.status; })).map(function (p) { var v = paymentView_(p); v.userName = users[p.userId]; v.mayarId = p.mayarId; return v; }), d);
}

/** Refund dilakukan manual di dashboard Mayar, lalu dicatat di sini. */
function admin_markRefunded(ctx, d) {
  req(d, ['paymentId']);
  var pay = dbGet('Payments', d.paymentId, 'Pembayaran');
  if (pay.status !== 'paid') fail('Hanya pembayaran lunas yang bisa direfund');
  dbUpdate('Payments', pay.id, { status: 'refunded' });
  var t = refTable_(pay.refType);
  if (pay.refType !== 'membership') {
    var ref = dbFind(t, pay.refId);
    if (ref && ref.status !== undefined) dbUpdate(t, ref.id, { status: 'refunded' });
  }
  ledgerCancel_(pay.refType, pay.refId);
  dbAll('Disputes', function (x) { return x.refId === pay.refId && x.status === 'open'; }).forEach(function (x) { dbUpdate('Disputes', x.id, { status: 'resolved', resolution: 'Refund ' + rupiah(pay.amount) + '. ' + str(d.note, 200) }); });
  notify(pay.userId, 'transaction', 'Refund diproses', rupiah(pay.amount) + ' dikembalikan ke metode pembayaranmu', '#/activity');
  audit(ctx.user.id, 'refund', 'Payments', pay.id, d.note);
  return paymentView_(dbFind('Payments', pay.id));
}

function admin_payouts(ctx, d) {
  var names = partnerNameMap_();
  return newest(dbAll('Payouts', function (p) { return !d.status || p.status === d.status; })).map(function (p) { p.partnerName = names[p.partnerId]; return p; });
}

/** Admin mentransfer manual (atau via fitur disbursement Mayar), lalu menandai di sini. */
function admin_processPayout(ctx, d) {
  req(d, ['id', 'status']);
  var po = dbGet('Payouts', d.id, 'Pencairan');
  if (po.status !== 'requested') fail('Sudah diproses');
  if (['paid', 'rejected'].indexOf(d.status) < 0) fail('Status tidak valid');
  dbUpdate('Payouts', po.id, { status: d.status, processedAt: nowIso(), note: po.note + (d.note ? ' | ' + str(d.note, 200) : '') });
  dbAll('Ledger', function (l) { return l.payoutId === po.id; }).forEach(function (l) {
    dbUpdate('Ledger', l.id, d.status === 'paid' ? { status: 'paid_out' } : { status: 'available', payoutId: '' });
  });
  var p = dbFind('Partners', po.partnerId);
  notify(p.userId, 'transaction', d.status === 'paid' ? 'Dana dicairkan' : 'Pencairan ditolak', rupiah(po.amount) + (d.note ? ' — ' + d.note : ''), '#/p/wallet');
  audit(ctx.user.id, 'payout_' + d.status, 'Payouts', po.id);
  return dbFind('Payouts', po.id);
}

function admin_disputes(ctx, d) {
  var users = {};
  dbAll('Users').forEach(function (u) { users[u.id] = u.name; });
  return newest(dbAll('Disputes', function (x) { return !d.status || x.status === d.status; })).map(function (x) {
    x.userName = users[x.userId];
    var t = { booking: 'Bookings', consult: 'Consultations', order: 'Orders' }[x.refType];
    var ref = t ? dbFind(t, x.refId) : null;
    x.paymentId = ref ? ref.paymentId : '';
    x.amount = ref ? (ref.amount || ref.total) : '';
    return x;
  });
}

function admin_resolveDispute(ctx, d) {
  req(d, ['id', 'resolution']);
  var x = dbGet('Disputes', d.id);
  audit(ctx.user.id, 'resolve_dispute', 'Disputes', x.id, d.resolution);
  notify(x.userId, 'info', 'Komplain ditindaklanjuti', str(d.resolution, 300), '#/activity');
  return dbUpdate('Disputes', x.id, { status: 'resolved', resolution: str(d.resolution, 1000) });
}

function admin_settings() {
  var cur = setting_cache_();
  return Object.keys(DEFAULT_SETTINGS).map(function (k) {
    return { key: k, value: cur[k] !== undefined ? cur[k] : DEFAULT_SETTINGS[k][0], description: DEFAULT_SETTINGS[k][1] };
  }).concat([{ key: '_mayarMode', value: mayarMode_(), description: 'Ubah di Script Properties (MAYAR_MODE)', readonly: true }]);
}

function admin_saveSetting(ctx, d) {
  req(d, ['key']);
  if (!DEFAULT_SETTINGS[d.key]) fail('Pengaturan tidak dikenal');
  var existing = dbFind('Settings', d.key);
  if (existing) dbUpdate('Settings', d.key, { value: str(d.value, 2000) });
  else dbInsert('Settings', { key: d.key, value: str(d.value, 2000), description: DEFAULT_SETTINGS[d.key][1] });
  audit(ctx.user.id, 'setting', 'Settings', d.key, d.value);
  _SETTINGS = null;
  return true;
}

var CONTENT_TABLES = ['Banners', 'Articles', 'Events', 'MembershipPlans', 'Vouchers'];

function admin_listContent(ctx, d) {
  if (CONTENT_TABLES.indexOf(d.table) < 0) fail('Tabel tidak diizinkan');
  return newest(dbAll(d.table));
}

function admin_saveContent(ctx, d) {
  if (CONTENT_TABLES.indexOf(d.table) < 0) fail('Tabel tidak diizinkan');
  var row = d.row || {};
  var cols = SCHEMA[d.table];
  var clean = {};
  cols.forEach(function (c) { if (row[c] !== undefined && c !== 'id' && c !== 'createdAt') clean[c] = row[c]; });
  if (d.table === 'Vouchers' && clean.code) clean.code = String(clean.code).toUpperCase();
  if (d.table === 'Vouchers' && typeof clean.appliesTo === 'string') clean.appliesTo = clean.appliesTo ? clean.appliesTo.split(',').map(function (s) { return s.trim(); }) : [];
  if (d.table === 'MembershipPlans' && typeof clean.benefits === 'string') clean.benefits = clean.benefits.split('\n').filter(String);
  if (d.table === 'Articles' && !row.id) clean.authorId = ctx.user.id;
  if (d.table === 'Events' && !row.id) clean.booked = 0;
  audit(ctx.user.id, 'content', d.table, row.id || 'new');
  return row.id ? dbUpdate(d.table, row.id, clean) : dbInsert(d.table, clean);
}

function admin_deleteContent(ctx, d) {
  if (CONTENT_TABLES.indexOf(d.table) < 0) fail('Tabel tidak diizinkan');
  audit(ctx.user.id, 'delete_content', d.table, d.id);
  return dbDelete(d.table, d.id);
}

/**
 * Laporan agregat penyakit zoonosis/menular untuk Dinas Peternakan (tanpa identitas pemilik).
 * Meniru fungsi pelaporan ePuskesmas ke dinas kesehatan.
 */
function admin_dinasReport(ctx, d) {
  var from = str(d.from) || addDays(todayStr(), -30), to = str(d.to) || todayStr();
  var codes = String(setting('zoonotic_codes')).split(',').map(function (s) { return s.trim().toUpperCase(); }).filter(String);
  var pets = {}, users = {};
  dbAll('Pets').forEach(function (p) { pets[p.id] = p; });
  dbAll('Users').forEach(function (u) { users[u.id] = u; });
  var agg = {};
  dbAll('MedicalRecords', function (r) { return r.visitDate >= from && r.visitDate <= to && codes.indexOf(String(r.diagnosisCode).toUpperCase()) >= 0; }).forEach(function (r) {
    var pet = pets[r.petId] || {};
    var city = (users[pet.ownerId] || {}).city || '-';
    var key = [city, pet.species || '-', String(r.diagnosisCode).toUpperCase()].join('|');
    agg[key] = (agg[key] || 0) + 1;
  });
  var rabiesVax = {};
  dbAll('Vaccinations', function (v) { return v.date >= from && v.date <= to && /rabies/i.test(v.name); }).forEach(function (v) {
    var pet = pets[v.petId] || {};
    var city = (users[pet.ownerId] || {}).city || '-';
    rabiesVax[city] = (rabiesVax[city] || 0) + 1;
  });
  var rows = Object.keys(agg).map(function (k) { var p = k.split('|'); return { city: p[0], species: p[1], code: p[2], cases: agg[k] }; })
    .sort(function (a, b) { return b.cases - a.cases; });
  var csv = 'kota,spesies,kode_diagnosis,jumlah_kasus\n' + rows.map(function (r) { return [r.city, r.species, r.code, r.cases].join(','); }).join('\n');
  return { from: from, to: to, codes: codes, rows: rows, rabiesVaccinations: rabiesVax, csv: csv };
}

function admin_audit(ctx, d) {
  return paginate(newest(dbAll('AuditLog', function (a) { return !d.entity || a.entity === d.entity; })), d);
}

function admin_insuranceLeads(ctx) {
  var users = {}, pets = {};
  dbAll('Users').forEach(function (u) { users[u.id] = u; });
  dbAll('Pets').forEach(function (p) { pets[p.id] = p; });
  return newest(dbAll('InsuranceLeads')).map(function (l) { l.userName = (users[l.userId] || {}).name; l.petName = (pets[l.petId] || {}).name; l.species = (pets[l.petId] || {}).species; return l; });
}


/* ===================== 20_Setup.gs ===================== */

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
