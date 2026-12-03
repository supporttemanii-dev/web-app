/**
 * Uji multi-kota: 1 master + 2 kota (DPS = Denpasar, MKS = Makassar) di jaringan memori.
 * Skenario utama: pemilik dari Denpasar memakai layanan di Makassar; rekam medis, poin,
 * notifikasi tetap di Denpasar. Jalankan: node tools/test-multicity.js
 */
const assert = require('assert');
const { createEmulator } = require('./gas-emulator');

let passed = 0;
const ok = (res, label) => { if (!res.ok) { console.error('FAIL', label, res); process.exit(1); } passed++; return res.data; };
const bad = (res, label, re) => { if (res.ok) { console.error('EXPECTED FAIL', label, JSON.stringify(res).slice(0, 300)); process.exit(1); } if (re && !re.test(res.error)) { console.error('WRONG ERROR', label, res.error); process.exit(1); } passed++; return res.error; };

// ---------- master ----------
const net = { routes: {}, mayar: { invoices: {}, calls: [] } };
const master = createEmulator({ dir: 'backend-master', net, props: { MASTER_ADMIN_EMAIL: 'pusat@pawcare.id', MASTER_ADMIN_PASSWORD: 'pusat12345' } }).listen('https://master.test/exec');
master.run('setupMaster');
const SECRET = master.state.props.SHARED_SECRET;
const M = (action, data, token) => master.ctx.mhandle({ action, data, token });
bad(M('master.login', { email: 'pusat@pawcare.id', password: 'salah' }), 'master wrong pw', /salah/);
const mtok = ok(M('master.login', { email: 'pusat@pawcare.id', password: 'pusat12345' }), 'master login').token;
ok(M('master.saveShard', { code: 'DPS', city: 'Denpasar', apiUrl: 'http://shard-dps/exec' }, mtok), 'add DPS');
ok(M('master.saveShard', { code: 'MKS', city: 'Makassar', apiUrl: 'http://shard-mks/exec' }, mtok), 'add MKS');
bad(M('master.saveShard', { code: 'XX', apiUrl: 'http://shard-x' }, mtok), 'bad code', /3 huruf/);
bad(M('master.national', {}, 'palsu.token'), 'master auth', /Sesi/);

// ---------- kota ----------
function city(code, name, url) {
  const e = createEmulator({ net, props: { SHARD_CODE: code, CITY_NAME: name, MASTER_URL: 'https://master.test/exec', SHARED_SECRET: SECRET, ADMIN_EMAIL: 'admin.' + code.toLowerCase() + '@pawcare.id', ADMIN_PASSWORD: 'admin12345', MAYAR_MODE: 'mock' } }).listen(url);
  e.run('setup'); e.run('seedDemo');
  return e;
}
const dps = city('DPS', 'Denpasar', 'http://shard-dps/exec');
const mks = city('MKS', 'Makassar', 'http://shard-mks/exec');
assert.strictEqual(ok(M('public.shards', {}), 'shards').length, 2);

// ---------- direktori & login ----------
const loc = ok(M('master.locate', { email: 'OWNER.dps@demo.test' }), 'locate');
assert.strictEqual(loc.shard, 'DPS');
bad(M('master.locate', { email: 'tidakada@x.id' }), 'locate unknown', /belum terdaftar/);
bad(mks.call('auth.register', { name: 'X', email: 'owner.dps@demo.test', phone: '1', password: 'rahasia123' }), 'email unique across cities', /terdaftar/);
const ownerTok = ok(dps.call('auth.login', { email: 'owner.dps@demo.test', password: 'demo12345' }), 'owner login DPS').token;
bad(mks.call('auth.login', { email: 'owner.dps@demo.test', password: 'demo12345' }), 'login must be at home city', /salah/);
const tampered = ownerTok.slice(0, -2) + (ownerTok.endsWith('aa') ? 'bb' : 'aa');
bad(mks.call('bookings.mine', {}, tampered), 'tampered token', /Sesi/);
const me = ok(dps.call('auth.me', {}, ownerTok), 'me');
assert.strictEqual(me.home, 'DPS');
const pet = ok(dps.call('pets.list', {}, ownerTok), 'pets')[0];
assert(/^DPS-/.test(pet.id) && /^DPS-/.test(pet.shareCode), 'ID berawalan kode kota');
ok(dps.call('auth.setPin', { pin: '112233', password: 'demo12345' }, ownerTok), 'pin');

// ---------- grooming lintas kota ----------
const groomer = ok(mks.call('partners.search', { category: 'grooming' }, ownerTok), 'MKS groomers').items[0];
assert(/^MKS-/.test(groomer.id));
const gd = ok(mks.call('partners.get', { id: groomer.id }, ownerTok), 'groomer detail');
const slot = ok(mks.call('schedules.list', { partnerId: groomer.id, serviceId: gd.services[0].id }, ownerTok), 'slots')[0];
const gb = ok(mks.call('bookings.create', { partnerId: groomer.id, serviceId: gd.services[0].id, scheduleId: slot.id, petId: pet.id, consent: true }, ownerTok), 'cross-city booking');
assert.strictEqual(gb.booking.amount, 100000 + 5000, 'harga ukuran S dari berat hewan di DPS');
ok(mks.call('payments.mockPay', { id: gb.payment.id }, ownerTok), 'pay at MKS');
assert(/^MKS-/.test(gb.payment.id), 'pembayaran tercatat di kota mitra');
const meAfter = ok(dps.call('auth.me', {}, ownerTok), 'me after');
assert.deepStrictEqual(meAfter.shards, ['MKS'], 'kota asal tahu pengguna aktif di MKS');
let notif = ok(dps.call('notifications.list', {}, ownerTok), 'notif DPS');
assert(notif.items.some(n => /Booking dikonfirmasi/.test(n.title)), 'notifikasi dari MKS sampai di DPS');
const groomerTok = ok(mks.call('auth.login', { email: 'groomer.mks@demo.test', password: 'demo12345' }), 'groomer login').token;
const gl = ok(mks.call('bookings.partnerList', {}, groomerTok), 'groomer list');
assert.strictEqual(gl[0].ownerName, 'Putu Pemilik', 'nama pemilik tamu tampil di MKS');
ok(mks.call('bookings.complete', { id: gb.booking.id, partnerNotes: 'Mandi & potong kuku', finding: 'Ada kutu di leher' }, groomerTok), 'groom complete');
let full = ok(dps.call('pets.get', { id: pet.id }, ownerTok), 'pet at home');
assert(full.records.some(r => r.type === 'grooming' && /Paws/.test(r.partnerName)), 'catatan grooming MKS masuk RME di DPS');
assert(full.reminders.some(r => r.kind === 'grooming'), 'pengingat grooming di DPS');
assert(full.services.length === 1);

// ---------- chat dokter lintas kota + poin + resep ----------
const pointsBefore = ok(dps.call('auth.me', {}, ownerTok), 'pts').points;
const vet = ok(mks.call('consult.vets', {}, ownerTok), 'MKS vets')[0];
const cc = ok(mks.call('consult.create', { partnerId: vet.id, petId: pet.id, complaint: 'Garuk-garuk terus sejak kemarin', consent: true, usePoints: true }, ownerTok), 'consult MKS');
assert(cc.consultation.discount > 0, 'poin DPS dipakai di MKS');
const pointsAfter = ok(dps.call('auth.me', {}, ownerTok), 'pts2').points;
assert.strictEqual(pointsAfter, pointsBefore - cc.consultation.discount, 'poin dipotong di kota asal');
if (cc.payment.status !== 'paid') ok(mks.call('payments.mockPay', { id: cc.payment.id }, ownerTok), 'pay consult');
const vetTok = ok(mks.call('auth.login', { email: vet.name.includes('Ayu') ? 'vet.mks@demo.test' : 'vet2.mks@demo.test', password: 'demo12345' }), 'vet login').token;
ok(mks.call('consult.accept', { id: cc.consultation.id }, vetTok), 'accept');
const cv = ok(mks.call('consult.get', { id: cc.consultation.id }, vetTok), 'vet sees DPS history');
assert(cv.history.length >= 2 && cv.pet.name === 'Mochi', 'riwayat dari DPS terbaca dokter MKS');
const fin = ok(mks.call('consult.finish', { id: cc.consultation.id, summary: 'Dermatitis kutu', outcome: 'prescription', diagnosisCode: 'FLEA', items: [{ name: 'Antibiotik hewan', dose: '1/4 tab', qty: 1 }] }, vetTok), 'finish');
assert(/^DPS-/.test(fin.prescription.id), 'resep disimpan di kota asal hewan');
const rx = ok(dps.call('prescriptions.mine', {}, ownerTok), 'rx DPS')[0];
assert(/Makassar|Ayu|Made/.test(rx.partnerName));

// ---------- tebus resep DPS di apotek MKS ----------
const rxProd = ok(mks.call('products.search', { category: 'medicine_rx' }, ownerTok), 'rx prod').items[0];
const ord = ok(mks.call('orders.checkout', { items: [{ productId: rxProd.id, qty: 1 }], address: 'Hotel di Makassar', prescriptionId: rx.id }, ownerTok), 'checkout rx');
ok(mks.call('payments.mockPay', { id: ord.payment.id }, ownerTok), 'pay order');
assert.strictEqual(ok(dps.call('prescriptions.mine', {}, ownerTok), 'rx2')[0].status, 'redeemed', 'resep di DPS ditandai sudah ditebus');

// ---------- klinik MKS: kode hewan, walk-in, SOAP ----------
const clinicTok = ok(mks.call('auth.login', { email: 'clinic.mks@demo.test', password: 'demo12345' }), 'clinic login').token;
const lockedView = ok(mks.call('pets.byShareCode', { code: pet.shareCode }, clinicTok), 'share code without access');
assert(lockedView.locked, 'klinik MKS belum punya akses');
const wi = ok(mks.call('bookings.walkIn', { shareCode: pet.shareCode, amount: 150000, payMethod: 'cash' }, clinicTok), 'walk-in DPS pet at MKS');
const opened = ok(mks.call('pets.byShareCode', { code: pet.shareCode }, clinicTok), 'opened after walk-in');
assert(!opened.locked && opened.records.length >= 3);
ok(mks.call('records.save', { petId: pet.id, type: 'visit', assessment: 'Leptospirosis suspek', diagnosisCode: 'LEPTO', weightKg: 4.0, lock: true }, clinicTok), 'SOAP from MKS');
ok(mks.call('vaccines.save', { petId: pet.id, name: 'Vaksin Rabies', date: '2026-12-01', nextDue: '2027-12-01' }, clinicTok), 'vaccine from MKS');
ok(mks.call('bookings.complete', { id: wi.id }, clinicTok), 'complete walk-in');
full = ok(dps.call('pets.get', { id: pet.id }, ownerTok), 'pet after');
assert(full.records.some(r => r.diagnosisCode === 'LEPTO'), 'SOAP MKS tersimpan di DPS');
assert(full.vaccines.some(v => /Rabies/.test(v.name)), 'vaksin MKS tersimpan di DPS');
assert.strictEqual(Number(full.pet.weightKg), 4, 'berat diperbarui');
// mitra DPS tidak boleh membuka tanpa akses
const dpsGroomTok = ok(dps.call('auth.login', { email: 'groomer.dps@demo.test', password: 'demo12345' }), 'dps groomer').token;
assert(ok(dps.call('pets.byShareCode', { code: pet.shareCode }, dpsGroomTok), 'dps groomer view').locked);
// token mitra DPS tidak berlaku sebagai mitra di MKS
bad(mks.call('bookings.partnerList', {}, dpsGroomTok), 'partner token foreign city', /akses/);

// ---------- lab MKS + PIN dari DPS ----------
const lab = ok(mks.call('partners.search', { type: 'lab' }, ownerTok), 'labs').items[0];
const ld = ok(mks.call('partners.get', { id: lab.id }, ownerTok), 'lab detail');
const lo = ok(mks.call('lab.create', { partnerId: lab.id, petId: pet.id, serviceIds: [ld.services[0].id] }, ownerTok), 'lab create');
ok(mks.call('payments.mockPay', { id: lo.payment.id }, ownerTok), 'pay lab');
const labTok = ok(mks.call('auth.login', { email: 'lab.mks@demo.test', password: 'demo12345' }), 'lab login').token;
ok(mks.call('lab.saveResult', { id: lo.lab.id, release: true, verifiedBy: 'drh. Analis', results: [{ name: 'Hb', value: '12', unit: 'g/dL', flag: 'N' }] }, labTok), 'release');
bad(mks.call('lab.view', { id: lo.lab.id, pin: '000000' }, ownerTok), 'wrong pin remote', /PIN salah/);
assert.strictEqual(ok(mks.call('lab.view', { id: lo.lab.id, pin: '112233' }, ownerTok), 'lab view').results.length, 1, 'PIN diverifikasi di DPS');
assert(ok(dps.call('pets.get', { id: pet.id }, ownerTok), 'p3').records.some(r => r.type === 'lab'), 'hasil lab MKS masuk RME DPS');

// ---------- aktivitas & ulasan dari kota lain ----------
assert.strictEqual(ok(mks.call('bookings.mine', {}, ownerTok), 'mine at MKS').length, 2);
ok(mks.call('reviews.create', { refType: 'booking', refId: gb.booking.id, rating: 5 }, ownerTok), 'review cross-city');

// ---------- dompet mitra MKS ----------
const w = ok(mks.call('wallet.summary', {}, groomerTok), 'wallet');
assert.strictEqual(w.available, 100000 - 15000);

// ---------- webhook Mayar via master ----------
[dps, mks].forEach(c => { c.state.props.MAYAR_MODE = 'sandbox'; c.state.props.MAYAR_API_KEY = 'k'; });
const slot2 = ok(mks.call('schedules.list', { partnerId: groomer.id, serviceId: gd.services[0].id }, ownerTok), 's2').find(s => s.remaining > 0);
const live = ok(mks.call('bookings.create', { partnerId: groomer.id, serviceId: gd.services[0].id, scheduleId: slot2.id, petId: pet.id, consent: true }, ownerTok), 'sandbox booking');
const inv = Object.values(net.mayar.invoices).pop();
assert.strictEqual(inv.email, 'owner.dps@demo.test');
net.mayar.invoices[inv.id].status = 'paid';
const wh = master.post({ event: 'payment.received', data: { id: inv.transactionId, status: 'SUCCESS', amount: inv.amount } }, { token: master.state.props.WEBHOOK_TOKEN });
assert(wh.ok && wh.data.forwarded === 2 && wh.data.matched.length === 1 && wh.data.matched[0].shard === 'MKS', JSON.stringify(wh));
assert.strictEqual(ok(mks.call('bookings.get', { id: live.booking.id }, ownerTok), 'b').status, 'paid', 'webhook diteruskan master ke MKS');
assert(master.post({ event: 'payment.received', data: {} }, { token: 'salah' }).data.ignored);

// ---------- command center ----------
const nat = ok(M('master.national', { days: 30 }, mtok), 'national');
assert.strictEqual(nat.shards.filter(s => s.ok).length, 2);
assert(nat.total.gmvTotal > 0 && nat.total.owners >= 2 && nat.total.guestOwners >= 1);
const bs = ok(M('master.broadcastSetting', { key: 'booking_fee', value: '6000' }, mtok), 'broadcast setting');
assert(bs.every(r => r.ok));
assert.strictEqual(ok(mks.call('public.settings', {}), 'set').bookingFee, 6000);
assert.strictEqual(ok(dps.call('public.settings', {}), 'set2').bookingFee, 6000);
const bc = ok(M('master.broadcastContent', { table: 'Vouchers', row: { code: 'NASIONAL20', type: 'pct', value: 20, active: true } }, mtok), 'broadcast voucher');
assert(bc.every(r => r.ok));
ok(mks.call('vouchers.check', { code: 'nasional20', amount: 100000, category: 'grooming' }, ownerTok), 'voucher at MKS');
ok(dps.call('vouchers.check', { code: 'nasional20', amount: 100000, category: 'grooming' }, ownerTok), 'voucher at DPS');
ok(M('master.broadcastContent', { table: 'Vouchers', row: { id: bc.id, code: 'NASIONAL20', value: 25 } }, mtok), 'broadcast update');
const dn = ok(M('master.dinas', {}, mtok), 'dinas national');
assert(dn.rows.some(r => r.code === 'LEPTO' && r.shard === 'DPS'), 'kasus LEPTO dilaporkan dari kota asal hewan');
const ping = ok(M('master.ping', {}, mtok), 'ping');
assert(ping.every(p => p.ok));
mks.run('dailyJobs'); dps.run('dailyJobs'); mks.run('reconcilePayments');
master.run('dailySnapshot');

const errs = [dps, mks, master].flatMap(e => e.state.logs.filter(l => l.startsWith('ERR')));
console.log(`OK — ${passed} pemeriksaan multi-kota lulus. Log error: ${errs.length}`);
errs.slice(0, 5).forEach(e => console.log(' ', e));
