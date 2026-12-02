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
