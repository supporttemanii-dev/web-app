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
  'public.partnerRequirements': { fn: public_partnerRequirements },
  'public.petCard': { fn: public_petCard },
  'public.reportFound': { fn: public_reportFound, w: 1 },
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
  'pets.byShareCode': { fn: pets_scan, a: 1, w: 1, r: ['partner'] },
  'pets.scan': { fn: pets_scan, a: 1, w: 1, r: ['partner'] },
  'pets.requestAccess': { fn: pets_requestAccess, a: 1, w: 1, r: ['partner'] },
  'pets.respondAccess': { fn: pets_respondAccess, a: 1, w: 1, r: ['owner'] },
  'pets.accessRequests': { fn: pets_accessRequests, a: 1, r: ['owner'] },
  'pets.idCard': { fn: pets_idCard, a: 1, w: 1, r: ['owner'] },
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
  'partners.onboarding': { fn: partners_onboarding, a: 1, r: ['partner'] },
  'partners.saveOnboarding': { fn: partners_saveOnboarding, a: 1, w: 1, r: ['partner'] },
  'partners.submitOnboarding': { fn: partners_submitOnboarding, a: 1, w: 1, r: ['partner'] },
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
  'consult.options': { fn: consult_options },
  'consult.queue': { fn: consult_queue, a: 1, r: ['partner'] },
  'consult.decline': { fn: consult_decline, a: 1, w: 1, r: ['partner'] },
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
  'admin.partnerDetail': { fn: admin_partnerDetail, a: 1, r: ['admin'] },
  'admin.reviewPartner': { fn: admin_reviewPartner, a: 1, w: 1, r: ['admin'] },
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
      _HAS_LOCK = true;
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
    _HAS_LOCK = false;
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
  var online = partners.filter(function (p) { return isMedic_(p) && num(p.chatPrice) > 0 && bool(p.online); }).slice(0, 10);
  // mitra di kota pengguna tampil lebih dulu, lalu wilayah lain
  var same = function (p) { return city && String(p.city).toLowerCase() === city.toLowerCase() ? 1 : 0; };
  var nearby = partners.filter(function (p) { return hasAnyType_(p, ['clinic', 'groomer', 'hotel', 'shop', 'pharmacy', 'lab']); });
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
    paymentMode: prop('MAYAR_MODE') || 'live', followupDays: num(setting('followup_days')),
    dispatchSeconds: num(setting('dispatch_seconds'), 30), consultAnyPrice: num(setting('consult_any_price')), idQrMinutes: num(setting('id_qr_minutes'), 10)
  };
}
