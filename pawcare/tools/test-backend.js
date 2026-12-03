/**
 * Uji end-to-end backend dengan emulator Apps Script.
 * Jalankan: node tools/test-backend.js
 */
const assert = require('assert');
const { createEmulator } = require('./gas-emulator');

const emu = createEmulator({ props: { ADMIN_EMAIL: 'admin@pawcare.test', ADMIN_PASSWORD: 'admin12345' } });
let passed = 0;
function ok(res, label) {
  if (!res.ok) { console.error('FAIL', label, res); process.exit(1); }
  passed++;
  return res.data;
}
function bad(res, label, re) {
  if (res.ok) { console.error('EXPECTED FAIL', label, res); process.exit(1); }
  if (re && !re.test(res.error)) { console.error('WRONG ERROR', label, res.error); process.exit(1); }
  passed++;
  return res.error;
}
const login = (email, password = 'demo12345') => ok(emu.call('auth.login', { email, password }), 'login ' + email).token;

// ---------- setup ----------
emu.run('setup');
emu.run('seedDemo');
const admin = login('admin@pawcare.test', 'admin12345');
const owner = login('owner@demo.test');
const vet = login('vet@demo.test');
const clinic = login('clinic@demo.test');
const groomer = login('groomer@demo.test');
const shop = login('shop@demo.test');
const lab = login('lab@demo.test');
bad(emu.call('auth.login', { email: 'owner@demo.test', password: 'salah123' }), 'wrong password', /salah/);
bad(emu.call('pets.list', {}), 'no token', /Sesi/);
bad(emu.call('admin.dashboard', {}, owner), 'owner not admin', /akses/);

// ---------- publik ----------
const home = ok(emu.call('public.home', { city: 'Denpasar' }), 'home');
assert(home.onlineVets.length >= 2 && home.banners.length === 2 && home.articles.length === 4);
ok(emu.call('public.settings', {}), 'settings');

// ---------- registrasi pemilik + referral ----------
const ownerMe = ok(emu.call('auth.me', {}, owner), 'me');
const reg = ok(emu.call('auth.register', { name: 'Budi', email: 'budi@test.id', phone: '+6281111111', password: 'rahasia123', city: 'Denpasar', referralCode: ownerMe.referralCode }), 'register');
assert.strictEqual(reg.user.points, 10000, 'referral points for new user');
assert.strictEqual(reg.user.phone, '+6281111111', 'phone kept (no formula injection)');
bad(emu.call('auth.register', { name: 'Budi', email: 'budi@test.id', phone: '1', password: 'rahasia123' }), 'dup email', /terdaftar/);

// ---------- hewan & pengingat ----------
const budi = reg.token;
const kitten = ok(emu.call('pets.save', { name: 'Kiki', species: 'kucing', birthDate: new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10), weightKg: 0.8 }, budi), 'pet save');
const rems = ok(emu.call('reminders.list', {}, budi), 'reminders');
assert(rems.length >= 5, 'kitten vaccine series reminders: ' + rems.length);
const pets = ok(emu.call('pets.list', {}, owner), 'pets list');
const mochi = pets[0];
assert.strictEqual(mochi.name, 'Mochi');
const mochiFull = ok(emu.call('pets.get', { id: mochi.id }, owner), 'pet get');
assert(mochiFull.records.length === 1 && mochiFull.weights.length >= 3);
bad(emu.call('pets.get', { id: mochi.id }, budi), 'other owner blocked', /akses/);
bad(emu.call('pets.get', { id: mochi.id }, vet), 'vet blocked without consent', /akses/);

// ---------- konsultasi chat ----------
const vets = ok(emu.call('consult.vets', {}, owner), 'vets');
const ayu = vets.find(v => v.name.includes('Ayu'));
const v = ok(emu.call('vouchers.check', { code: 'pawbaru', amount: 50000, category: 'consult_chat' }, owner), 'voucher');
assert.strictEqual(v.amount, 25000);
bad(emu.call('consult.create', { partnerId: ayu.id, petId: mochi.id, complaint: 'muntah' }, owner), 'consent required', /Setujui/);
const cc = ok(emu.call('consult.create', { partnerId: ayu.id, petId: mochi.id, complaint: 'Mochi muntah 3x sejak pagi', consent: true, voucherCode: 'PAWBARU' }, owner), 'consult create');
assert.strictEqual(cc.consultation.amount, 25000);
assert(/#\/mockpay\//.test(cc.payment.link));
ok(emu.call('payments.mockPay', { id: cc.payment.id }, owner), 'mock pay consult');
const vetQ = ok(emu.call('consult.queue', {}, vet), 'vet queue');
assert(vetQ.offers.some(c => c.id === cc.consultation.id && c.offerSecondsLeft > 0 && c.offerSecondsLeft <= 30), 'offer to chosen vet with countdown');
const vet2 = login('vet2@demo.test');
assert(!ok(emu.call('consult.queue', {}, vet2), 'vet2 queue').open.some(c => c.id === cc.consultation.id), 'others not offered in first 30s');
bad(emu.call('consult.accept', { id: cc.consultation.id }, vet2), 'other vet cannot take during 30s', /akses|tunggu/);
const preView = ok(emu.call('consult.get', { id: cc.consultation.id }, vet), 'vet consult get (offer)');
assert(preView.historyLocked, 'history locked before accept');
ok(emu.call('consult.accept', { id: cc.consultation.id }, vet), 'accept');
const vetView = ok(emu.call('consult.get', { id: cc.consultation.id }, vet), 'vet consult get (consent access)');
assert(vetView.history.length === 1, 'vet sees history');
bad(emu.call('consult.accept', { id: cc.consultation.id }, vet2), 'no double take', /akses|diambil|Status/);
const sent = ok(emu.call('consult.send', { id: cc.consultation.id, text: 'Hubungi saya di 0812 3456 7890 ya dok' }, owner), 'send');
assert(/disembunyikan/.test(sent.text), 'phone masked: ' + sent.text);
ok(emu.call('consult.send', { id: cc.consultation.id, text: 'Baik, apakah ada diare?' }, vet), 'vet send');
const msgs = ok(emu.call('consult.messages', { id: cc.consultation.id }, owner), 'messages');
assert(msgs.messages.length >= 3 && msgs.videoRoom);
const fin = ok(emu.call('consult.finish', { id: cc.consultation.id, summary: 'Gastritis ringan', outcome: 'prescription', diagnosisName: 'Gastritis', items: [{ name: 'Antibiotik hewan', dose: '1/4 tab', freq: '2x sehari', days: 5, qty: 1 }, { name: 'Paracetamol', dose: '-', qty: 1 }] }, vet), 'finish');
assert(fin.prescription && fin.prescription.warnings.length === 1, 'paracetamol warning for cat');
const rxs = ok(emu.call('prescriptions.mine', {}, owner), 'rx mine');
assert.strictEqual(rxs.length, 1);
const cdone = ok(emu.call('consult.get', { id: cc.consultation.id }, owner), 'consult done');
assert(cdone.canFollowup);
ok(emu.call('consult.followup', { id: cc.consultation.id, complaint: 'Masih lemas' }, owner), 'followup');
ok(emu.call('reviews.create', { refType: 'consult', refId: cc.consultation.id, rating: 5, comment: 'Ramah' }, owner), 'review consult');
bad(emu.call('reviews.create', { refType: 'consult', refId: cc.consultation.id, rating: 5 }, owner), 'double review', /Sudah/);

// ---------- booking klinik ----------
const clinics = ok(emu.call('partners.search', { category: 'clinic', city: 'denpasar' }), 'search');
const klinik = clinics.items[0];
const pdet = ok(emu.call('partners.get', { id: klinik.id }), 'partner get');
const svc = pdet.services.find(s => s.category === 'clinic');
const scheds = ok(emu.call('schedules.list', { partnerId: klinik.id, serviceId: svc.id }), 'schedules');
const slot = scheds.find(s => s.remaining > 0 && !s.past && s.date > scheds[0].date) || scheds[scheds.length - 1];
const bk = ok(emu.call('bookings.create', { partnerId: klinik.id, serviceId: svc.id, scheduleId: slot.id, petId: mochi.id, consent: true }, owner), 'booking');
assert.strictEqual(bk.booking.amount, 150000 + 5000);
ok(emu.call('payments.mockPay', { id: bk.payment.id }, owner), 'pay booking');
const plist = ok(emu.call('bookings.partnerList', {}, clinic), 'partner bookings');
assert(plist.some(b => b.id === bk.booking.id && b.status === 'paid'));
ok(emu.call('bookings.checkIn', { code: bk.booking.code }, clinic), 'checkin');
ok(emu.call('bookings.complete', { id: bk.booking.id, record: { subjective: 'Kontrol', objective: 'Sehat', assessment: 'Sehat', diagnosisCode: 'SEHAT', weightKg: 3.9, nextControl: new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10), lock: true } }, clinic), 'complete');
ok(emu.call('reviews.create', { refType: 'booking', refId: bk.booking.id, rating: 4 }, owner), 'review booking');

// kuota penuh
const homeSvc = pdet.services.find(s => s.category === 'homevisit');
const hv = ok(emu.call('schedules.list', { partnerId: klinik.id, serviceId: homeSvc.id }), 'hv schedules')[0];
bad(emu.call('bookings.create', { partnerId: klinik.id, serviceId: homeSvc.id, scheduleId: hv.id, petId: mochi.id, consent: true }, owner), 'address required', /Alamat/);
for (let i = 0; i < 3; i++) ok(emu.call('bookings.create', { partnerId: klinik.id, serviceId: homeSvc.id, scheduleId: hv.id, petId: mochi.id, consent: true, address: 'Jl. A' }, owner), 'hv ' + i);
bad(emu.call('bookings.create', { partnerId: klinik.id, serviceId: homeSvc.id, scheduleId: hv.id, petId: mochi.id, consent: true, address: 'Jl. A' }, owner), 'quota full', /penuh/);
const pending = ok(emu.call('bookings.mine', {}, owner), 'mine').find(b => b.status === 'pending_payment');
ok(emu.call('bookings.cancel', { id: pending.id }, owner), 'cancel pending');

// ---------- grooming + temuan ----------
const groomers = ok(emu.call('partners.search', { category: 'grooming' }), 'groomers').items;
const gdet = ok(emu.call('partners.get', { id: groomers[0].id }), 'groomer');
const gsvc = gdet.services[0];
const gslot = ok(emu.call('schedules.list', { partnerId: groomers[0].id, serviceId: gsvc.id }), 'gslots')[0];
const gb = ok(emu.call('bookings.create', { partnerId: groomers[0].id, serviceId: gsvc.id, scheduleId: gslot.id, petId: mochi.id, consent: true }, owner), 'groom booking');
assert.strictEqual(gb.booking.amount, 100000 + 5000, 'size S pricing (3.9kg)');
ok(emu.call('payments.mockPay', { id: gb.payment.id }, owner), 'pay groom');
ok(emu.call('bookings.complete', { id: gb.booking.id, partnerNotes: 'Grooming selesai', finding: 'Kemerahan di telinga kiri' }, groomer), 'groom complete');
const notifs = ok(emu.call('notifications.list', { category: 'reminder' }, owner), 'notifs');
assert(notifs.items.some(n => /Temuan/.test(n.title)));

// ---------- walk-in ----------
const wi = ok(emu.call('bookings.walkIn', { ownerName: 'Wayan', ownerPhone: '087700001111', petName: 'Bruno', species: 'anjing', amount: 175000, payMethod: 'cash' }, clinic), 'walk-in');
assert.strictEqual(wi.status, 'checked_in');
ok(emu.call('records.save', { petId: wi.petId, type: 'visit', assessment: 'Rabies suspek', diagnosisCode: 'rabies', lock: true }, clinic), 'record walk-in');
ok(emu.call('bookings.complete', { id: wi.id }, clinic), 'complete walk-in');
const shared = ok(emu.call('pets.byShareCode', { code: wi.petShareCode }, clinic), 'by share code');
assert(!shared.locked && shared.records.length === 1);
const locked = ok(emu.call('pets.byShareCode', { code: wi.petShareCode }, groomer), 'locked for others');
assert(locked.locked);

// ---------- toko + e-resep ----------
const prods = ok(emu.call('products.search', {}), 'products').items;
const food = prods.find(p => /Whiskas/.test(p.name));
const rxProd = prods.find(p => p.requiresRx === true || p.requiresRx === 'TRUE');
bad(emu.call('orders.checkout', { items: [{ productId: rxProd.id, qty: 1 }], address: 'Jl. B' }, owner), 'rx required', /resep/);
const ord = ok(emu.call('orders.checkout', { items: [{ productId: rxProd.id, qty: 1 }, { productId: food.id, qty: 2 }], address: 'Jl. B', prescriptionId: rxs[0].id, usePoints: true }, owner), 'checkout');
assert(ord.order.discount > 0, 'points used');
ok(emu.call('payments.mockPay', { id: ord.payment.id }, owner), 'pay order');
bad(emu.call('orders.updateStatus', { id: ord.order.id, status: 'delivered' }, owner), 'owner cannot skip', /tidak diizinkan/);
ok(emu.call('orders.updateStatus', { id: ord.order.id, status: 'processing' }, shop), 'processing');
ok(emu.call('orders.updateStatus', { id: ord.order.id, status: 'shipped', courier: 'GoSend', trackingNo: 'GS123' }, shop), 'shipped');
ok(emu.call('orders.updateStatus', { id: ord.order.id, status: 'delivered' }, owner), 'delivered');
const rxAfter = ok(emu.call('prescriptions.mine', {}, owner), 'rx after')[0];
assert.strictEqual(rxAfter.status, 'redeemed');
// langganan pakan
const sub = ok(emu.call('orders.checkout', { items: [{ productId: food.id, qty: 1 }], address: 'Jl. B', repeatWeeks: 4 }, owner), 'subscribe');
assert(sub.order.nextRepeat);

// ---------- lab + PIN ----------
const labs = ok(emu.call('partners.search', { type: 'lab' }), 'labs').items;
const ldet = ok(emu.call('partners.get', { id: labs[0].id }), 'lab det');
const lo = ok(emu.call('lab.create', { partnerId: labs[0].id, petId: mochi.id, serviceIds: ldet.services.slice(0, 2).map(s => s.id) }, owner), 'lab create');
ok(emu.call('payments.mockPay', { id: lo.payment.id }, owner), 'pay lab');
bad(emu.call('lab.saveResult', { id: lo.lab.id, release: true, results: [] }, lab), 'verifier required', /verifikator/);
const up = ok(emu.call('files.upload', { name: 'hasil.pdf', mime: 'application/pdf', base64: Buffer.from('%PDF-1.4 test').toString('base64'), private: true }, lab), 'upload');
ok(emu.call('lab.saveResult', { id: lo.lab.id, release: true, verifiedBy: 'Dr. drh. Kadek, Sp.PK', resultFileId: up.id, results: [{ name: 'Hemoglobin', value: '11.2', unit: 'g/dL', normal: '8-15', flag: 'N' }, { name: 'SGPT', value: '120', unit: 'U/L', normal: '10-100', flag: 'H' }] }, lab), 'release');
bad(emu.call('lab.view', { id: lo.lab.id, pin: '123456' }, owner), 'pin not set', /Buat PIN/);
ok(emu.call('auth.setPin', { pin: '123456', password: 'demo12345' }, owner), 'set pin');
bad(emu.call('lab.view', { id: lo.lab.id, pin: '000000' }, owner), 'wrong pin', /PIN salah/);
const lv = ok(emu.call('lab.view', { id: lo.lab.id, pin: '123456' }, owner), 'lab view');
assert.strictEqual(lv.results.length, 2);
const f = ok(emu.call('files.get', { id: up.id, pin: '123456' }, owner), 'owner get private lab file');
assert(Buffer.from(f.base64, 'base64').toString().startsWith('%PDF'));
bad(emu.call('files.get', { id: up.id }, groomer), 'others cannot get file', /akses/);

// ---------- dompet mitra & pencairan ----------
const w1 = ok(emu.call('wallet.summary', {}, vet), 'wallet vet');
assert.strictEqual(w1.available, 50000 - 12500, 'vet net = price - 25% (voucher funded by platform): ' + w1.available);
bad(emu.call('wallet.requestPayout', {}, vet), 'min payout', /minimal/);
const wc = ok(emu.call('wallet.summary', {}, clinic), 'wallet clinic');
assert.strictEqual(wc.available, 150000 - 12000);
const po = ok(emu.call('wallet.requestPayout', {}, clinic), 'payout');
ok(emu.call('admin.processPayout', { id: po.id, status: 'paid', note: 'TRF-001' }, admin), 'process payout');
assert.strictEqual(ok(emu.call('wallet.summary', {}, clinic), 'w2').paidOut, 138000);
const rep = ok(emu.call('partner.report', {}, clinic), 'report');
assert(rep.visits >= 1 && rep.walkIns === 1 && rep.topDiagnoses.length >= 1);

// ---------- membership, event, komunitas ----------
const plans = ok(emu.call('membership.plans', {}), 'plans');
const mb = ok(emu.call('membership.buy', { planId: plans[0].id }, owner), 'membership');
ok(emu.call('payments.mockPay', { id: mb.payment.id }, owner), 'pay membership');
assert(ok(emu.call('auth.me', {}, owner), 'me2').isMember);
const evs = ok(emu.call('events.list', {}), 'events');
const free = evs.find(e => Number(e.price) === 0);
const tk = ok(emu.call('events.buy', { eventId: free.id }, owner), 'free ticket');
assert.strictEqual(tk.payment.status, 'paid');
ok(emu.call('triage.check', { symptoms: 'kucing saya kejang dan sesak' }), 'triage').level === 'darurat' || assert.fail('triage');
assert.strictEqual(ok(emu.call('triage.check', { symptoms: 'gatal dan rontok' }), 'triage2').level, 'konsultasi');
const bite = ok(emu.call('triage.check', { symptoms: 'anak saya digigit anjing tetangga' }), 'triage bite');
assert(bite.level === 'darurat' && bite.rabiesAlert && /15 menit/.test(bite.advice), 'saran rabies');
const grooms = ok(emu.call('partners.search', { category: 'grooming', city: 'Badung' }), 'badung').items;
assert(grooms.length === 1 && grooms[0].city === 'Badung', 'demo Bali per kabupaten');
assert(ok(emu.call('emergency.list', { city: 'Denpasar' }), 'emergency').partners.length >= 1);
ok(emu.call('lostfound.save', { type: 'lost', title: 'Mochi hilang', city: 'Denpasar', petId: mochi.id }, owner), 'lost');
assert.strictEqual(ok(emu.call('lostfound.list', {}), 'lost list').length, 1);
ok(emu.call('adoptions.interest', { id: ok(emu.call('adoptions.list', {}), 'adopt')[0].id, message: 'Mau adopsi' }, budi), 'adopt interest');
ok(emu.call('insurance.apply', { petId: mochi.id, plan: 'Basic' }, owner), 'insurance');
ok(emu.call('pets.grantAccess', { petId: mochi.id, partnerId: labs[0].id }, owner), 'grant');

// ---------- registrasi & verifikasi mitra (multi-jenis, per dokumen) ----------
const reqs = ok(emu.call('public.partnerRequirements', {}), 'requirements');
assert(reqs.types.pharmacy && reqs.basis.permentan3_2019 && reqs.requirements.some(r => r.key === 'sipNo'), 'syarat + dasar hukum');
const np = ok(emu.call('auth.register', { name: 'drh. Baru Santoso', email: 'baru@vet.id', phone: '0813', password: 'rahasia123', partnerTypes: ['vet', 'groomer'], city: 'Badung' }), 'register partner multi');
assert.deepStrictEqual(np.user.partner.types, ['vet', 'groomer']);
bad(emu.call('partners.setOnline', { online: true }, np.token), 'unverified cannot go online', /diverifikasi/);
let ob = ok(emu.call('partners.onboarding', {}, np.token), 'onboarding');
const keys = ob.status.items.map(i => i.key);
assert(keys.includes('sipNo') && keys.includes('nib') && keys.includes('placePhoto') && !keys.includes('drugPermitNo') && !keys.includes('aktaFile'), 'syarat gabungan vet+groomer, perorangan');
bad(emu.call('partners.submitOnboarding', {}, np.token), 'incomplete submit', /Belum lengkap/);
assert.strictEqual(ok(emu.call('admin.partners', { status: 'pending' }, admin), 'pending0').length, 0, 'draft not in queue');
const F = 'FILE-DEMO';
const fields = { businessForm: 'perorangan', legalName: 'Baru Santoso', nik: '5103011201900002', ktpFile: F, selfieFile: F, nib: '9120009876543', kbli: '75001, 96909', nibFile: F, diplomaFile: F, sipNo: 'SIP/DRH/BDG/77', sipExpiry: '2020-01-01', sipFile: F, placePhoto: F, npwp: '5103011201900002', bankName: 'BPD Bali', bankAccount: '0123456789', bankHolder: 'Orang Lain', bankBookFile: F, agreeTerms: true, agreePdp: true, agreeTruth: true, agreeRx: true };
ob = ok(emu.call('partners.saveOnboarding', { fields, photo: 'data:image/png;base64,AAAA', name: 'Praktik drh. Baru & Grooming' }, np.token), 'save onboarding');
assert(ob.status.items.find(i => i.key === 'sipExpiry').error, 'SIP kedaluwarsa ditolak');
bad(emu.call('partners.submitOnboarding', {}, np.token), 'expired sip', /SIP/);
ok(emu.call('partners.saveOnboarding', { fields: { sipExpiry: '2030-12-31', nik: '123' } }, np.token), 'fix sip');
bad(emu.call('partners.submitOnboarding', {}, np.token), 'bad nik', /NIK/);
ok(emu.call('partners.saveOnboarding', { fields: { nik: '5103011201900002' } }, np.token), 'fix nik');
bad(emu.call('partners.submitOnboarding', {}, np.token), 'bank holder mismatch', /pemilik rekening/);
ok(emu.call('partners.saveOnboarding', { fields: { bankHolder: 'drh. BARU SANTOSO' } }, np.token), 'fix bank holder');
ok(emu.call('partners.submitOnboarding', {}, np.token), 'submit');
bad(emu.call('partners.saveOnboarding', { fields: { nib: '1' } }, np.token), 'locked while review', /diverifikasi/);
const pend = ok(emu.call('admin.partners', { status: 'pending' }, admin), 'pending partners');
assert.strictEqual(pend.length, 1);
const det = ok(emu.call('admin.partnerDetail', { id: pend[0].id }, admin), 'partner detail');
assert(det.partner.legalData.nik && det.status.complete);
bad(emu.call('admin.reviewPartner', { id: pend[0].id, decision: 'verify' }, admin), 'verify needs item review', /ditandai/);
ok(emu.call('admin.reviewPartner', { id: pend[0].id, decision: 'revision', note: 'Foto KTP buram', items: { ktpFile: { status: 'revise', note: 'Buram' } } }, admin), 'revision');
ob = ok(emu.call('partners.onboarding', {}, np.token), 'onboarding after revision');
assert(ob.status.status === 'revision' && ob.status.items.find(i => i.key === 'ktpFile').note === 'Buram');
ok(emu.call('partners.saveOnboarding', { fields: { ktpFile: 'FILE-NEW' } }, np.token), 'reupload');
ok(emu.call('partners.submitOnboarding', {}, np.token), 'resubmit');
const allOk = {}; det.status.items.forEach(i => { allOk[i.key] = { status: 'ok' }; });
ok(emu.call('admin.reviewPartner', { id: pend[0].id, decision: 'verify', items: allOk, commissionRate: 0.2 }, admin), 'verify');
ok(emu.call('partners.setOnline', { online: true }, np.token), 'online');
assert(ok(emu.call('partners.search', { type: 'groomer', city: 'Badung' }), 'search multi').items.some(x => x.id === pend[0].id), 'multi-type found as groomer');
assert(ok(emu.call('consult.vets', {}), 'vets multi').some(x => x.id === pend[0].id), 'multi-type found as vet');
ok(emu.call('services.save', { name: 'Konsultasi klinik', category: 'clinic', price: 100000 }, np.token), 'service');
assert.strictEqual(ok(emu.call('schedules.generate', { weekdays: [1, 2, 3, 4, 5, 6, 7], start: '09:00', end: '12:00', quota: 5, days: 7 }, np.token), 'gen').created, 7);
ok(emu.call('partners.setOnline', { online: false }, np.token), 'offline again');
bad(emu.call('products.save', { name: 'Amoxicillin', category: 'medicine_rx', price: 1000, stock: 1 }, groomer), 'groomer cannot sell drugs', /tidak menjual|izin/);

// ---------- kartu ID digital hewan ----------
const vm = require('vm');
const exec = code => { vm.runInContext('_DB = {}; _SETTINGS = null;', emu.ctx); return vm.runInContext(code, emu.ctx); };
const card = ok(emu.call('pets.idCard', { id: mochi.id }, owner), 'id card');
assert(/^5171\d{10}$/.test(card.number), 'nomor 14 digit kode Denpasar: ' + card.number);
assert(exec(`luhnValid_('${card.number}')`), 'luhn');
assert(/^5171 1 \d{4} \d{4} \d$/.test(card.numberFormatted));
assert(card.rabies && card.serviceQr.startsWith('PCID1.'));
bad(emu.call('pets.idCard', { id: mochi.id }, budi), 'other owner card', /milikmu/);
const typo = card.number.slice(0, 13) + ((Number(card.number[13]) + 1) % 10);
bad(emu.call('pets.scan', { code: typo }, vet2), 'luhn catches typo', /tidak valid/);
bad(emu.call('pets.scan', { code: card.serviceQr.slice(0, -2) + 'ff' }, groomer), 'tampered qr', /tidak sah/);
const lockedScan = ok(emu.call('pets.scan', { code: card.numberFormatted }, vet2), 'scan by number');
assert(lockedScan.locked && lockedScan.pet.name === 'Mochi' && !lockedScan.records, 'nomor saja tidak membuka rekam medis');
ok(emu.call('pets.requestAccess', { code: card.number, reason: 'Pasien datang ke praktik' }, vet2), 'request access');
const rq = ok(emu.call('pets.accessRequests', {}, owner), 'requests');
assert.strictEqual(rq.length, 1);
ok(emu.call('pets.respondAccess', { id: rq[0].id, approve: true }, owner), 'approve');
assert(ok(emu.call('pets.scan', { code: card.number }, vet2), 'scan after approve').records, 'access after approval');
const viaQr = ok(emu.call('pets.scan', { code: card.serviceQr }, lab), 'scan service qr');
assert(viaQr.via === 'qr' && viaQr.records.length >= 1, 'QR layanan membuka rekam medis');
const expired = exec(`(function(){ var p = dbFind('Pets', '${mochi.id}'); var exp = Date.now() - 1000; return 'PCID1.' + p.shareCode + '.' + exp.toString(36) + '.' + hmacHex_('qr|' + p.shareCode + '|' + exp).slice(0, 20); })()`);
bad(emu.call('pets.scan', { code: expired }, lab), 'expired qr', /kedaluwarsa/);
const pub = ok(emu.call('public.petCard', { no: card.number }), 'public card');
assert(pub.name === 'Mochi' && !pub.records && !pub.ownerPhone && pub.rabies && pub.lost, 'publik terbatas + status hilang');
for (let i = 0; i < 5; i++) ok(emu.call('public.reportFound', { no: card.number, name: 'Penemu', phone: '0811', location: 'Renon' }), 'found ' + i);
bad(emu.call('public.reportFound', { no: card.number, name: 'Spam', phone: '0' }), 'rate limit', /Terlalu/);
assert(ok(emu.call('notifications.list', {}, owner), 'notif').items.some(n => /menemukan Mochi/.test(n.title)));

// ---------- dispatch konsultasi 30 detik ----------
const payConsult = d => { const r = ok(emu.call('consult.create', Object.assign({ petId: mochi.id, complaint: 'Gatal', consent: true }, d), owner), 'create'); ok(emu.call('payments.mockPay', { id: r.payment.id }, owner), 'pay'); return r.consultation.id; };
// (a) dokter pilihan tidak merespons 30 detik → dokter lain mengambil alih
const c1 = payConsult({ partnerId: ayu.id });
assert.strictEqual(ok(emu.call('consult.get', { id: c1 }, owner), 'g').stage, 'offered');
exec(`dbUpdate('Consultations', '${c1}', { offeredAt: new Date(Date.now() - 31000).toISOString() })`);
const q2 = ok(emu.call('consult.queue', {}, vet2), 'vet2 queue after 30s');
assert(q2.open.some(c => c.id === c1), 'broadcast ke dokter lain setelah 30 detik');
const taken = ok(emu.call('consult.accept', { id: c1 }, vet2), 'vet2 takes over');
assert(taken.takenOver && taken.status === 'active');
bad(emu.call('consult.accept', { id: c1 }, vet), 'chosen vet too late', /diambil|akses/);
const ownerView = ok(emu.call('consult.messages', { id: c1 }, owner), 'owner sees takeover');
assert(ownerView.messages.some(m => /mengambil alih/.test(m.text)) && /Made/.test(ownerView.vetName));
assert(ok(emu.call('consult.get', { id: c1 }, vet2), 'vet2 history').history.length >= 1, 'akses rekam medis pindah ke dokter pengambil alih');
// (b) "dokter mana saja" → langsung terbuka, pertama menang
const c2 = payConsult({});
assert(ok(emu.call('consult.queue', {}, vet), 'q any').open.some(c => c.id === c2));
ok(emu.call('consult.accept', { id: c2 }, vet), 'first wins');
bad(emu.call('consult.accept', { id: c2 }, vet2), 'second loses', /diambil|akses/);
// (c) dokter pilihan menolak → langsung dibuka
const c3 = payConsult({ partnerId: ayu.id });
ok(emu.call('consult.decline', { id: c3 }, vet), 'decline');
assert(!ok(emu.call('consult.queue', {}, vet), 'q decl').open.some(c => c.id === c3), 'penolak tidak ditawari lagi');
assert(ok(emu.call('consult.queue', {}, vet2), 'q decl2').open.some(c => c.id === c3));
// (d) slot terjadwal: belum ditawarkan sebelum waktunya
const c4 = payConsult({ partnerId: ayu.id, scheduledAt: new Date(Date.now() + 2 * 3600e3).toISOString() });
const g4 = ok(emu.call('consult.get', { id: c4 }, owner), 'scheduled');
assert(g4.stage === 'scheduled' && !g4.canRefund);
assert(ok(emu.call('consult.queue', {}, vet), 'q sched').scheduled.some(c => c.id === c4));
bad(emu.call('consult.accept', { id: c4 }, vet), 'too early', /Belum waktunya/);
exec(`dbUpdate('Consultations', '${c4}', { scheduledAt: new Date(Date.now() - 1000).toISOString() })`);
assert(ok(emu.call('consult.queue', {}, vet), 'q sched due').offers.some(c => c.id === c4), 'tawaran aktif saat slot tiba');
bad(emu.call('consult.create', { petId: mochi.id, complaint: 'x', consent: true, scheduledAt: '2020-01-01T00:00:00Z' }, owner), 'past slot', /lewat/);
// migrasi data lama: kode hewan 8 karakter & mitra tanpa types → setup() memperbarui
exec(`dbUpdate('Pets', '${mochi.id}', { shareCode: 'AB12CD34' }); dbUpdate('Partners', '${ayu.id}', { types: '', onboardingStatus: '' })`);
assert(ok(emu.call('pets.scan', { code: 'AB12CD34' }, clinic), 'legacy code lookup').pet, 'kode lama tetap bisa dicari');
emu.run('setup');
const mig = ok(emu.call('pets.get', { id: mochi.id }, owner), 'after migrate').pet;
assert(/^5171\d{10}$/.test(mig.shareCode) && exec(`luhnValid_('${mig.shareCode}')`), 'nomor 14 digit setelah migrasi');
const ayuM = exec(`dbFind('Partners', '${ayu.id}')`);
assert(ayuM.types[0] === 'vet' && ayuM.onboardingStatus === 'verified', 'mitra lama terverifikasi tetap verified');
// (e) konsultasi lama (sebelum v1.4): partnerId terisi, tanpa stage → tetap tampil & bisa diterima
const legacy = exec(`dbInsert('Consultations', { ownerId: '${mochi.ownerId}', petId: '${mochi.id}', partnerId: '${ayu.id}', status: 'waiting', complaint: 'lama', amount: 0, discount: 0 }).id`);
const ql = ok(emu.call('consult.queue', {}, vet), 'legacy queue');
assert(ql.offers.some(c => c.id === legacy && c.offerSecondsLeft === null), 'konsultasi lama tampil di antrean');
ok(emu.call('consult.accept', { id: legacy }, vet), 'accept legacy');

// ---------- sandbox Mayar + webhook ----------
emu.state.props.MAYAR_MODE = 'sandbox';
emu.state.props.MAYAR_API_KEY = 'test-key';
const slot2 = ok(emu.call('schedules.list', { partnerId: klinik.id, serviceId: svc.id }), 's2').find(s => s.remaining > 0 && !s.past);
const live = ok(emu.call('bookings.create', { partnerId: klinik.id, serviceId: svc.id, scheduleId: slot2.id, petId: mochi.id, consent: true }, owner), 'booking sandbox');
assert(/myr\.id/.test(live.payment.link), 'mayar link');
const call = emu.state.mayar.calls[0];
assert(/api\.mayar\.io\/hl\/v1\/invoice\/create/.test(call.url) && call.auth === 'Bearer test-key');
bad(emu.call('payments.mockPay', { id: live.payment.id }, owner), 'no mock in sandbox', /mock/);
const inv = Object.values(emu.state.mayar.invoices)[0];
// webhook dengan token salah diabaikan
let wh = emu.post({ event: 'payment.received', data: { id: inv.transactionId, status: 'SUCCESS', amount: inv.amount } }, { token: 'salah' });
assert(wh.data.ignored);
// webhook benar tapi invoice belum dibayar di Mayar → tetap pending (tidak percaya payload)
wh = emu.post({ event: 'payment.received', data: { id: inv.transactionId, status: 'SUCCESS', amount: inv.amount } }, { token: emu.state.props.WEBHOOK_TOKEN });
assert.strictEqual(wh.data.status, 'pending');
emu.setMayarPaid(inv.id);
wh = emu.post({ event: 'payment.received', data: { id: inv.transactionId, status: 'SUCCESS', amount: inv.amount } }, { token: emu.state.props.WEBHOOK_TOKEN });
assert.strictEqual(wh.data.status, 'paid');
assert.strictEqual(ok(emu.call('bookings.get', { id: live.booking.id }, owner), 'b').status, 'paid');
// cek manual + reconcile idempoten
ok(emu.call('payments.check', { id: live.payment.id }, owner), 'check');
emu.run('reconcilePayments');
emu.run('dailyJobs');

// ---------- refund & admin ----------
const cancel = ok(emu.call('bookings.cancel', { id: live.booking.id, reason: 'dokter cuti' }, clinic), 'partner cancel');
assert.strictEqual(cancel.status, 'refund_requested');
const disp = ok(emu.call('admin.disputes', { status: 'open' }, admin), 'disputes');
ok(emu.call('admin.markRefunded', { paymentId: disp[0].paymentId, note: 'refund via Mayar' }, admin), 'refunded');
const dash = ok(emu.call('admin.dashboard', {}, admin), 'dashboard');
assert(dash.gmvTotal > 0 && dash.takeCommission > 0);
const dinas = ok(emu.call('admin.dinasReport', {}, admin), 'dinas');
assert(dinas.rows.some(r => r.code === 'RABIES'), 'rabies reported');
ok(emu.call('admin.saveSetting', { key: 'booking_fee', value: '7000' }, admin), 'setting');
assert.strictEqual(ok(emu.call('public.settings', {}), 's').bookingFee, 7000);
ok(emu.call('admin.saveContent', { table: 'Vouchers', row: { code: 'grooming10', type: 'pct', value: 10, appliesTo: 'grooming', active: true } }, admin), 'voucher save');
ok(emu.call('admin.audit', {}, admin), 'audit');
ok(emu.call('admin.insuranceLeads', {}, admin), 'leads');
ok(emu.call('admin.setUserStatus', { id: reg.user.id, status: 'suspended' }, admin), 'suspend');
bad(emu.call('pets.list', {}, budi), 'suspended blocked', /Sesi/);

console.log(`OK — ${passed} pemeriksaan lulus. Email terkirim: ${emu.state.outbox.length}. Log error: ${emu.state.logs.filter(l => l.startsWith('ERR')).length}`);
