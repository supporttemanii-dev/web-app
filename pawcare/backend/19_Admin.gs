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
