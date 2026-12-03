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
