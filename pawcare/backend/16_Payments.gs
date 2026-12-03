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
