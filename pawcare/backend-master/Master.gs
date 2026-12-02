/**
 * PawCare MASTER — command center untuk semua server kota.
 * Tugas: (1) direktori kota & email pengguna, (2) dasbor nasional, (3) menyebarkan pengaturan & konten,
 * (4) meneruskan webhook Mayar ke semua kota, (5) laporan Dinas gabungan.
 * Master TIDAK dilewati oleh transaksi sehari-hari, agar tidak menjadi titik macet.
 *
 * Script Properties: SHARED_SECRET (sama dengan semua kota), MASTER_ADMIN_EMAIL, MASTER_ADMIN_PASSWORD (sekali, saat setup),
 * WEBHOOK_TOKEN (dibuat setup).
 */

var M_SCHEMA = {
  Shards: ['code', 'city', 'apiUrl', 'active', 'account', 'notes', 'createdAt'],
  Directory: ['emailHash', 'shard', 'createdAt'],
  Snapshots: ['date', 'shard', 'data', 'createdAt'],
  Broadcasts: ['id', 'kind', 'payload', 'results', 'createdAt'],
  AuditLog: ['id', 'who', 'action', 'detail', 'createdAt']
};
var M_PK = { Shards: 'code', Directory: 'emailHash', Snapshots: 'date', Broadcasts: 'id', AuditLog: 'id' };

function MErr(message, code) { this.message = message; this.code = code || 400; }
function mfail(m, c) { throw new MErr(m, c); }
function mprop(k) { return PropertiesService.getScriptProperties().getProperty(k) || ''; }
function mnow() { return new Date().toISOString(); }
function muid(p) { return (p || '') + Utilities.getUuid().replace(/-/g, '').slice(0, 16); }

function mhmac(text) {
  var s = mprop('SHARED_SECRET');
  if (!s) mfail('SHARED_SECRET belum diisi', 500);
  return Utilities.computeHmacSha256Signature(String(text), s).map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}

function msha(text) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(text), Utilities.Charset.UTF_8).map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}

/* ------------------------------ Sheet sederhana ------------------------------ */
var _M = {};
function mss() {
  if (!_M.ss) { var id = mprop('SPREADSHEET_ID'); _M.ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet(); }
  return _M.ss;
}
function mtable(name) {
  if (_M[name]) return _M[name];
  var sh = mss().getSheetByName(name);
  if (!sh) mfail('Sheet ' + name + ' belum ada. Jalankan setupMaster().', 500);
  var v = sh.getDataRange().getValues();
  var h = v[0].map(String), rows = [];
  for (var i = 1; i < v.length; i++) { if (v[i].join('') === '') continue; var o = { __row: i + 1 }; h.forEach(function (k, j) { o[k] = v[i][j] instanceof Date ? v[i][j].toISOString() : v[i][j]; }); rows.push(o); }
  _M[name] = { sh: sh, h: h, rows: rows };
  return _M[name];
}
function mall(name, f) { return mtable(name).rows.filter(function (r) { return !f || f(r); }); }
function mfind(name, key) { var pk = M_PK[name]; return mtable(name).rows.filter(function (r) { return String(r[pk]) === String(key); })[0] || null; }
function minsert(name, o) {
  var t = mtable(name);
  if (M_PK[name] === 'id' && !o.id) o.id = muid('M');
  if (!o.createdAt) o.createdAt = mnow();
  t.sh.appendRow(t.h.map(function (k) { var v = o[k]; return v === undefined || v === null ? '' : typeof v === 'object' ? JSON.stringify(v) : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : v; }));
  o.__row = t.sh.getLastRow(); t.rows.push(o);
  return o;
}
function mupdate(name, key, patch) {
  var t = mtable(name), r = mfind(name, key);
  if (!r) mfail('Data tidak ditemukan', 404);
  for (var k in patch) r[k] = patch[k];
  t.sh.getRange(r.__row, 1, 1, t.h.length).setValues([t.h.map(function (k) { var v = r[k]; return v === undefined || v === null ? '' : typeof v === 'object' ? JSON.stringify(v) : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : v; })]);
  return r;
}
function mbool(v) { return v === true || v === 'TRUE' || v === 'true'; }

/* ------------------------------ HTTP ------------------------------ */
function doGet() { return mjson({ ok: true, data: { app: 'PawCare MASTER', time: mnow(), shards: mall('Shards', function (s) { return mbool(s.active); }).length } }); }

function doPost(e) {
  var body = {};
  try { body = JSON.parse(e.postData.contents || '{}'); } catch (x) { return mjson({ ok: false, error: 'JSON tidak valid' }); }
  _M = {};
  if (!body.action && (body.event || body.data)) return mjson(mrun(function () { return webhookBroadcast_(body, e); }));
  return mjson(mhandle(body));
}

function mjson(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function mrun(fn) {
  try { return { ok: true, data: fn() }; }
  catch (err) { if (err instanceof MErr) return { ok: false, error: err.message, code: err.code }; return { ok: false, error: 'Kesalahan master: ' + (err && err.message || err), code: 500 }; }
}

function mhandle(body) {
  return mrun(function () {
    var d = body.data || {};
    if (body.action === 'internal') return minternal_(body);
    switch (body.action) {
      case 'public.shards': return publicShards_();
      case 'master.locate': {
        var email = String(d.email || '').trim().toLowerCase();
        var r = mfind('Directory', msha(email));
        if (!r) mfail('Email belum terdaftar. Silakan daftar dulu.', 404);
        var s = mfind('Shards', r.shard);
        if (!s || !mbool(s.active)) mfail('Server kota ' + r.shard + ' sedang tidak aktif', 503);
        return { shard: s.code, apiUrl: s.apiUrl, city: s.city };
      }
      case 'master.login': return masterLogin_(d);
    }
    var who = masterAuth_(body.token);
    var lock = LockService.getScriptLock();
    lock.waitLock(25000);
    try {
      switch (body.action) {
        case 'master.shardsAll': return mall('Shards').map(clean_);
        case 'master.saveShard': return saveShard_(who, d);
        case 'master.ping': return eachShard_('ping', {});
        case 'master.national': return national_(d);
        case 'master.dinas': return dinas_(d);
        case 'master.broadcastSetting': return broadcast_(who, 'setting', 'saveSetting', { key: d.key, value: d.value });
        case 'master.broadcastContent': {
          var row = d.row || {};
          if (!row.id) row.id = 'GLB-' + muid('').slice(0, 12);
          return broadcast_(who, 'content', 'saveContent', { table: d.table, row: row });
        }
        case 'master.deleteContent': return broadcast_(who, 'delete', 'deleteContent', { table: d.table, id: d.id });
        case 'master.broadcasts': return mall('Broadcasts').reverse().slice(0, 50).map(clean_);
        case 'master.snapshots': return mall('Snapshots').reverse().slice(0, 60).map(function (s) { var o = clean_(s); try { o.data = JSON.parse(s.data); } catch (e) { } return o; });
      }
    } finally { lock.releaseLock(); }
    mfail('Aksi tidak dikenal: ' + body.action, 404);
  });
}

function clean_(r) { var o = {}; for (var k in r) if (k !== '__row') o[k] = r[k]; return o; }

function publicShards_() {
  return mall('Shards', function (s) { return mbool(s.active); }).map(function (s) { return { code: s.code, city: s.city, apiUrl: s.apiUrl }; });
}

/* ------------------------- Panggilan bertanda tangan ------------------------- */
function minternal_(body) {
  if (Math.abs(Date.now() - Number(body.ts)) > 5 * 60000) mfail('Permintaan kedaluwarsa', 401);
  if (mhmac('int|' + body.op + '|' + body.ts + '|' + body.payload) !== body.sig) mfail('Tanda tangan tidak valid', 401);
  var p = JSON.parse(body.payload), d = p.data || {};
  if (body.op === 'shards') return mall('Shards').map(function (s) { return { code: s.code, apiUrl: s.apiUrl, active: s.active }; });
  if (body.op === 'registerUser') {
    var email = String(d.email || '').trim().toLowerCase();
    if (!email) mfail('Email kosong');
    var lock = LockService.getScriptLock(); lock.waitLock(25000);
    try {
      var h = msha(email);
      var ex = mfind('Directory', h);
      if (ex) mfail('Email sudah terdaftar di kota ' + ex.shard);
      if (!mfind('Shards', d.shard)) mfail('Kota ' + d.shard + ' belum didaftarkan di master');
      minsert('Directory', { emailHash: h, shard: d.shard });
      return true;
    } finally { lock.releaseLock(); }
  }
  mfail('Operasi tidak dikenal', 404);
}

function callShardM_(code, op, data) {
  var s = mfind('Shards', code);
  if (!s) mfail('Kota tidak dikenal: ' + code);
  var ts = Date.now();
  var payload = JSON.stringify({ data: data || {}, actor: null });
  var body = { action: 'internal', op: op, payload: payload, from: 'MASTER', ts: ts, sig: mhmac('int|' + op + '|' + ts + '|' + payload) };
  var res = UrlFetchApp.fetch(s.apiUrl, { method: 'post', contentType: 'text/plain', payload: JSON.stringify(body), muteHttpExceptions: true, followRedirects: true });
  var out = JSON.parse(res.getContentText());
  if (!out.ok) mfail(code + ': ' + out.error, 502);
  return out.data;
}

/** Jalankan operasi di semua kota aktif; satu kota gagal tidak menggagalkan yang lain. */
function eachShard_(op, data) {
  return mall('Shards', function (s) { return mbool(s.active); }).map(function (s) {
    var t0 = Date.now();
    try { return { code: s.code, city: s.city, ok: true, ms: Date.now() - t0, data: callShardM_(s.code, op, data) }; }
    catch (e) { return { code: s.code, city: s.city, ok: false, error: e.message }; }
  }).map(function (r) { if (r.ok) r.ms = r.ms; return r; });
}

/* ------------------------------ Admin master ------------------------------ */
function masterLogin_(d) {
  var email = String(d.email || '').toLowerCase();
  if (email !== mprop('MASTER_ADMIN_EMAIL').toLowerCase() || msha(mprop('SHARED_SECRET') + '|' + d.password) !== mprop('MASTER_ADMIN_HASH')) mfail('Email atau password salah', 401);
  var payload = { u: 'MASTER-ADMIN', h: 'MASTER', r: 'superadmin', n: 'Admin Pusat', e: email, x: Date.now() + 7 * 864e5 };
  var b = Utilities.base64EncodeWebSafe(JSON.stringify(payload)).replace(/=+$/, '');
  return { token: b + '.' + mhmac('tok|' + b), user: { id: payload.u, name: payload.n, email: email, role: 'superadmin' } };
}

function masterAuth_(token) {
  var parts = String(token || '').split('.');
  if (parts.length !== 2 || mhmac('tok|' + parts[0]) !== parts[1]) mfail('Sesi berakhir, silakan masuk lagi', 401);
  var s = parts[0]; var p = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(s + '==='.slice((s.length + 3) % 4))).getDataAsString());
  if (p.r !== 'superadmin' || p.x < Date.now()) mfail('Sesi berakhir, silakan masuk lagi', 401);
  return p.e;
}

function saveShard_(who, d) {
  var code = String(d.code || '').toUpperCase();
  if (!/^[A-Z]{3}$/.test(code)) mfail('Kode kota harus 3 huruf, mis. DPS');
  if (!/^https:\/\/script\.google\.com\//.test(d.apiUrl) && !/^http:\/\/(localhost|shard)/.test(d.apiUrl)) mfail('URL harus URL Web App Apps Script');
  var row = { city: String(d.city || ''), apiUrl: d.apiUrl, active: d.active === undefined ? true : mbool(d.active), account: String(d.account || ''), notes: String(d.notes || '') };
  minsert('AuditLog', { who: who, action: 'saveShard', detail: code + ' ' + d.apiUrl });
  CacheService.getScriptCache().remove('shardmap');
  if (mfind('Shards', code)) return clean_(mupdate('Shards', code, row));
  row.code = code;
  return clean_(minsert('Shards', row));
}

function national_(d) {
  var res = eachShard_('adminDashboard', { days: Number(d.days || 30) });
  var keys = ['gmvTotal', 'gmvRange', 'takeCommission', 'takeBookingFees', 'takeMembership', 'transactions', 'owners', 'guestOwners', 'partnersVerified', 'partnersPending', 'pets', 'activePets', 'openDisputes', 'payoutRequests'];
  var total = {}; keys.forEach(function (k) { total[k] = 0; });
  var byType = {}, daily = {};
  res.forEach(function (r) {
    if (!r.ok) return;
    keys.forEach(function (k) { total[k] += Number(r.data[k] || 0); });
    Object.keys(r.data.byType || {}).forEach(function (k) { byType[k] = (byType[k] || 0) + r.data.byType[k]; });
    Object.keys(r.data.daily || {}).forEach(function (k) { daily[k] = (daily[k] || 0) + r.data.daily[k]; });
  });
  total.byType = byType; total.daily = daily;
  return { total: total, shards: res, days: Number(d.days || 30) };
}

function dinas_(d) {
  var res = eachShard_('dinasReport', { from: d.from, to: d.to });
  var rows = [], vax = {};
  res.forEach(function (r) {
    if (!r.ok) return;
    r.data.rows.forEach(function (x) { x.shard = r.code; rows.push(x); });
    Object.keys(r.data.rabiesVaccinations || {}).forEach(function (k) { vax[k] = (vax[k] || 0) + r.data.rabiesVaccinations[k]; });
  });
  rows.sort(function (a, b) { return b.cases - a.cases; });
  var csv = 'kode_kota,kota,spesies,kode_diagnosis,jumlah_kasus\n' + rows.map(function (x) { return [x.shard, x.city, x.species, x.code, x.cases].join(','); }).join('\n');
  return { rows: rows, rabiesVaccinations: vax, csv: csv, shards: res.map(function (r) { return { code: r.code, ok: r.ok, error: r.error }; }) };
}

function broadcast_(who, kind, op, payload) {
  var res = eachShard_(op, payload);
  minsert('Broadcasts', { kind: kind, payload: payload, results: res.map(function (r) { return { code: r.code, ok: r.ok, error: r.error }; }) });
  minsert('AuditLog', { who: who, action: 'broadcast_' + kind, detail: JSON.stringify(payload).slice(0, 400) });
  return res.map(function (r) { return { code: r.code, city: r.city, ok: r.ok, error: r.error }; });
}

/** Mayar hanya mengirim ke satu URL webhook: master meneruskan ke semua kota; kota pemilik tagihan yang memprosesnya. */
function webhookBroadcast_(body, e) {
  var t = mprop('WEBHOOK_TOKEN');
  if (t && (!e || !e.parameter || e.parameter.token !== t)) return { ignored: 'token tidak cocok' };
  var res = eachShard_('webhook', { body: body });
  var matched = res.filter(function (r) { return r.ok && r.data && r.data.matched; });
  minsert('AuditLog', { who: 'mayar', action: 'webhook', detail: (body.event || '') + ' → ' + (matched.map(function (m) { return m.code + ':' + m.data.status; }).join(',') || 'tidak cocok') });
  return { forwarded: res.length, matched: matched.map(function (m) { return { shard: m.code, status: m.data.status }; }) };
}

/** Trigger harian: simpan ringkasan nasional untuk grafik tren. */
function dailySnapshot() {
  _M = {};
  var n = national_({ days: 1 });
  minsert('Snapshots', { date: Utilities.formatDate(new Date(), 'Asia/Makassar', 'yyyy-MM-dd') + '-' + muid('').slice(0, 4), shard: 'ALL', data: n.total });
}

/* ------------------------------ Setup ------------------------------ */
function setupMaster() {
  var props = PropertiesService.getScriptProperties();
  var ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.create('PawCare MASTER');
  props.setProperty('SPREADSHEET_ID', ss.getId());
  _M = { ss: ss };
  Object.keys(M_SCHEMA).forEach(function (n) {
    var sh = ss.getSheetByName(n) || ss.insertSheet(n);
    if (sh.getLastRow() === 0) sh.appendRow(M_SCHEMA[n]);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, sh.getMaxRows(), M_SCHEMA[n].length).setNumberFormat('@');
  });
  if (!props.getProperty('SHARED_SECRET')) props.setProperty('SHARED_SECRET', muid('k') + muid('') + muid(''));
  if (!props.getProperty('WEBHOOK_TOKEN')) props.setProperty('WEBHOOK_TOKEN', muid('wh') + muid(''));
  var pass = props.getProperty('MASTER_ADMIN_PASSWORD');
  if (pass) { props.setProperty('MASTER_ADMIN_HASH', msha(props.getProperty('SHARED_SECRET') + '|' + pass)); props.deleteProperty('MASTER_ADMIN_PASSWORD'); }
  if (!props.getProperty('MASTER_ADMIN_HASH')) throw new Error('Isi MASTER_ADMIN_EMAIL dan MASTER_ADMIN_PASSWORD di Script Properties, lalu jalankan lagi.');
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'dailySnapshot') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('dailySnapshot').timeBased().everyDays(1).atHour(23).create();
  Logger.log('SHARED_SECRET (salin ke Script Properties SEMUA kota): ' + props.getProperty('SHARED_SECRET'));
  Logger.log('Webhook Mayar: <URL_MASTER>?token=' + props.getProperty('WEBHOOK_TOKEN'));
  return ss.getUrl();
}
