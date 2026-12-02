/** Mitra (dokter, klinik, groomer, hotel, toko, lab), layanan, jadwal & kuota, ulasan. */

function partnerCard_(p) {
  return pick(p, ['id', 'type', 'name', 'city', 'address', 'photo', 'rating', 'ratingCount', 'online', 'chatPrice', 'specialties', 'species', 'open24h', 'homeVisit', 'bio', 'lat', 'lng', 'verified']);
}

function partners_search(ctx, d) {
  var q = str(d.q).toLowerCase();
  var city = str(d.city).toLowerCase();
  var categoryPartners = null;
  if (d.category) {
    categoryPartners = {};
    dbAll('Services', function (s) { return s.category === d.category && bool(s.active); }).forEach(function (s) { categoryPartners[s.partnerId] = true; });
  }
  var rows = dbAll('Partners', function (p) {
    if (!bool(p.verified)) return false;
    if (d.type && p.type !== d.type) return false;
    if (categoryPartners && !categoryPartners[p.id]) return false;
    if (city && String(p.city).toLowerCase().indexOf(city) < 0) return false;
    if (d.open24h && !bool(p.open24h)) return false;
    if (d.homeVisit && !bool(p.homeVisit)) return false;
    if (d.species && (p.species || []).indexOf(d.species) < 0) return false;
    if (q) {
      var hay = [p.name, p.city, p.address, p.bio, (p.specialties || []).join(' ')].join(' ').toLowerCase();
      if (hay.indexOf(q) < 0) return false;
    }
    return true;
  });
  if (d.lat && d.lng) {
    rows.forEach(function (p) { p.distanceKm = p.lat ? Math.round(distKm_(num(d.lat), num(d.lng), num(p.lat), num(p.lng)) * 10) / 10 : null; });
    rows.sort(function (a, b) { return (a.distanceKm === null ? 9999 : a.distanceKm) - (b.distanceKm === null ? 9999 : b.distanceKm); });
  } else {
    rows.sort(function (a, b) { return num(b.rating) * Math.log(1 + num(b.ratingCount)) - num(a.rating) * Math.log(1 + num(a.ratingCount)); });
  }
  return paginate(rows.map(function (p) { var c = partnerCard_(p); c.distanceKm = p.distanceKm; return c; }), d);
}

function distKm_(lat1, lon1, lat2, lon2) {
  var R = 6371, dLat = (lat2 - lat1) * Math.PI / 180, dLon = (lon2 - lon1) * Math.PI / 180;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function partners_get(ctx, d) {
  var p = dbGet('Partners', d.id, 'Mitra');
  if (!bool(p.verified) && !(ctx.user && (ctx.user.role === 'admin' || ctx.user.id === p.userId))) fail('Mitra belum terverifikasi', 404);
  return {
    partner: partnerCard_(p),
    services: dbAll('Services', function (s) { return s.partnerId === p.id && bool(s.active); }),
    reviews: newest(dbAll('Reviews', function (r) { return r.partnerId === p.id && !bool(r.hidden); })).slice(0, 20).map(function (r) {
      r.userName = String((dbFind('Users', r.userId) || {}).name || 'Pengguna').split(' ')[0];
      return r;
    }),
    products: p.type === 'shop' || p.type === 'clinic' ? dbAll('Products', function (x) { return x.partnerId === p.id && bool(x.active) && bool(x.listed); }).slice(0, 30) : [],
    events: dbAll('Events', function (e) { return e.partnerId === p.id && bool(e.active) && e.date >= todayStr(); })
  };
}

function partners_me(ctx) {
  var p = myPartner_(ctx);
  return { partner: p, services: services_mine(ctx), user: publicUser_(ctx.user) };
}

function partners_update(ctx, d) {
  var p = myPartner_(ctx);
  var fields = ['name', 'city', 'address', 'lat', 'lng', 'phone', 'bio', 'licenseNo', 'licenseFileId', 'specialties', 'species', 'open24h', 'homeVisit', 'chatPrice', 'bankName', 'bankAccount', 'bankHolder', 'photo'];
  var patch = pick(d, fields);
  ['name', 'city', 'address', 'phone', 'bio', 'licenseNo', 'bankName', 'bankAccount', 'bankHolder'].forEach(function (k) { if (patch[k] !== undefined) patch[k] = str(patch[k], 500); });
  if (typeof patch.specialties === 'string') patch.specialties = patch.specialties.split(',').map(function (s) { return s.trim(); }).filter(String);
  if (typeof patch.species === 'string') patch.species = patch.species.split(',').map(function (s) { return s.trim().toLowerCase(); }).filter(String);
  if (patch.chatPrice !== undefined) patch.chatPrice = Math.max(0, num(patch.chatPrice));
  // Mengubah nomor izin membuat status verifikasi diperiksa ulang
  if (patch.licenseNo !== undefined && patch.licenseNo !== p.licenseNo && bool(p.verified)) {
    patch.verified = false;
    notifyAdmins_('Mitra mengubah nomor izin', p.name, '#/admin/partners');
  }
  return dbUpdate('Partners', p.id, patch);
}

function partners_setOnline(ctx, d) {
  var p = myPartner_(ctx);
  if (!bool(p.verified)) fail('Akun belum diverifikasi admin');
  return dbUpdate('Partners', p.id, { online: bool(d.online) });
}

var SERVICE_CATEGORIES = ['clinic', 'homevisit', 'vaccine', 'grooming', 'hotel', 'sitter', 'lab'];

function services_mine(ctx) {
  var p = myPartner_(ctx);
  return dbWhere('Services', { partnerId: p.id });
}

function services_save(ctx, d) {
  req(d, ['name', 'category', 'price']);
  if (SERVICE_CATEGORIES.indexOf(d.category) < 0) fail('Kategori layanan tidak valid');
  var p = myPartner_(ctx);
  var row = {
    category: d.category, name: str(d.name, 100), description: str(d.description, 500),
    price: Math.max(0, num(d.price)), durationMin: num(d.durationMin, 30), sizePricing: d.sizePricing || null,
    active: d.active === undefined ? true : bool(d.active)
  };
  if (d.id) {
    var s = dbGet('Services', d.id);
    if (s.partnerId !== p.id) fail('Bukan layananmu', 403);
    return dbUpdate('Services', s.id, row);
  }
  row.partnerId = p.id;
  return dbInsert('Services', row);
}

function services_delete(ctx, d) {
  var p = myPartner_(ctx);
  var s = dbGet('Services', d.id);
  if (s.partnerId !== p.id) fail('Bukan layananmu', 403);
  return dbUpdate('Services', s.id, { active: false });
}

/** Jadwal tersedia untuk 1 mitra (opsional per layanan), mulai hari ini. */
function schedules_list(ctx, d) {
  req(d, ['partnerId']);
  var from = str(d.from) || todayStr();
  var to = addDays(from, num(d.days, 14));
  return dbAll('Schedules', function (s) {
    return s.partnerId === d.partnerId && (!d.serviceId || !s.serviceId || s.serviceId === d.serviceId) && s.date >= from && s.date <= to;
  }).sort(function (a, b) { return (a.date + a.start).localeCompare(b.date + b.start); }).map(function (s) {
    s.remaining = num(s.quota) - num(s.booked);
    s.past = s.date === todayStr() && String(s.end) < Utilities.formatDate(new Date(), tz_(), 'HH:mm');
    return s;
  });
}

function schedules_save(ctx, d) {
  req(d, ['date', 'start', 'end', 'quota']);
  var p = myPartner_(ctx);
  var row = { serviceId: str(d.serviceId), date: str(d.date), start: str(d.start), end: str(d.end), quota: Math.max(1, num(d.quota)), location: str(d.location, 100) || p.name };
  if (d.id) {
    var s = dbGet('Schedules', d.id);
    if (s.partnerId !== p.id) fail('Bukan jadwalmu', 403);
    if (row.quota < num(s.booked)) fail('Kuota tidak boleh lebih kecil dari jumlah yang sudah booking');
    return dbUpdate('Schedules', s.id, row);
  }
  row.partnerId = p.id; row.booked = 0;
  return dbInsert('Schedules', row);
}

/** Buat jadwal berulang: weekdays [1..7] (1=Senin), untuk N hari ke depan. */
function schedules_generate(ctx, d) {
  req(d, ['weekdays', 'start', 'end', 'quota']);
  var p = myPartner_(ctx);
  var days = Math.min(num(d.days, 14), 60);
  var created = 0;
  var existing = {};
  dbWhere('Schedules', { partnerId: p.id }).forEach(function (s) { existing[s.date + s.start + s.serviceId] = 1; });
  for (var i = 0; i < days; i++) {
    var date = addDays(todayStr(), i);
    var wd = new Date(date + 'T00:00:00').getDay() || 7;
    if (d.weekdays.indexOf(wd) < 0) continue;
    if (existing[date + d.start + str(d.serviceId)]) continue;
    dbInsert('Schedules', { partnerId: p.id, serviceId: str(d.serviceId), date: date, start: d.start, end: d.end, quota: num(d.quota), booked: 0, location: str(d.location) || p.name });
    created++;
  }
  return { created: created };
}

function schedules_delete(ctx, d) {
  var p = myPartner_(ctx);
  var s = dbGet('Schedules', d.id);
  if (s.partnerId !== p.id) fail('Bukan jadwalmu', 403);
  if (num(s.booked) > 0) fail('Jadwal sudah ada yang booking, tidak bisa dihapus');
  return dbDelete('Schedules', s.id);
}

function reviews_create(ctx, d) {
  req(d, ['refType', 'refId', 'rating']);
  var table = { booking: 'Bookings', consult: 'Consultations', order: 'Orders' }[d.refType];
  if (!table) fail('Jenis ulasan tidak valid');
  var ref = dbGet(table, d.refId);
  if (ref.ownerId !== ctx.user.id) fail('Tidak punya akses', 403);
  var doneStatus = { Bookings: 'done', Consultations: 'done', Orders: 'delivered' }[table];
  if (ref.status !== doneStatus) fail('Ulasan bisa diberikan setelah layanan selesai');
  if (dbFirst('Reviews', { refType: d.refType, refId: d.refId })) fail('Sudah memberi ulasan');
  var rating = Math.min(5, Math.max(1, Math.round(num(d.rating))));
  var r = dbInsert('Reviews', { userId: ctx.user.id, partnerId: ref.partnerId, refType: d.refType, refId: d.refId, rating: rating, comment: str(d.comment, 500), hidden: false });
  var p = dbFind('Partners', ref.partnerId);
  var count = num(p.ratingCount) + 1;
  dbUpdate('Partners', p.id, { rating: Math.round(((num(p.rating) * num(p.ratingCount)) + rating) / count * 10) / 10, ratingCount: count });
  return r;
}

function reviews_list(ctx, d) {
  return paginate(newest(dbAll('Reviews', function (r) { return r.partnerId === d.partnerId && !bool(r.hidden); })), d);
}
