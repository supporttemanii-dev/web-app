/** Toko & apotek (marketplace), langganan pakan otomatis, laboratorium. */

var PRODUCT_CATEGORIES = ['food', 'treat', 'accessory', 'vitamin', 'grooming', 'medicine_otc', 'medicine_rx', 'other'];

function products_search(ctx, d) {
  var q = str(d.q).toLowerCase();
  var verified = {};
  dbAll('Partners', function (p) { return bool(p.verified); }).forEach(function (p) { verified[p.id] = p; });
  var rows = dbAll('Products', function (x) {
    if (!bool(x.active) || !bool(x.listed) || !verified[x.partnerId] || num(x.stock) <= 0) return false;
    if (d.partnerId && x.partnerId !== d.partnerId) return false;
    if (d.category && x.category !== d.category) return false;
    if (d.species && x.species && String(x.species).toLowerCase().indexOf(String(d.species).toLowerCase()) < 0) return false;
    if (q && (x.name + ' ' + x.description).toLowerCase().indexOf(q) < 0) return false;
    return true;
  }).map(function (x) { x.partnerName = verified[x.partnerId].name; x.partnerCity = verified[x.partnerId].city; return x; });
  return paginate(rows, d);
}

function products_mine(ctx) {
  return dbWhere('Products', { partnerId: myPartner_(ctx).id });
}

function products_save(ctx, d) {
  req(d, ['name', 'category', 'price']);
  var p = myPartner_(ctx);
  if (!hasAnyType_(p, ['shop', 'pharmacy', 'clinic', 'vet'])) fail('Jenis mitra ini tidak menjual produk', 403);
  if (PRODUCT_CATEGORIES.indexOf(d.category) < 0) fail('Kategori produk tidak valid');
  // Permentan 18/2009: peredaran obat hewan hanya oleh pemegang izin usaha obat hewan / sarana medik veteriner
  if (/^medicine_/.test(d.category) && !hasAnyType_(p, ['pharmacy', 'clinic', 'vet'])) fail('Menjual obat hewan memerlukan izin usaha obat hewan. Tambahkan jenis "Depo / toko obat hewan" di data mitra.', 403);
  var row = {
    name: str(d.name, 120), category: d.category, species: str(d.species, 60), price: Math.max(0, num(d.price)),
    stock: Math.max(0, Math.round(num(d.stock))), description: str(d.description, 1000), photo: str(d.photo),
    requiresRx: d.category === 'medicine_rx' || bool(d.requiresRx), listed: d.listed === undefined ? true : bool(d.listed),
    active: d.active === undefined ? true : bool(d.active)
  };
  if (d.id) {
    var x = dbGet('Products', d.id);
    if (x.partnerId !== p.id) fail('Bukan produkmu', 403);
    return dbUpdate('Products', x.id, row);
  }
  row.partnerId = p.id;
  return dbInsert('Products', row);
}

/** Checkout 1 toko per pesanan. items: [{productId, qty}] */
function orders_checkout(ctx, d) {
  req(d, ['items', 'address']);
  var items = [], partnerId = null, subtotal = 0, needRx = false;
  (d.items || []).forEach(function (it) {
    var x = dbGet('Products', it.productId, 'Produk');
    var qty = Math.max(1, Math.round(num(it.qty, 1)));
    if (!bool(x.active) || !bool(x.listed)) fail(x.name + ' tidak tersedia');
    if (num(x.stock) < qty) fail('Stok ' + x.name + ' tersisa ' + x.stock);
    if (partnerId && partnerId !== x.partnerId) fail('Satu pesanan hanya untuk satu toko. Checkout per toko.');
    partnerId = x.partnerId;
    if (bool(x.requiresRx)) needRx = true;
    items.push({ productId: x.id, name: x.name, price: num(x.price), qty: qty, requiresRx: bool(x.requiresRx) });
    subtotal += num(x.price) * qty;
  });
  if (!items.length) fail('Keranjang kosong');
  var rx = null;
  if (needRx) {
    if (!d.prescriptionId) fail('Produk obat keras memerlukan e-resep dokter hewan yang masih berlaku');
    if (isLocalId(d.prescriptionId)) {
      rx = dbGet('Prescriptions', d.prescriptionId, 'Resep');
      var pet = dbFind('Pets', rx.petId);
      if (!pet || pet.ownerId !== ctx.user.id) fail('Resep bukan milikmu', 403);
    } else {
      rx = callShard(shardOf(d.prescriptionId), 'rxGet', { id: d.prescriptionId, ownerId: ctx.user.id });
    }
    if (rx.status !== 'active' || rx.validUntil < todayStr()) fail('Resep sudah tidak berlaku');
  }
  var partner = dbGet('Partners', partnerId);
  var shipping = num(setting('shipping_flat'));
  var disc = applyDiscounts_(ctx.user, subtotal, 'shop', d);
  var total = Math.max(0, subtotal - disc.discount) + shipping;
  items.forEach(function (it) { var x = dbFind('Products', it.productId); dbUpdate('Products', x.id, { stock: num(x.stock) - it.qty }); });
  var repeat = Math.max(0, Math.round(num(d.repeatWeeks)));
  var o = dbInsert('Orders', {
    ownerId: ctx.user.id, partnerId: partnerId, items: items, subtotal: subtotal, shipping: shipping, discount: disc.discount, total: total,
    commission: Math.round(subtotal * commissionRate_(partner, 'shop')), address: str(d.address, 300), courier: str(d.courier) || 'reguler',
    status: 'pending_payment', prescriptionId: rx ? rx.id : '', repeatWeeks: needRx ? 0 : repeat, nextRepeat: repeat && !needRx ? addDays(todayStr(), repeat * 7) : ''
  });
  consumeDiscounts_(ctx.user, disc);
  var pay = payments_create_(ctx.user, 'order', o.id, total, 'Pesanan ' + partner.name + ' (' + items.length + ' item)');
  return { order: dbFind('Orders', o.id), payment: pay };
}

function orders_onPaid_(o) {
  dbUpdate('Orders', o.id, { status: 'paid' });
  if (o.prescriptionId) {
    if (isLocalId(o.prescriptionId)) dbUpdate('Prescriptions', o.prescriptionId, { status: 'redeemed' });
    else queueShard(shardOf(o.prescriptionId), 'rxRedeem', { id: o.prescriptionId });
  }
  var p = dbFind('Partners', o.partnerId);
  ledgerHold_(p.id, 'order', o.id, num(o.subtotal), o.commission);
  notify(p.userId, 'transaction', 'Pesanan baru', rupiah(o.total) + ' · ' + o.items.length + ' item', '#/p/orders');
  notify(o.ownerId, 'transaction', 'Pembayaran diterima', 'Pesanan diteruskan ke ' + p.name, '#/activity');
}

function orderRestock_(o) {
  (o.items || []).forEach(function (it) { var x = dbFind('Products', it.productId); if (x) dbUpdate('Products', x.id, { stock: num(x.stock) + it.qty }); });
}

function orderView_(o) {
  o.partnerName = (dbFind('Partners', o.partnerId) || {}).name;
  o.ownerName = (dbFind('Users', o.ownerId) || {}).name;
  o.reviewed = !!dbFirst('Reviews', { refType: 'order', refId: o.id });
  if (o.prescriptionId && isLocalId(o.prescriptionId)) o.prescription = dbFind('Prescriptions', o.prescriptionId);
  return o;
}

function orders_mine(ctx) {
  return newest(dbWhere('Orders', { ownerId: ctx.user.id })).map(orderView_);
}

function orders_partnerList(ctx, d) {
  var p = myPartner_(ctx);
  return newest(dbAll('Orders', function (o) { return o.partnerId === p.id && o.status !== 'pending_payment' && (!d.status || o.status === d.status); })).map(orderView_);
}

/** Mitra: paid→processing→shipped / cancelled. Pemilik: shipped→delivered (konfirmasi terima). */
function orders_updateStatus(ctx, d) {
  req(d, ['id', 'status']);
  var o = dbGet('Orders', d.id, 'Pesanan');
  var isOwner = o.ownerId === ctx.user.id;
  var isPartner = ctx.user.role === 'partner' && myPartner_(ctx).id === o.partnerId;
  if (!isOwner && !isPartner && ctx.user.role !== 'admin') fail('Tidak punya akses', 403);
  var allowed = {
    partner: { paid: ['processing', 'cancelled'], processing: ['shipped', 'cancelled'] },
    owner: { shipped: ['delivered'], pending_payment: ['cancelled'] }
  }[isPartner ? 'partner' : 'owner'];
  if (ctx.user.role !== 'admin' && (!allowed[o.status] || allowed[o.status].indexOf(d.status) < 0)) fail('Perubahan status tidak diizinkan: ' + o.status + ' → ' + d.status);
  var patch = { status: d.status };
  if (d.trackingNo) patch.trackingNo = str(d.trackingNo, 60);
  if (d.courier) patch.courier = str(d.courier, 60);
  if (d.status === 'cancelled') {
    orderRestock_(o);
    if (o.status !== 'pending_payment') {
      patch.status = 'refund_requested';
      ledgerCancel_('order', o.id);
      dbInsert('Disputes', { userId: ctx.user.id, refType: 'order', refId: o.id, reason: 'Pesanan dibatalkan ' + (isPartner ? 'toko' : 'admin') + ': ' + str(d.reason, 200), status: 'open' });
      notifyAdmins_('Refund pesanan', rupiah(o.total), '#/admin/disputes');
    }
  }
  if (d.status === 'shipped') notify(o.ownerId, 'transaction', 'Pesanan dikirim', (patch.courier || o.courier) + ' ' + (patch.trackingNo || ''), '#/activity');
  if (d.status === 'delivered') { ledgerRelease_('order', o.id); awardPoints_(o.ownerId, o.total); }
  return orderView_(dbUpdate('Orders', o.id, patch));
}

/** Dijalankan trigger harian: buat pesanan ulang untuk langganan pakan. */
function orders_runRepeats_() {
  var today = todayStr();
  dbAll('Orders', function (o) { return num(o.repeatWeeks) > 0 && o.nextRepeat && o.nextRepeat <= today && ['delivered', 'shipped', 'processing', 'paid'].indexOf(o.status) >= 0; })
    .forEach(function (o) {
      dbUpdate('Orders', o.id, { nextRepeat: '' }); // hanya pesanan terbaru yang meneruskan langganan
      try {
        var user = dbFind('Users', o.ownerId);
        var res = orders_checkout({ user: user }, { items: o.items.map(function (i) { return { productId: i.productId, qty: i.qty }; }), address: o.address, repeatWeeks: o.repeatWeeks });
        notify(o.ownerId, 'transaction', 'Langganan pakan siap dibayar', 'Pesanan rutin ' + rupiah(res.order.total) + ' sudah dibuat', res.payment.link);
      } catch (e) {
        notify(o.ownerId, 'info', 'Langganan pakan tertunda', String(e.message || e), '#/shop');
      }
    });
}

/* ------------------------------ LAB ------------------------------ */

function lab_create(ctx, d) {
  req(d, ['partnerId', 'petId', 'serviceIds']);
  var lab = dbGet('Partners', d.partnerId, 'Lab');
  if (!bool(lab.verified)) fail('Lab belum aktif');
  var pet = ensurePet_(ctx, d.petId);
  if (pet.ownerId !== ctx.user.id) fail('Bukan hewan milikmu', 403);
  var tests = [], subtotal = 0;
  d.serviceIds.forEach(function (sid) {
    var s = dbGet('Services', sid, 'Pemeriksaan');
    if (s.partnerId !== lab.id || s.category !== 'lab' || !bool(s.active)) fail('Pemeriksaan tidak tersedia');
    tests.push({ serviceId: s.id, name: s.name, price: num(s.price) });
    subtotal += num(s.price);
  });
  var l = dbInsert('LabOrders', {
    petId: pet.id, ownerId: ctx.user.id, partnerId: lab.id, tests: tests, status: 'pending_payment', amount: subtotal,
    commission: Math.round(subtotal * commissionRate_(lab, 'lab'))
  });
  var pay = payments_create_(ctx.user, 'lab', l.id, subtotal, 'Pemeriksaan lab ' + lab.name + ' untuk ' + pet.name);
  return { lab: l, payment: pay };
}

function lab_onPaid_(l) {
  dbUpdate('LabOrders', l.id, { status: 'paid' });
  var p = dbFind('Partners', l.partnerId);
  ledgerHold_(p.id, 'lab', l.id, l.amount, l.commission);
  grantAccess_(dbFind('Pets', l.petId), p, 30, 'lab');
  notify(p.userId, 'transaction', 'Order lab baru', (l.tests || []).map(function (t) { return t.name; }).join(', '), '#/p/labs');
  notify(l.ownerId, 'transaction', 'Order lab dikonfirmasi', 'Bawa hewan/sampel ke ' + p.name, '#/activity');
}

function labView_(l, withResults) {
  var pet = dbFind('Pets', l.petId) || {};
  var p = dbFind('Partners', l.partnerId) || {};
  var o = { id: l.id, petId: l.petId, petName: pet.name, petSpecies: pet.species, partnerName: p.name, tests: l.tests, status: l.status, amount: l.amount, verifiedBy: l.verifiedBy, releasedAt: l.releasedAt, createdAt: l.createdAt, shareCode: pet.shareCode };
  if (withResults) { o.results = l.results; o.resultFileId = l.resultFileId; }
  return o;
}

function lab_mine(ctx) {
  return newest(dbWhere('LabOrders', { ownerId: ctx.user.id })).map(function (l) { return labView_(l, false); });
}

/** Membuka hasil lab memerlukan PIN 6 digit. */
function lab_view(ctx, d) {
  var l = dbGet('LabOrders', d.id, 'Hasil lab');
  if (l.ownerId !== ctx.user.id) fail('Tidak punya akses', 403);
  checkPin_(ctx.user, d.pin);
  if (l.status !== 'released') fail('Hasil belum keluar');
  return labView_(l, true);
}

function lab_partnerList(ctx, d) {
  var p = myPartner_(ctx);
  return newest(dbAll('LabOrders', function (l) { return l.partnerId === p.id && l.status !== 'pending_payment'; })).map(function (l) { return labView_(l, true); });
}

/** results: [{name, value, unit, normal, flag}] */
function lab_saveResult(ctx, d) {
  req(d, ['id']);
  var p = myPartner_(ctx);
  var l = dbGet('LabOrders', d.id);
  if (l.partnerId !== p.id) fail('Tidak punya akses', 403);
  if (['paid', 'processing', 'released'].indexOf(l.status) < 0) fail('Status order: ' + l.status);
  var release = bool(d.release);
  if (release && !str(d.verifiedBy)) fail('Isi nama dokter/analis verifikator sebelum merilis hasil');
  var patch = { results: d.results || l.results || [], resultFileId: str(d.resultFileId) || l.resultFileId, verifiedBy: str(d.verifiedBy, 100), status: release ? 'released' : 'processing' };
  if (release && l.status !== 'released') {
    patch.releasedAt = nowIso();
    insertRecord_({
      petId: l.petId, partnerId: p.id, partnerName: p.name, authorUserId: ctx.user.id, visitDate: todayStr(), type: 'lab',
      objective: (patch.results || []).map(function (r) { return r.name + ': ' + r.value + ' ' + (r.unit || '') + (r.flag ? ' (' + r.flag + ')' : ''); }).join('; ').slice(0, 3000),
      assessment: 'Hasil lab diverifikasi ' + patch.verifiedBy, refType: 'lab', refId: l.id, locked: true
    }, p.name);
    if (patch.resultFileId) { var f = dbFind('Files', patch.resultFileId); if (f) dbUpdate('Files', f.id, { refType: 'lab', refId: l.id, private: true }); }
    ledgerRelease_('lab', l.id);
    awardPoints_(l.ownerId, l.amount);
    notify(l.ownerId, 'transaction', 'Hasil lab sudah keluar', 'Buka dengan PIN untuk melihat hasil', '#/labs/' + l.id);
  }
  return labView_(dbUpdate('LabOrders', l.id, patch), true);
}
