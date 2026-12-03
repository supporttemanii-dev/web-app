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
