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
