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
