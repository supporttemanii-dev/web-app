/** Autentikasi: registrasi, login, sesi token, reset password, PIN rekam medis. */

var SESSION_DAYS = 30;

function publicUser_(u) {
  if (!u) return null;
  var o = pick(u, ['id', 'email', 'phone', 'name', 'role', 'status', 'city', 'address', 'referralCode', 'membershipUntil', 'points', 'createdAt']);
  o.points = num(u.points);
  o.hasPin = !!u.pinHash;
  o.home = u.home || SHARD() || '';
  o.shards = u.shards || [];
  o.isMember = !!(u.membershipUntil && u.membershipUntil >= todayStr());
  if (u.role === 'partner') {
    var pp = dbFirst('Partners', { userId: u.id });
    if (pp) { pp = Object.assign({}, pp); delete pp.legalData; delete pp.verification; }
    o.partner = pp;
  }
  return o;
}

function auth_register(ctx, d) {
  req(d, ['name', 'email', 'phone', 'password']);
  var email = str(d.email, 120).toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) fail('Format email tidak valid');
  if (String(d.password).length < 8) fail('Password minimal 8 karakter');
  if (dbFirst('Users', { email: email })) fail('Email sudah terdaftar');
  var ptypes = d.partnerTypes || (d.partnerType ? [d.partnerType] : null);
  if (ptypes && !Array.isArray(ptypes)) ptypes = String(ptypes).split(',');
  var role = ptypes && ptypes.length ? 'partner' : 'owner';
  if (role === 'partner') ptypes.forEach(function (t) { if (PARTNER_TYPES.indexOf(t) < 0) fail('Jenis mitra tidak valid: ' + t); });
  registerInMaster_(email, true);

  var salt = uid('s');
  var referrer = d.referralCode ? dbFirst('Users', { referralCode: str(d.referralCode).toUpperCase() }) : null;
  var user = dbInsert('Users', {
    email: email, phone: str(d.phone, 20), name: str(d.name, 80), role: role,
    passHash: hashSecret(String(d.password), salt), salt: salt,
    status: 'active', city: str(d.city, 60), referralCode: shortCode(7),
    referredBy: referrer ? referrer.id : '', points: 0, home: SHARD()
  });

  if (role === 'partner') {
    dbInsert('Partners', {
      userId: user.id, type: ptypes[0], types: ptypes, onboardingStatus: 'draft', legalData: {}, verification: {}, name: str(d.businessName || d.name, 100), city: str(d.city, 60),
      address: str(d.address, 200), phone: user.phone, licenseNo: str(d.licenseNo, 60),
      rating: 0, ratingCount: 0, verified: false, online: false, chatPrice: ptypes.indexOf('vet') >= 0 || ptypes.indexOf('clinic') >= 0 ? 50000 : '',
      commissionRate: '', open24h: false, homeVisit: false, species: ['kucing', 'anjing'], specialties: []
    });
    // admin diberi tahu saat mitra mengirim data lengkap (partners.submitOnboarding)
  }
  if (referrer) {
    var bonus = num(setting('referral_bonus_points'));
    dbUpdate('Users', referrer.id, { points: num(referrer.points) + bonus });
    dbUpdate('Users', user.id, { points: bonus });
    notify(referrer.id, 'transaction', 'Bonus referral', user.name + ' bergabung memakai kodemu. +' + bonus + ' poin', '#/account');
  }
  notify(user.id, 'info', 'Selamat datang di ' + setting('appName') + '!', role === 'owner' ? 'Tambahkan hewan pertamamu untuk membuat jadwal vaksin otomatis.' : 'Lengkapi data & dokumen legal agar akunmu diverifikasi admin.', role === 'owner' ? '#/pets/new' : '#/p/onboarding');
  return auth_issue_(dbFind('Users', user.id));
}

function auth_login(ctx, d) {
  req(d, ['email', 'password']);
  var u = dbFirst('Users', { email: str(d.email).toLowerCase() });
  if (!u || !u.passHash || hashSecret(String(d.password), u.salt) !== u.passHash) fail('Email atau password salah', 401);
  if (u.status === 'suspended') fail('Akun dinonaktifkan. Hubungi CS.', 403);
  return auth_issue_(u);
}

function auth_issue_(u) {
  var sid = uid('S') + uid('');
  var exp = new Date(Date.now() + SESSION_DAYS * 864e5).toISOString();
  dbInsert('Sessions', { token: sid, userId: u.id, expiresAt: exp });
  return { token: makeToken_(u, sid), user: publicUser_(u) };
}

function auth_logout(ctx) {
  var t = parseToken_(ctx.token);
  if (t && t.s) { dbDelete('Sessions', t.s); CacheService.getScriptCache().put('sess_' + t.s, '', 1); }
  return true;
}

/** Daftarkan email ke direktori master (mode multi-kota). strict=true: tolak bila sudah ada. */
function registerInMaster_(email, strict) {
  if (!isSharded() || !prop('MASTER_URL')) return;
  try { postSigned_(prop('MASTER_URL'), 'registerUser', { email: email, shard: SHARD() }, null); }
  catch (e) { if (strict) fail(/terdaftar/.test(e.message) ? 'Email sudah terdaftar' : e.message); }
}

function auth_me(ctx) { return publicUser_(ctx.user); }

/** Dipanggil router: mengembalikan user dari token, atau null. */
function auth_resolve_(token) {
  if (!token) return null;
  var t = parseToken_(token);
  if (!t) return null;
  var here = SHARD() || 'LOCAL';
  if (t.h !== here) {
    // pengguna dari kota lain: dipercaya lewat tanda tangan token
    if (!isSharded()) return null;
    return { id: t.u, name: t.n, email: t.e, phone: t.p, role: t.r === 'owner' ? 'owner' : 'guest', home: t.h, remote: true, _tok: t, points: 0, membershipUntil: '' };
  }
  var cache = CacheService.getScriptCache();
  var userId = cache.get('sess_' + t.s);
  if (!userId) {
    var s = dbFind('Sessions', t.s);
    if (!s || s.expiresAt < nowIso()) return null;
    userId = s.userId;
    cache.put('sess_' + t.s, userId, 600);
  }
  var u = dbFind('Users', userId);
  if (!u || u.status === 'suspended' || u.status === 'remote') return null;
  return u;
}

function auth_updateProfile(ctx, d) {
  var patch = pick(d, ['name', 'phone', 'city', 'address']);
  for (var k in patch) patch[k] = str(patch[k], 200);
  return publicUser_(dbUpdate('Users', ctx.user.id, patch));
}

function auth_changePassword(ctx, d) {
  req(d, ['oldPassword', 'newPassword']);
  if (hashSecret(String(d.oldPassword), ctx.user.salt) !== ctx.user.passHash) fail('Password lama salah');
  if (String(d.newPassword).length < 8) fail('Password minimal 8 karakter');
  var salt = uid('s');
  dbUpdate('Users', ctx.user.id, { salt: salt, passHash: hashSecret(String(d.newPassword), salt) });
  return true;
}

function auth_requestReset(ctx, d) {
  req(d, ['email']);
  var u = dbFirst('Users', { email: str(d.email).toLowerCase() });
  if (u) {
    var code = String(Math.floor(100000 + Math.random() * 900000));
    dbUpdate('Users', u.id, { resetCode: hashSecret(code, u.salt), resetExpires: new Date(Date.now() + 30 * 60000).toISOString() });
    sendEmail_(u.email, 'Kode reset password ' + setting('appName'), 'Kode reset password kamu: ' + code + '\nBerlaku 30 menit. Abaikan email ini jika kamu tidak meminta reset.');
  }
  return { sent: true }; // jangan bocorkan apakah email terdaftar
}

function auth_resetPassword(ctx, d) {
  req(d, ['email', 'code', 'newPassword']);
  var u = dbFirst('Users', { email: str(d.email).toLowerCase() });
  if (!u || !u.resetCode || u.resetExpires < nowIso() || hashSecret(String(d.code), u.salt) !== u.resetCode) fail('Kode salah atau kedaluwarsa');
  if (String(d.newPassword).length < 8) fail('Password minimal 8 karakter');
  var salt = uid('s');
  dbUpdate('Users', u.id, { salt: salt, passHash: hashSecret(String(d.newPassword), salt), resetCode: '', resetExpires: '' });
  return true;
}

/** PIN 6 digit untuk membuka hasil lab & dokumen medis (pola verifikasi Sobat Bunda). */
function auth_setPin(ctx, d) {
  req(d, ['pin', 'password']);
  if (!/^\d{6}$/.test(String(d.pin))) fail('PIN harus 6 digit angka');
  if (hashSecret(String(d.password), ctx.user.salt) !== ctx.user.passHash) fail('Password salah');
  dbUpdate('Users', ctx.user.id, { pinHash: hashSecret(String(d.pin), ctx.user.salt + 'pin') });
  return true;
}

function checkPin_(user, pin) {
  if (isRemoteUser_(user.id)) { callShard(shardOf(user.id), 'checkPin', { userId: user.id, pin: pin }); return; }
  if (!user.pinHash) fail('Buat PIN dulu di menu Akun > PIN Rekam Medis', 412);
  if (hashSecret(String(pin || ''), user.salt + 'pin') !== user.pinHash) fail('PIN salah', 403);
}

function myPartner_(ctx) {
  if (ctx.partner) return ctx.partner;
  var p = dbFirst('Partners', { userId: ctx.user.id });
  if (!p) fail('Profil mitra tidak ditemukan', 404);
  return p;
}
