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
