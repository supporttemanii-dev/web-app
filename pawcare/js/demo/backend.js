/* FILE DIBUAT OTOMATIS oleh tools/build-demo.js dari folder backend/. Jangan diedit langsung. */
/* ---- 00_Config.gs ---- */
/**
 * PawCare backend — konfigurasi skema database (Google Sheets).
 * Setiap key = nama sheet, value = daftar kolom. Kolom di JSON_COLS disimpan sebagai JSON.
 */
var SCHEMA = {
  Users: ['id', 'email', 'phone', 'name', 'role', 'passHash', 'salt', 'pinHash', 'status', 'city', 'address', 'referralCode', 'referredBy', 'membershipUntil', 'points', 'resetCode', 'resetExpires', 'home', 'shards', 'createdAt'],
  Sessions: ['token', 'userId', 'createdAt', 'expiresAt'],
  Partners: ['id', 'userId', 'type', 'name', 'city', 'address', 'lat', 'lng', 'phone', 'bio', 'licenseNo', 'licenseFileId', 'specialties', 'species', 'open24h', 'homeVisit', 'rating', 'ratingCount', 'verified', 'online', 'chatPrice', 'commissionRate', 'bankName', 'bankAccount', 'bankHolder', 'photo', 'createdAt'],
  Services: ['id', 'partnerId', 'category', 'name', 'description', 'price', 'durationMin', 'sizePricing', 'active', 'createdAt'],
  Schedules: ['id', 'partnerId', 'serviceId', 'date', 'start', 'end', 'quota', 'booked', 'location', 'createdAt'],
  Pets: ['id', 'ownerId', 'name', 'species', 'breed', 'sex', 'birthDate', 'weightKg', 'color', 'sterilized', 'microchip', 'allergies', 'chronic', 'bloodType', 'behaviorNotes', 'photo', 'shareCode', 'deceased', 'home', 'createdAt'],
  PetAccess: ['id', 'petId', 'partnerId', 'partnerName', 'grantedBy', 'until', 'revoked', 'createdAt'],
  MedicalRecords: ['id', 'petId', 'partnerId', 'partnerName', 'authorUserId', 'visitDate', 'type', 'subjective', 'objective', 'temp', 'pulse', 'resp', 'weightKg', 'bcs', 'assessment', 'diagnosisCode', 'diagnosisName', 'plan', 'nextControl', 'refType', 'refId', 'locked', 'addendum', 'createdAt'],
  Vaccinations: ['id', 'petId', 'kind', 'name', 'batch', 'date', 'nextDue', 'partnerId', 'partnerName', 'notes', 'createdAt'],
  Weights: ['id', 'petId', 'date', 'weightKg', 'createdAt'],
  Prescriptions: ['id', 'petId', 'recordId', 'partnerId', 'partnerName', 'items', 'notes', 'validUntil', 'status', 'createdAt'],
  Bookings: ['id', 'code', 'ownerId', 'petId', 'partnerId', 'serviceId', 'scheduleId', 'category', 'date', 'start', 'address', 'notes', 'status', 'amount', 'discount', 'commission', 'paymentId', 'payMethod', 'walkIn', 'partnerNotes', 'beforePhoto', 'afterPhoto', 'consent', 'createdAt'],
  Consultations: ['id', 'ownerId', 'petId', 'partnerId', 'status', 'complaint', 'category', 'amount', 'discount', 'commission', 'paymentId', 'acceptedAt', 'endedAt', 'summary', 'outcome', 'referralPartnerId', 'videoRoom', 'followupUntil', 'parentId', 'consent', 'createdAt'],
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
  AuditLog: ['id', 'userId', 'action', 'entity', 'entityId', 'detail', 'createdAt']
};

var JSON_COLS = {
  Users: ['shards'], Partners: ['specialties', 'species'], Services: ['sizePricing'],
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
  rabies_endemic: ['true', 'Wilayah endemis rabies: pengingat rabies tahunan diutamakan']
};

/** Kategori layanan → kunci komisi. */
var CATEGORY_COMMISSION = {
  consult_chat: 'commission_chat', clinic: 'commission_clinic', homevisit: 'commission_homevisit',
  grooming: 'commission_grooming', hotel: 'commission_hotel', sitter: 'commission_hotel',
  vaccine: 'commission_vaccine', lab: 'commission_lab', shop: 'commission_shop', event: 'commission_event'
};

var PARTNER_TYPES = ['vet', 'clinic', 'groomer', 'hotel', 'shop', 'lab'];
var ROLES = ['owner', 'partner', 'admin'];

/* ---- 01_Util.gs ---- */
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

/* ---- 02_Db.gs ---- */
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

/* ---- 03_Auth.gs ---- */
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
  if (u.role === 'partner') o.partner = dbFirst('Partners', { userId: u.id });
  return o;
}

function auth_register(ctx, d) {
  req(d, ['name', 'email', 'phone', 'password']);
  var email = str(d.email, 120).toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) fail('Format email tidak valid');
  if (String(d.password).length < 8) fail('Password minimal 8 karakter');
  if (dbFirst('Users', { email: email })) fail('Email sudah terdaftar');
  var role = d.partnerType ? 'partner' : 'owner';
  if (d.partnerType && PARTNER_TYPES.indexOf(d.partnerType) < 0) fail('Jenis mitra tidak valid');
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
      userId: user.id, type: d.partnerType, name: str(d.businessName || d.name, 100), city: str(d.city, 60),
      address: str(d.address, 200), phone: user.phone, licenseNo: str(d.licenseNo, 60),
      rating: 0, ratingCount: 0, verified: false, online: false, chatPrice: d.partnerType === 'vet' ? 50000 : '',
      commissionRate: '', open24h: false, homeVisit: false, species: ['kucing', 'anjing'], specialties: []
    });
    notifyAdmins_('Mitra baru menunggu verifikasi', user.name + ' (' + d.partnerType + ')', '#/admin/partners');
  }
  if (referrer) {
    var bonus = num(setting('referral_bonus_points'));
    dbUpdate('Users', referrer.id, { points: num(referrer.points) + bonus });
    dbUpdate('Users', user.id, { points: bonus });
    notify(referrer.id, 'transaction', 'Bonus referral', user.name + ' bergabung memakai kodemu. +' + bonus + ' poin', '#/account');
  }
  notify(user.id, 'info', 'Selamat datang di ' + setting('appName') + '!', role === 'owner' ? 'Tambahkan hewan pertamamu untuk membuat jadwal vaksin otomatis.' : 'Lengkapi profil & dokumen izin agar akunmu diverifikasi admin.', role === 'owner' ? '#/pets/new' : '#/p/profile');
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

/* ---- 04_Router.gs ---- */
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
  'pets.byShareCode': { fn: pets_byShareCode, a: 1, r: ['partner'] },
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
  var online = partners.filter(function (p) { return p.type === 'vet' && bool(p.online); }).slice(0, 10);
  // mitra di kota pengguna tampil lebih dulu, lalu wilayah lain
  var same = function (p) { return city && String(p.city).toLowerCase() === city.toLowerCase() ? 1 : 0; };
  var nearby = partners.filter(function (p) { return p.type !== 'vet'; });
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
    paymentMode: prop('MAYAR_MODE') || 'live', followupDays: num(setting('followup_days'))
  };
}

/* ---- 05_Shard.gs ---- */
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
    if (p) a.partner = { id: p.id, name: p.name, type: p.type, verified: bool(p.verified), userId: p.userId };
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
  'prescriptions.save': function (c, d) { return prescriptions_save(c, d); }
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

/* ---- 10_Pets.gs ---- */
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
  patch.shareCode = newShareCode_();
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
  if (partner.type !== 'vet' && partner.type !== 'clinic') fail('Hanya dokter hewan/klinik yang dapat menulis resep', 403);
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

/* ---- 11_Partners.gs ---- */
/** Mitra (dokter, klinik, groomer, hotel, toko, lab), layanan, jadwal & kuota, ulasan. */

function partnerCard_(p) {
  return pick(p, ['id', 'type', 'name', 'city', 'address', 'photo', 'rating', 'ratingCount', 'online', 'chatPrice', 'specialties', 'species', 'open24h', 'homeVisit', 'bio', 'lat', 'lng', 'verified']);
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
    if (d.type && p.type !== d.type) return false;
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
    products: p.type === 'shop' || p.type === 'clinic' ? dbAll('Products', function (x) { return x.partnerId === p.id && bool(x.active) && bool(x.listed); }).slice(0, 30) : [],
    events: dbAll('Events', function (e) { return e.partnerId === p.id && bool(e.active) && e.date >= todayStr(); })
  };
}

function partners_me(ctx) {
  var p = myPartner_(ctx);
  return { partner: p, services: services_mine(ctx), user: publicUser_(ctx.user) };
}

function partners_update(ctx, d) {
  var p = myPartner_(ctx);
  var fields = ['name', 'city', 'address', 'lat', 'lng', 'phone', 'bio', 'licenseNo', 'licenseFileId', 'specialties', 'species', 'open24h', 'homeVisit', 'chatPrice', 'bankName', 'bankAccount', 'bankHolder', 'photo'];
  var patch = pick(d, fields);
  ['name', 'city', 'address', 'phone', 'bio', 'licenseNo', 'bankName', 'bankAccount', 'bankHolder'].forEach(function (k) { if (patch[k] !== undefined) patch[k] = str(patch[k], 500); });
  if (typeof patch.specialties === 'string') patch.specialties = patch.specialties.split(',').map(function (s) { return s.trim(); }).filter(String);
  if (typeof patch.species === 'string') patch.species = patch.species.split(',').map(function (s) { return s.trim().toLowerCase(); }).filter(String);
  if (patch.chatPrice !== undefined) patch.chatPrice = Math.max(0, num(patch.chatPrice));
  // Mengubah nomor izin membuat status verifikasi diperiksa ulang
  if (patch.licenseNo !== undefined && patch.licenseNo !== p.licenseNo && bool(p.verified)) {
    patch.verified = false;
    notifyAdmins_('Mitra mengubah nomor izin', p.name, '#/admin/partners');
  }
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

/* ---- 12_Bookings.gs ---- */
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
  if (d.record && (p.type === 'vet' || p.type === 'clinic')) {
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
  if (d.shareCode && !isLocalId(str(d.shareCode).toUpperCase())) {
    var att = callShard(shardOf(str(d.shareCode).toUpperCase()), 'walkinAttach', { shareCode: d.shareCode, partner: { id: p.id, name: p.name } });
    pet = upsertShadowPet_(att.pet);
  } else if (d.shareCode) {
    pet = dbFirst('Pets', { shareCode: str(d.shareCode).toUpperCase() });
    if (!pet) fail('Kode hewan tidak ditemukan');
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
    pet = dbInsert('Pets', { ownerId: owner.id, name: str(d.petName, 60), species: str(d.species, 30), breed: str(d.breed, 60), sex: str(d.sex), shareCode: newShareCode_(), weightKg: num(d.weightKg) || '', home: SHARD() });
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

/* ---- 13_Consult.gs ---- */
/** Konsultasi chat & video dengan dokter hewan, plus triase gejala berbasis aturan. */

function consult_vets(ctx, d) {
  var rows = dbAll('Partners', function (p) {
    if (p.type !== 'vet' && p.type !== 'clinic') return false;
    if (!bool(p.verified) || num(p.chatPrice) <= 0) return false;
    if (d.onlineOnly !== false && !bool(p.online)) return false;
    if (d.category && d.category !== 'umum' && (p.specialties || []).join(' ').toLowerCase().indexOf(String(d.category).toLowerCase()) < 0) return false;
    if (d.species && (p.species || []).length && p.species.indexOf(d.species) < 0) return false;
    return true;
  });
  rows.sort(function (a, b) { return (bool(b.online) - bool(a.online)) || (num(b.rating) - num(a.rating)); });
  return rows.map(partnerCard_);
}

function consult_create(ctx, d) {
  req(d, ['partnerId', 'petId', 'complaint']);
  if (!bool(d.consent)) fail('Setujui pembagian rekam medis ke dokter untuk melanjutkan');
  var vet = dbGet('Partners', d.partnerId, 'Dokter');
  if (!bool(vet.verified) || num(vet.chatPrice) <= 0) fail('Dokter tidak menerima konsultasi');
  if (!bool(vet.online)) fail('Dokter sedang offline. Pilih dokter lain yang online.');
  var pet = ensurePet_(ctx, d.petId);
  if (pet.ownerId !== ctx.user.id) fail('Bukan hewan milikmu', 403);
  var price = num(vet.chatPrice);
  var disc = applyDiscounts_(ctx.user, price, 'consult_chat', d);
  var amount = Math.max(0, price - disc.discount);
  var c = dbInsert('Consultations', {
    ownerId: ctx.user.id, petId: pet.id, partnerId: vet.id, status: 'pending_payment', complaint: str(d.complaint, 2000),
    category: str(d.category) || 'umum', amount: amount, discount: disc.discount,
    commission: Math.round(price * commissionRate_(vet, 'consult_chat')), consent: true
  });
  consumeDiscounts_(ctx.user, disc);
  if (d.fileId) dbInsert('Messages', { consultationId: c.id, senderId: ctx.user.id, text: '(lampiran keluhan)', fileId: str(d.fileId) });
  var pay = payments_create_(ctx.user, 'consult', c.id, amount, 'Konsultasi ' + vet.name + ' untuk ' + pet.name);
  return { consultation: dbFind('Consultations', c.id), payment: pay };
}

function consult_onPaid_(c) {
  dbUpdate('Consultations', c.id, { status: 'waiting' });
  var vet = dbFind('Partners', c.partnerId);
  var pet = dbFind('Pets', c.petId) || {};
  ledgerHold_(vet.id, 'consult', c.id, num(c.amount) + num(c.discount), c.commission);
  grantAccess_(pet, vet, 30, 'consult');
  notify(vet.userId, 'transaction', 'Konsultasi baru menunggu', pet.name + ' (' + pet.species + '): ' + String(c.complaint).slice(0, 80), '#/p/consults/' + c.id);
  try { sendEmail_(dbFind('Users', vet.userId).email, 'Konsultasi baru menunggu', 'Pasien ' + pet.name + ' menunggu. Buka aplikasi mitra untuk menerima.'); } catch (e) { }
}

function consultChecked_(ctx, id) {
  var c = dbGet('Consultations', id, 'Konsultasi');
  if (ctx.user.role === 'admin' || c.ownerId === ctx.user.id) return c;
  if (ctx.user.role === 'partner' && myPartner_(ctx).id === c.partnerId) return c;
  fail('Tidak punya akses', 403);
}

function consultView_(c) {
  var vet = dbFind('Partners', c.partnerId) || {};
  var pet = dbFind('Pets', c.petId) || {};
  var owner = dbFind('Users', c.ownerId) || {};
  c.vetName = vet.name; c.vetPhoto = vet.photo; c.petName = pet.name; c.petSpecies = pet.species; c.petId = pet.id;
  c.ownerName = owner.name;
  c.durationMin = num(setting('consult_duration_minutes'));
  c.minutesLeft = c.status === 'active' && c.acceptedAt ? Math.max(0, Math.round(c.durationMin - minutesSince(c.acceptedAt))) : null;
  c.canRefund = c.status === 'waiting' && minutesSince(paidAt_(c)) > num(setting('consult_accept_minutes'));
  c.canFollowup = c.status === 'done' && c.followupUntil >= todayStr() && !dbFirst('Consultations', { parentId: c.id });
  c.reviewed = !!dbFirst('Reviews', { refType: 'consult', refId: c.id });
  return c;
}

function paidAt_(ref) {
  var p = ref.paymentId ? dbFind('Payments', ref.paymentId) : null;
  return p && p.paidAt ? p.paidAt : ref.createdAt;
}

function consult_mine(ctx, d) {
  var rows;
  if (ctx.user.role === 'partner') {
    var p = myPartner_(ctx);
    rows = dbAll('Consultations', function (c) { return c.partnerId === p.id && c.status !== 'pending_payment' && (!d.status || c.status === d.status); });
  } else {
    rows = dbAll('Consultations', function (c) { return c.ownerId === ctx.user.id; });
  }
  return newest(rows).map(consultView_);
}

function consult_get(ctx, d) {
  var c = consultView_(consultChecked_(ctx, d.id));
  if (ctx.user.role === 'partner') {
    var full = pets_get(ctx, { id: c.petId }); // diteruskan ke kota asal bila hewan tamu
    c.pet = full.pet;
    c.history = full.records.slice(0, 5);
    c.vaccines = full.vaccines.slice(0, 5);
  }
  return c;
}

function consult_messages(ctx, d) {
  var c = consultChecked_(ctx, d.id);
  var since = str(d.since);
  var msgs = dbAll('Messages', function (m) { return m.consultationId === c.id && (!since || m.createdAt > since); })
    .sort(function (a, b) { return String(a.createdAt).localeCompare(String(b.createdAt)); });
  return { status: c.status, minutesLeft: consultView_(c).minutesLeft, videoRoom: c.status === 'active' ? c.videoRoom : '', messages: msgs };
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
  if (c.status === 'active') { /* ok */ }
  else if (c.status === 'waiting' && isOwner) { /* pemilik boleh menambah info sambil menunggu */ }
  else fail('Sesi konsultasi tidak aktif');
  if (!str(d.text) && !d.fileId) fail('Pesan kosong');
  return dbInsert('Messages', { consultationId: c.id, senderId: ctx.user.id, text: maskContacts_(str(d.text, 2000)), fileId: str(d.fileId) });
}

function consult_accept(ctx, d) {
  var c = consultChecked_(ctx, d.id);
  if (c.status !== 'waiting') fail('Status konsultasi: ' + c.status);
  var room = 'pawcare-' + c.id.toLowerCase() + '-' + shortCode(5).toLowerCase();
  dbUpdate('Consultations', c.id, { status: 'active', acceptedAt: nowIso(), videoRoom: room });
  dbInsert('Messages', { consultationId: c.id, senderId: 'system', text: 'Dokter telah bergabung. Sesi berlangsung ' + setting('consult_duration_minutes') + ' menit.' });
  notify(c.ownerId, 'transaction', 'Dokter siap berkonsultasi', 'Buka chat sekarang', '#/consult/' + c.id);
  return consultView_(dbFind('Consultations', c.id));
}

/**
 * Akhiri sesi. outcome: home_care | prescription | referral.
 * Ringkasan otomatis masuk RME-H; resep (opsional) dibuat sebagai e-resep.
 */
function consult_finish(ctx, d) {
  req(d, ['id', 'summary', 'outcome']);
  var c = consultChecked_(ctx, d.id);
  if (c.status !== 'active' && c.status !== 'waiting') fail('Status konsultasi: ' + c.status);
  var p = myPartner_(ctx);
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
    ownerId: parent.ownerId, petId: parent.petId, partnerId: parent.partnerId, status: 'waiting', complaint: 'Lanjutan: ' + str(d.complaint, 1500),
    category: parent.category, amount: 0, discount: 0, commission: 0, parentId: parent.id, consent: true
  });
  var vet = dbFind('Partners', parent.partnerId);
  notify(vet.userId, 'transaction', 'Konsultasi lanjutan', 'Pasien kembali untuk konsultasi lanjutan gratis', '#/p/consults/' + c.id);
  return consultView_(c);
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

/* ---- 14_Shop.gs ---- */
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
  if (['shop', 'clinic', 'vet'].indexOf(p.type) < 0) fail('Jenis mitra ini tidak menjual produk', 403);
  if (PRODUCT_CATEGORIES.indexOf(d.category) < 0) fail('Kategori produk tidak valid');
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

/* ---- 16_Payments.gs ---- */
/**
 * Pembayaran via Mayar.id (Headless API v1: invoice/create & invoice/{id}).
 * Script Properties:
 *   MAYAR_MODE      = mock | sandbox | live   (mock: tombol simulasi bayar, tanpa Mayar)
 *   MAYAR_API_KEY   = API key dari dashboard Mayar (Integration → API Key)
 *   MAYAR_BASE_URL  = opsional, override base URL (default live https://api.mayar.id/hl/v1, sandbox https://api.mayar.club/hl/v1)
 *   WEBHOOK_TOKEN   = opsional, string acak; daftarkan webhook sebagai <WEB_APP_URL>?token=<WEBHOOK_TOKEN>
 * Status pembayaran SELALU diverifikasi ulang ke API Mayar; isi webhook tidak dipercaya mentah-mentah.
 */

function mayarBase_() {
  var override = prop('MAYAR_BASE_URL');
  if (override) return override.replace(/\/$/, '');
  return prop('MAYAR_MODE') === 'sandbox' ? 'https://api.mayar.club/hl/v1' : 'https://api.mayar.id/hl/v1';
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

/* ---- 17_Community.gs ---- */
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
    flushOutbox_();
  } finally { lock.releaseLock(); }
}

/* ---- 19_Admin.gs ---- */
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
    partnersPending: partners.filter(function (p) { return !bool(p.verified); }).length,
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
    if (d.status === 'pending' && bool(p.verified)) return false;
    if (d.status === 'verified' && !bool(p.verified)) return false;
    if (d.type && p.type !== d.type) return false;
    return true;
  })).map(function (p) { var u = users[p.userId] || {}; p.email = u.email; p.ownerName = u.name; return p; });
}

function admin_verifyPartner(ctx, d) {
  req(d, ['id']);
  var p = dbGet('Partners', d.id, 'Mitra');
  var patch = { verified: bool(d.verified) };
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

/* ---- 20_Setup.gs ---- */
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

  installTriggers();
  Logger.log('Setup selesai. Spreadsheet: ' + ss.getUrl());
  Logger.log('WEBHOOK_TOKEN: ' + props.getProperty('WEBHOOK_TOKEN') + ' → URL webhook Mayar: <WEB_APP_URL>?token=<WEBHOOK_TOKEN>');
  return ss.getUrl();
}

function installTriggers() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (['reconcilePayments', 'dailyJobs'].indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('reconcilePayments').timeBased().everyMinutes(10).create();
  ScriptApp.newTrigger('dailyJobs').timeBased().everyDays(1).atHour(6).create();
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
    var p = { userId: u.id, type: type, name: name, city: pcity, address: bali.address || extra.address || ('Jl. Utama No. 1, ' + CITY), phone: u.phone, bio: extra.bio || '', licenseNo: extra.license || 'SIP/DRH/2026/001', rating: extra.rating || 4.8, ratingCount: extra.rc || 25, verified: true, online: !!extra.online, chatPrice: extra.chatPrice || '', commissionRate: '', open24h: !!extra.open24h, homeVisit: !!extra.homeVisit, species: ['kucing', 'anjing'], specialties: extra.specialties || [], bankName: 'BCA', bankAccount: '1234567890', bankHolder: name, lat: bali.lat || (-8.67 + Math.random() * 0.05), lng: bali.lng || (115.2 + Math.random() * 0.05), photo: '' };
    return dbInsert('Partners', p);
  }
  var owner = mkUser('owner@demo.test', 'Putu Pemilik', 'owner', CITY, '081234567890');
  var vet = mkPartner('vet@demo.test', 'drh. Ayu Lestari' + (SHARD() ? ' (' + CITY + ')' : ''), 'vet', { online: true, chatPrice: 50000, specialties: ['kucing', 'kulit', 'umum'], bio: 'Dokter hewan kucing & dermatologi, 8 tahun pengalaman.' });
  var vet2 = mkPartner('vet2@demo.test', 'drh. Made Wirawan', 'vet', { online: true, chatPrice: 65000, specialties: ['anjing', 'eksotik', 'umum'], bio: 'Anjing & hewan eksotik.' });
  var clinic = mkPartner('clinic@demo.test', 'Klinik Hewan Sehat ' + CITY, 'clinic', { open24h: true, homeVisit: true, chatPrice: 45000, online: true, specialties: ['umum', 'bedah'], bio: 'Klinik 24 jam, rawat inap, rontgen, USG.' });
  var groom = mkPartner('groomer@demo.test', 'Paws & Bubbles Grooming', 'groomer', { homeVisit: true, bio: 'Salon & grooming panggilan.' });
  var hotel = mkPartner('hotel@demo.test', 'Ubud Pet Hotel', 'hotel', { bio: 'Penitipan ber-AC di Ubud, laporan foto harian. Cocok saat mudik & liburan.' });
  var shop = mkPartner('shop@demo.test', 'Toko Anabul Sejahtera', 'shop', { bio: 'Pakan, vitamin, aksesori, apotek hewan.' });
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

  var pet = dbInsert('Pets', { ownerId: owner.id, name: 'Mochi', species: 'kucing', breed: 'Persia', sex: 'betina', birthDate: addDays(todayStr(), -400), weightKg: 3.8, color: 'Putih', sterilized: true, shareCode: newShareCode_(), home: SHARD(), allergies: '', chronic: '', behaviorNotes: 'Takut suara keras' });
  generateReminders_(pet);
  dbInsert('Weights', { petId: pet.id, date: addDays(todayStr(), -120), weightKg: 3.2 });
  dbInsert('Weights', { petId: pet.id, date: addDays(todayStr(), -60), weightKg: 3.5 });
  dbInsert('Weights', { petId: pet.id, date: todayStr(), weightKg: 3.8 });
  dbInsert('Vaccinations', { petId: pet.id, kind: 'vaccine', name: 'Vaksin F3', batch: 'B12345', date: addDays(todayStr(), -330), nextDue: addDays(todayStr(), 35), partnerId: clinic.id, notes: '' });
  dbInsert('MedicalRecords', { petId: pet.id, partnerId: clinic.id, authorUserId: clinic.userId, visitDate: addDays(todayStr(), -60), type: 'visit', subjective: 'Gatal di telinga 1 minggu', objective: 'Serumen coklat, tungau (+)', temp: 38.6, weightKg: 3.5, bcs: 5, assessment: 'Otitis eksterna karena tungau telinga', diagnosisCode: 'OTODECTES', diagnosisName: 'Otodectes (tungau telinga)', plan: 'Tetes telinga 7 hari, kontrol 2 minggu', locked: true });
  Logger.log('Data demo dibuat. Login: owner@demo.test / vet@demo.test / clinic@demo.test / groomer@demo.test / shop@demo.test / lab@demo.test — password: ' + pass);
  return 'ok';
}
