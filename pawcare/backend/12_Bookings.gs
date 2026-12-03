/** Booking layanan: klinik, home visit, vaksin, grooming, pet hotel, sitter. Pola 3 langkah: tanggal → sesi → hewan. */

function sizeOf_(pet) {
  var w = num(pet.weightKg);
  return w <= 0 ? 'M' : w < 5 ? 'S' : w < 15 ? 'M' : 'L';
}

function servicePrice_(service, pet) {
  var sp = service.sizePricing;
  if (sp && typeof sp === 'object') {
    var s = sizeOf_(pet);
    if (sp[s] !== undefined && sp[s] !== '') return num(sp[s]);
  }
  return num(service.price);
}

function commissionRate_(partner, category) {
  if (partner.commissionRate !== '' && partner.commissionRate !== null && partner.commissionRate !== undefined) return num(partner.commissionRate);
  return num(setting(CATEGORY_COMMISSION[category] || 'commission_clinic'));
}

/** Diskon member + voucher + poin. Mengembalikan {discount, pointsUsed, voucher}. */
function applyDiscounts_(user, base, category, d) {
  var discount = 0, voucher = null, pointsUsed = 0;
  // poin & membership tersimpan di kota asal pengguna
  var info = isRemoteUser_(user.id) ? callShard(shardOf(user.id), 'userInfo', { userId: user.id }) : user;
  if (info.membershipUntil && info.membershipUntil >= todayStr()) {
    var plan = dbAll('MembershipPlans', function (p) { return bool(p.active); })[0];
    if (plan) {
      var pct = category === 'consult_chat' ? num(plan.chatDiscountPct) : num(plan.serviceDiscountPct);
      discount += Math.round(base * pct / 100);
    }
  }
  if (d.voucherCode) {
    voucher = voucherValidate_(d.voucherCode, base, category);
    discount += voucher.amount;
  }
  discount = Math.min(discount, base);
  if (bool(d.usePoints)) {
    pointsUsed = Math.min(num(info.points), base - discount);
    discount += pointsUsed;
  }
  return { discount: discount, voucher: voucher, pointsUsed: pointsUsed };
}

function bookings_create(ctx, d) {
  req(d, ['partnerId', 'serviceId', 'scheduleId', 'petId']);
  if (!bool(d.consent)) fail('Setujui pembagian rekam medis ke mitra untuk melanjutkan');
  var partner = dbGet('Partners', d.partnerId, 'Mitra');
  if (!bool(partner.verified)) fail('Mitra belum aktif');
  var service = dbGet('Services', d.serviceId, 'Layanan');
  if (service.partnerId !== partner.id || !bool(service.active)) fail('Layanan tidak tersedia');
  var sched = dbGet('Schedules', d.scheduleId, 'Jadwal');
  if (sched.partnerId !== partner.id) fail('Jadwal tidak valid');
  if (sched.serviceId && sched.serviceId !== service.id) fail('Jadwal bukan untuk layanan ini');
  if (sched.date < todayStr()) fail('Jadwal sudah lewat');
  if (num(sched.booked) >= num(sched.quota)) fail('Kuota sesi ini sudah penuh. Pilih sesi lain.');
  var pet = ensurePet_(ctx, d.petId);
  if (pet.ownerId !== ctx.user.id) fail('Bukan hewan milikmu', 403);
  if (service.category === 'homevisit' && !str(d.address)) fail('Alamat kunjungan wajib diisi');

  var price = servicePrice_(service, pet);
  var fee = num(setting('booking_fee'));
  var disc = applyDiscounts_(ctx.user, price, service.category, d);
  var amount = Math.max(0, price - disc.discount) + fee;
  var commission = Math.round(price * commissionRate_(partner, service.category));

  dbUpdate('Schedules', sched.id, { booked: num(sched.booked) + 1 });
  var b = dbInsert('Bookings', {
    code: shortCode(6), ownerId: ctx.user.id, petId: pet.id, partnerId: partner.id, serviceId: service.id, scheduleId: sched.id,
    category: service.category, date: sched.date, start: sched.start, address: str(d.address, 300), notes: str(d.notes, 500),
    status: 'pending_payment', amount: amount, discount: disc.discount, commission: commission, payMethod: 'app', walkIn: false, consent: true
  });
  consumeDiscounts_(ctx.user, disc);
  var pay = payments_create_(ctx.user, 'booking', b.id, amount, service.name + ' — ' + partner.name + ' (' + sched.date + ' ' + sched.start + ')');
  return { booking: dbFind('Bookings', b.id), payment: pay };
}

function consumeDiscounts_(user, disc) {
  if (disc.pointsUsed) {
    if (isRemoteUser_(user.id)) queueShard(shardOf(user.id), 'adjustPoints', { userId: user.id, delta: -disc.pointsUsed });
    else { var fresh = dbFind('Users', user.id); dbUpdate('Users', user.id, { points: num(fresh.points) - disc.pointsUsed }); }
  }
  if (disc.voucher) dbUpdate('Vouchers', disc.voucher.id, { used: num(disc.voucher.used) + 1 });
}

/** Dipanggil saat pembayaran booking lunas. */
function bookings_onPaid_(b) {
  dbUpdate('Bookings', b.id, { status: 'paid' });
  var partner = dbFind('Partners', b.partnerId);
  var pet = dbFind('Pets', b.petId) || {};
  var gross = b.amount - num(setting('booking_fee'));
  ledgerHold_(partner.id, 'booking', b.id, gross + num(b.discount), b.commission);
  grantAccess_(pet, partner, 30, 'booking');
  notify(partner.userId, 'transaction', 'Booking baru: ' + pet.name, b.date + ' ' + b.start + ' · kode ' + b.code, '#/p/bookings');
  notify(b.ownerId, 'transaction', 'Booking dikonfirmasi', partner.name + ', ' + b.date + ' ' + b.start + '. Tunjukkan kode ' + b.code + ' saat datang.', '#/activity/booking/' + b.id);
}

function bookingView_(b) {
  var s = dbFind('Services', b.serviceId) || {};
  var p = dbFind('Partners', b.partnerId) || {};
  var pet = dbFind('Pets', b.petId) || {};
  var o = dbFind('Users', b.ownerId) || {};
  b.serviceName = s.name; b.partnerName = p.name; b.partnerAddress = p.address; b.partnerPhone = p.phone;
  b.petName = pet.name; b.petSpecies = pet.species; b.petShareCode = pet.shareCode; b.ownerName = o.name; b.ownerPhone = o.phone;
  b.reviewed = !!dbFirst('Reviews', { refType: 'booking', refId: b.id });
  return b;
}

function bookings_mine(ctx, d) {
  var rows = newest(dbAll('Bookings', function (b) { return b.ownerId === ctx.user.id && (!d.category || b.category === d.category); }));
  return rows.map(bookingView_);
}

function bookingChecked_(ctx, id) {
  var b = dbGet('Bookings', id, 'Booking');
  if (ctx.user.role === 'admin' || b.ownerId === ctx.user.id) return b;
  if (ctx.user.role === 'partner' && myPartner_(ctx).id === b.partnerId) return b;
  fail('Tidak punya akses', 403);
}

function bookings_get(ctx, d) {
  var b = bookingChecked_(ctx, d.id);
  var v = bookingView_(b);
  var pay = b.paymentId ? dbFind('Payments', b.paymentId) : null;
  v.payment = pay ? pick(pay, ['id', 'status', 'link', 'amount']) : null;
  return v;
}

function bookings_cancel(ctx, d) {
  var b = bookingChecked_(ctx, d.id);
  if (['done', 'cancelled', 'refunded', 'refund_requested'].indexOf(b.status) >= 0) fail('Booking tidak bisa dibatalkan');
  var byPartner = ctx.user.role === 'partner';
  var sched = dbFind('Schedules', b.scheduleId);
  if (sched) dbUpdate('Schedules', sched.id, { booked: Math.max(0, num(sched.booked) - 1) });
  if (b.status === 'pending_payment') {
    var pay = dbFind('Payments', b.paymentId);
    if (pay && pay.status === 'pending') dbUpdate('Payments', pay.id, { status: 'cancelled' });
    return dbUpdate('Bookings', b.id, { status: 'cancelled' });
  }
  // sudah dibayar → ajukan refund (diproses admin di dashboard Mayar)
  var hoursLeft = (new Date(b.date + 'T' + (b.start || '00:00') + ':00').getTime() - Date.now()) / 36e5;
  if (!byPartner && hoursLeft < 24 && ctx.user.role !== 'admin') fail('Pembatalan oleh pemilik maksimal 24 jam sebelum jadwal. Hubungi CS untuk kendala lain.');
  dbUpdate('Bookings', b.id, { status: 'refund_requested' });
  ledgerCancel_('booking', b.id);
  dbInsert('Disputes', { userId: ctx.user.id, refType: 'booking', refId: b.id, reason: (byPartner ? 'Dibatalkan mitra: ' : 'Dibatalkan pemilik: ') + str(d.reason, 300), status: 'open' });
  notifyAdmins_('Permintaan refund booking', b.code + ' ' + rupiah(b.amount), '#/admin/disputes');
  notify(byPartner ? b.ownerId : dbFind('Partners', b.partnerId).userId, 'transaction', 'Booking dibatalkan', 'Kode ' + b.code + '. Refund diproses admin.', '#/activity');
  return dbFind('Bookings', b.id);
}

function bookings_partnerList(ctx, d) {
  var p = myPartner_(ctx);
  var rows = dbAll('Bookings', function (b) {
    if (b.partnerId !== p.id) return false;
    if (d.date && b.date !== d.date) return false;
    if (d.status && b.status !== d.status) return false;
    return b.status !== 'pending_payment';
  });
  rows.sort(function (a, b) { return (a.date + a.start).localeCompare(b.date + b.start); });
  if (d.upcoming) rows = rows.filter(function (b) { return b.date >= todayStr(); });
  return rows.map(bookingView_);
}

function bookings_checkIn(ctx, d) {
  var p = myPartner_(ctx);
  var b = d.code ? dbFirst('Bookings', { code: str(d.code).toUpperCase(), partnerId: p.id }) : dbFind('Bookings', d.id);
  if (!b || b.partnerId !== p.id) fail('Booking tidak ditemukan', 404);
  if (b.status !== 'paid') fail('Status booking: ' + b.status);
  return bookingView_(dbUpdate('Bookings', b.id, { status: 'checked_in' }));
}

/** Selesaikan layanan. Opsional menulis catatan SOAP sekaligus. */
function bookings_complete(ctx, d) {
  var p = myPartner_(ctx);
  var b = dbGet('Bookings', d.id, 'Booking');
  if (b.partnerId !== p.id) fail('Tidak punya akses', 403);
  if (['paid', 'checked_in'].indexOf(b.status) < 0) fail('Status booking: ' + b.status);
  dbUpdate('Bookings', b.id, { status: 'done', partnerNotes: str(d.partnerNotes, 1000), beforePhoto: str(d.beforePhoto), afterPhoto: str(d.afterPhoto) });
  var pet = dbFind('Pets', b.petId);
  if (d.record && isMedic_(p)) {
    var rec = d.record; rec.petId = b.petId; rec.type = rec.type || 'visit'; rec.refType = 'booking'; rec.refId = b.id;
    records_save(ctx, rec);
  } else if (['grooming', 'hotel', 'sitter'].indexOf(b.category) >= 0) {
    insertRecord_({
      petId: b.petId, partnerId: p.id, partnerName: p.name, authorUserId: ctx.user.id, visitDate: b.date, type: b.category,
      subjective: '', objective: str(d.partnerNotes, 1000), assessment: str(d.finding, 300), plan: '', refType: 'booking', refId: b.id, locked: true
    }, p.name);
    if (str(d.finding)) {
      notify(b.ownerId, 'reminder', 'Temuan saat ' + b.category + ': ' + pet.name, str(d.finding, 200) + '. Konsultasikan ke dokter hewan — ada diskon chat untukmu.', '#/consult/new?pet=' + pet.id);
    }
    if (b.category === 'grooming') addReminder_(pet, 'grooming', 'Grooming berikutnya — ' + pet.name, addDays(todayStr(), 42));
  }
  if (b.category === 'vaccine' && d.vaccine) {
    var v = d.vaccine; v.petId = b.petId; v.date = v.date || todayStr();
    vaccines_save(ctx, v);
  }
  if (!bool(b.walkIn)) {
    ledgerRelease_('booking', b.id);
    awardPoints_(b.ownerId, b.amount);
    notify(b.ownerId, 'transaction', 'Layanan selesai', 'Bagaimana pengalamanmu di ' + p.name + '? Beri ulasan.', '#/activity/booking/' + b.id);
  }
  return bookingView_(dbFind('Bookings', b.id));
}

/**
 * Pasien datang langsung (walk-in). Klinik mencatat di sistem tanpa komisi platform
 * (prinsip "bawa pasienmu"): pembayaran tunai/QRIS milik klinik, tetap masuk RME-H.
 */
function bookings_walkIn(ctx, d) {
  var p = myPartner_(ctx);
  if (!bool(p.verified)) fail('Akun belum diverifikasi');
  var pet;
  if (d.shareCode) d.shareCode = normalizePetNo_(d.shareCode).code || str(d.shareCode).toUpperCase();
  if (d.shareCode && !isLocalId(d.shareCode)) {
    var att = callShard(shardOf(d.shareCode), 'walkinAttach', { shareCode: d.shareCode, partner: { id: p.id, name: p.name } });
    pet = upsertShadowPet_(att.pet);
  } else if (d.shareCode) {
    pet = findPetByNo_(d.shareCode);
    if (!pet) fail('Nomor ID hewan tidak ditemukan');
  } else {
    req(d, ['ownerName', 'ownerPhone', 'petName', 'species']);
    var phone = str(d.ownerPhone, 20);
    var owner = dbFirst('Users', { phone: phone });
    if (!owner) {
      var salt = uid('s');
      owner = dbInsert('Users', {
        email: str(d.ownerEmail).toLowerCase() || ('walkin+' + phone + '@pawcare.local'), phone: phone, name: str(d.ownerName, 80), role: 'owner',
        passHash: hashSecret(uid('x'), salt), salt: salt, status: 'invited', referralCode: shortCode(7), points: 0, city: p.city, home: SHARD()
      });
      if (d.ownerEmail) registerInMaster_(str(d.ownerEmail).toLowerCase(), false);
    }
    var newPet = { ownerId: owner.id, name: str(d.petName, 60), species: str(d.species, 30), breed: str(d.breed, 60), sex: str(d.sex), weightKg: num(d.weightKg) || '', home: SHARD() };
    newPet.shareCode = newPetNo_(newPet, owner.city || p.city);
    pet = dbInsert('Pets', newPet);
    generateReminders_(pet);
  }
  var service = d.serviceId ? dbGet('Services', d.serviceId) : null;
  var b = dbInsert('Bookings', {
    code: shortCode(6), ownerId: pet.ownerId, petId: pet.id, partnerId: p.id, serviceId: service ? service.id : '', scheduleId: '',
    category: service ? service.category : 'clinic', date: todayStr(), start: Utilities.formatDate(new Date(), tz_(), 'HH:mm'),
    notes: str(d.notes, 500), status: 'checked_in', amount: num(d.amount) || (service ? num(service.price) : 0), discount: 0, commission: 0,
    payMethod: str(d.payMethod) || 'cash', walkIn: true, consent: true
  });
  if (isLocalId(pet.id)) grantAccessLocal_(pet, p, 0, 'walkin');
  return bookingView_(b);
}
