/** Profil hewan, RME-H (rekam medis elektronik hewan), vaksin, resep, pengingat, file. */

var PET_FIELDS = ['name', 'species', 'breed', 'sex', 'birthDate', 'weightKg', 'color', 'sterilized', 'microchip', 'allergies', 'chronic', 'bloodType', 'behaviorNotes', 'photo', 'deceased'];

function pets_list(ctx) {
  var pets = dbWhere('Pets', { ownerId: ctx.user.id }).filter(function (p) { return !bool(p.deceased); });
  return pets.map(function (p) {
    p.age = ageText(p.birthDate);
    p.nextReminder = dbWhere('Reminders', { petId: p.id }).filter(function (r) { return !bool(r.done); })
      .sort(function (a, b) { return String(a.dueDate).localeCompare(String(b.dueDate)); })[0] || null;
    return p;
  });
}

/** Apakah user boleh membaca/menulis RME hewan ini? */
function petAccess_(ctx, pet) {
  if (!pet) return false;
  if (ctx.user.role === 'admin') return true;
  if (pet.ownerId === ctx.user.id) return true;
  if (ctx.user.role !== 'partner') return false;
  var partner = ctx.partner || dbFirst('Partners', { userId: ctx.user.id });
  if (!partner || !bool(partner.verified)) return false;
  // Akses permanen (diberi pemilik) atau sementara 30 hari (otomatis saat booking/chat/lab yang disetujui)
  var today = todayStr();
  return dbAll('PetAccess', function (a) { return a.petId === pet.id && a.partnerId === partner.id && !bool(a.revoked) && (!a.until || a.until >= today); }).length > 0;
}

function getPetChecked_(ctx, petId) {
  var pet = dbGet('Pets', petId, 'Hewan');
  if (!petAccess_(ctx, pet)) fail('Tidak punya akses ke rekam medis hewan ini. Minta pemilik membagikan akses.', 403);
  return pet;
}

function pets_get(ctx, d) {
  var fw = forwardRme_(ctx, 'pets.get', d.id, d); if (fw !== undefined) return fw;
  var pet = getPetChecked_(ctx, d.id);
  if (ctx.user.role === 'admin') audit(ctx.user.id, 'read_rme', 'Pets', pet.id);
  pet.age = ageText(pet.birthDate);
  pet.numberFormatted = formatPetNo(pet.shareCode);
  pet.owner = pick(dbFind('Users', pet.ownerId) || {}, ['id', 'name', 'phone', 'city']);
  var partnerName = partnerNameMap_();
  var records = newest(dbWhere('MedicalRecords', { petId: pet.id }), 'visitDate').map(function (r) { r.partnerName = r.partnerName || partnerName[r.partnerId] || ''; return r; });
  var vaccines = newest(dbWhere('Vaccinations', { petId: pet.id }), 'date').map(function (v) { v.partnerName = v.partnerName || partnerName[v.partnerId] || ''; return v; });
  var labs = newest(dbWhere('LabOrders', { petId: pet.id })).map(function (l) {
    return { id: l.id, tests: l.tests, status: l.status, partnerName: partnerName[l.partnerId] || '', releasedAt: l.releasedAt, createdAt: l.createdAt };
  });
  var out = {
    pet: pet,
    records: records,
    vaccines: vaccines,
    weights: dbWhere('Weights', { petId: pet.id }).sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }),
    prescriptions: newest(dbWhere('Prescriptions', { petId: pet.id })).map(function (p) { p.partnerName = p.partnerName || partnerName[p.partnerId] || ''; return p; }),
    labs: labs,
    services: records.filter(function (r) { return ['grooming', 'hotel', 'sitter'].indexOf(r.type) >= 0; }).map(function (r) { return { category: r.type, partnerName: r.partnerName, date: r.visitDate, partnerNotes: [r.objective, r.assessment].filter(String).join(' · ') }; }),
    reminders: dbWhere('Reminders', { petId: pet.id }).filter(function (r) { return !bool(r.done); }).sort(function (a, b) { return String(a.dueDate).localeCompare(String(b.dueDate)); })
  };
  if (pet.ownerId === ctx.user.id) {
    out.requests = dbAll('AccessRequests', function (r) { return r.petId === pet.id && r.status === 'pending'; });
    out.access = dbAll('PetAccess', function (a) { return a.petId === pet.id && !bool(a.revoked) && (!a.until || a.until >= todayStr()); }).map(function (a) { a.partnerName = a.partnerName || partnerName[a.partnerId] || ''; return a; });
  }
  return out;
}

function partnerNameMap_() {
  var m = {};
  dbAll('Partners').forEach(function (p) { m[p.id] = p.name; });
  return m;
}

function pets_save(ctx, d) {
  req(d, ['name', 'species']);
  var patch = {};
  PET_FIELDS.forEach(function (f) { if (d[f] !== undefined) patch[f] = typeof d[f] === 'string' ? str(d[f], 300) : d[f]; });
  if (d.id) {
    var pet = dbGet('Pets', d.id, 'Hewan');
    if (pet.ownerId !== ctx.user.id && ctx.user.role !== 'admin') fail('Bukan hewan milikmu', 403);
    var updated = dbUpdate('Pets', pet.id, patch);
    if (patch.weightKg && num(patch.weightKg) !== num(pet.weightKg)) dbInsert('Weights', { petId: pet.id, date: todayStr(), weightKg: num(patch.weightKg) });
    return updated;
  }
  patch.ownerId = ctx.user.id;
  patch.shareCode = newPetNo_(patch, ctx.user.city);
  patch.home = SHARD();
  var created = dbInsert('Pets', patch);
  if (patch.weightKg) dbInsert('Weights', { petId: created.id, date: todayStr(), weightKg: num(patch.weightKg) });
  generateReminders_(created);
  return created;
}

/** Jadwal preventif bawaan per spesies. Harus ditinjau penasihat medis sebelum produksi. */
function generateReminders_(pet) {
  var sp = String(pet.species).toLowerCase();
  var today = todayStr();
  var birth = pet.birthDate || '';
  var ageDays = birth ? Math.floor((Date.now() - new Date(birth + 'T00:00:00').getTime()) / 864e5) : 365;
  var list = [];
  function add(kind, title, date) { if (date >= today) list.push({ kind: kind, title: title, dueDate: date }); }
  if (sp === 'kucing' || sp === 'anjing') {
    var core = sp === 'kucing' ? 'Vaksin F3 (Tricat)' : 'Vaksin DHPPi';
    if (ageDays < 140 && birth) {
      [56, 84, 112].forEach(function (w, i) { add('vaccine', core + ' dosis ' + (i + 1), addDays(birth, w)); });
      add('vaccine', 'Vaksin Rabies', addDays(birth, 90));
    } else {
      add('vaccine', core + ' booster tahunan', addDays(today, 30));
      add('vaccine', 'Vaksin Rabies tahunan' + (bool(setting('rabies_endemic')) ? ' (wilayah endemis rabies)' : ''), addDays(today, bool(setting('rabies_endemic')) ? 7 : 30));
    }
    add('deworm', 'Obat cacing (tiap 3 bulan)', addDays(today, 7));
    add('flea', 'Obat kutu/kutu telinga (bulanan)', addDays(today, 14));
  } else {
    add('checkup', 'Pemeriksaan rutin ' + pet.species + ' (tiap 6 bulan)', addDays(today, 30));
  }
  list.forEach(function (r) {
    dbInsert('Reminders', { petId: pet.id, ownerId: pet.ownerId, kind: r.kind, title: r.title + ' — ' + pet.name, dueDate: r.dueDate, sent: false, done: false });
  });
}

function newShareCode_() { return isSharded() ? SHARD() + '-' + shortCode(6) : shortCode(8); }

function pets_byShareCode(ctx, d) {
  req(d, ['code']);
  var code0 = str(d.code).toUpperCase();
  var fw = forwardRme_(ctx, 'pets.byShareCode', code0, { code: code0 }); if (fw !== undefined) return fw;
  var pet = dbFirst('Pets', { shareCode: str(d.code).toUpperCase() });
  if (!pet) fail('Kode hewan tidak ditemukan', 404);
  if (!petAccess_(ctx, pet)) {
    return { pet: pick(pet, ['id', 'name', 'species', 'breed', 'sex', 'photo']), locked: true, message: 'Minta pemilik memberikan akses dari menu Hewanku > Bagikan akses.' };
  }
  return pets_get(ctx, { id: pet.id });
}

function pets_grantAccess(ctx, d) {
  req(d, ['petId', 'partnerId']);
  var pet = dbGet('Pets', d.petId, 'Hewan');
  if (pet.ownerId !== ctx.user.id) fail('Bukan hewan milikmu', 403);
  var partner = isLocalId(d.partnerId) ? dbGet('Partners', d.partnerId, 'Mitra') : { id: d.partnerId, name: str(d.partnerName, 100) };
  var existing = dbAll('PetAccess', function (a) { return a.petId === pet.id && a.partnerId === d.partnerId && !bool(a.revoked) && !a.until; })[0];
  if (existing) return existing;
  var a = dbInsert('PetAccess', { petId: pet.id, partnerId: d.partnerId, partnerName: partner.name, grantedBy: ctx.user.id, until: '', revoked: false });
  if (partner.userId) notify(partner.userId, 'info', 'Akses rekam medis diberikan', ctx.user.name + ' membagikan RME ' + pet.name, '#/p/patients');
  audit(ctx.user.id, 'grant_access', 'Pets', pet.id, d.partnerId);
  return a;
}

function pets_revokeAccess(ctx, d) {
  req(d, ['accessId']);
  var a = dbGet('PetAccess', d.accessId);
  var pet = dbGet('Pets', a.petId);
  if (pet.ownerId !== ctx.user.id) fail('Bukan hewan milikmu', 403);
  audit(ctx.user.id, 'revoke_access', 'Pets', pet.id, a.partnerId);
  return dbUpdate('PetAccess', a.id, { revoked: true });
}

function pets_addWeight(ctx, d) {
  req(d, ['petId', 'weightKg']);
  var fw = forwardRme_(ctx, 'pets.addWeight', d.petId, d); if (fw !== undefined) return fw;
  var pet = getPetChecked_(ctx, d.petId);
  dbUpdate('Pets', pet.id, { weightKg: num(d.weightKg) });
  return dbInsert('Weights', { petId: pet.id, date: str(d.date) || todayStr(), weightKg: num(d.weightKg) });
}

/** Catatan SOAP per kunjungan. Catatan yang dikunci hanya bisa ditambah addendum. */
function records_save(ctx, d) {
  req(d, ['petId', 'type']);
  var fw = forwardRme_(ctx, 'records.save', d.petId, d); if (fw !== undefined) return fw;
  var pet = getPetChecked_(ctx, d.petId);
  var partner = myPartner_(ctx);
  var fields = ['type', 'visitDate', 'subjective', 'objective', 'temp', 'pulse', 'resp', 'weightKg', 'bcs', 'assessment', 'diagnosisCode', 'diagnosisName', 'plan', 'nextControl', 'refType', 'refId'];
  var rec = pick(d, fields);
  for (var k in rec) if (typeof rec[k] === 'string') rec[k] = str(rec[k], 3000);
  if (rec.diagnosisCode) rec.diagnosisCode = String(rec.diagnosisCode).toUpperCase();
  rec.visitDate = rec.visitDate || todayStr();
  if (d.id) {
    var old = dbGet('MedicalRecords', d.id);
    if (bool(old.locked)) fail('Catatan sudah dikunci. Gunakan addendum.');
    if (old.partnerId !== partner.id) fail('Hanya penulis yang bisa mengubah', 403);
    rec.locked = bool(d.lock);
    return dbUpdate('MedicalRecords', old.id, rec);
  }
  rec.petId = pet.id; rec.partnerId = partner.id; rec.partnerName = partner.name; rec.authorUserId = ctx.user.id; rec.locked = bool(d.lock);
  var created = dbInsert('MedicalRecords', rec);
  if (rec.weightKg) { dbInsert('Weights', { petId: pet.id, date: rec.visitDate, weightKg: num(rec.weightKg) }); dbUpdate('Pets', pet.id, { weightKg: num(rec.weightKg) }); }
  if (rec.nextControl) dbInsert('Reminders', { petId: pet.id, ownerId: pet.ownerId, kind: 'control', title: 'Kontrol ke ' + partner.name + ' — ' + pet.name, dueDate: rec.nextControl, sent: false, done: false });
  notify(pet.ownerId, 'transaction', 'Rekam medis ' + pet.name + ' diperbarui', partner.name + ': ' + (rec.diagnosisName || rec.assessment || rec.type), '#/pets/' + pet.id);
  audit(ctx.user.id, 'write_rme', 'MedicalRecords', created.id, pet.id);
  return created;
}

function records_addendum(ctx, d) {
  req(d, ['id', 'text']);
  var fw = forwardRme_(ctx, 'records.addendum', d.id, d); if (fw !== undefined) return fw;
  var r = dbGet('MedicalRecords', d.id);
  getPetChecked_(ctx, r.petId);
  var add = (r.addendum ? r.addendum + '\n' : '') + '[' + nowIso().slice(0, 16) + ' ' + ctx.user.name + '] ' + str(d.text, 1000);
  return dbUpdate('MedicalRecords', r.id, { addendum: add });
}

function records_list(ctx, d) {
  var fw = forwardRme_(ctx, 'records.list', d.petId, d); if (fw !== undefined) return fw;
  getPetChecked_(ctx, d.petId);
  return newest(dbWhere('MedicalRecords', { petId: d.petId }), 'visitDate');
}

function vaccines_save(ctx, d) {
  req(d, ['petId', 'name', 'date']);
  var fw = forwardRme_(ctx, 'vaccines.save', d.petId, d); if (fw !== undefined) return fw;
  var pet = getPetChecked_(ctx, d.petId);
  var partnerId = '', partnerNm = '';
  if (ctx.user.role === 'partner') { var pp = myPartner_(ctx); partnerId = pp.id; partnerNm = pp.name; }
  var v = dbInsert('Vaccinations', {
    petId: pet.id, kind: str(d.kind) || 'vaccine', name: str(d.name, 100), batch: str(d.batch, 60),
    date: str(d.date), nextDue: str(d.nextDue), partnerId: partnerId, partnerName: partnerNm, notes: str(d.notes, 300) + (partnerId ? '' : ' (dicatat pemilik)')
  });
  // tandai pengingat sejenis selesai, buat pengingat berikutnya
  dbAll('Reminders', function (r) { return r.petId === pet.id && r.kind === (d.kind || 'vaccine') && !bool(r.done) && r.dueDate <= addDays(d.date, 30); })
    .forEach(function (r) { dbUpdate('Reminders', r.id, { done: true }); });
  if (d.nextDue) dbInsert('Reminders', { petId: pet.id, ownerId: pet.ownerId, kind: str(d.kind) || 'vaccine', title: d.name + ' berikutnya — ' + pet.name, dueDate: d.nextDue, sent: false, done: false });
  return v;
}

/** E-resep. items: [{name, dose, route, freq, days, qty}] */
function prescriptions_save(ctx, d) {
  req(d, ['petId', 'items']);
  var fw = forwardRme_(ctx, 'prescriptions.save', d.petId, d); if (fw !== undefined) return fw;
  var pet = getPetChecked_(ctx, d.petId);
  var partner = myPartner_(ctx);
  if (!isMedic_(partner)) fail('Hanya dokter hewan/klinik yang dapat menulis resep', 403);
  var items = (d.items || []).filter(function (i) { return i && i.name; }).slice(0, 20);
  if (!items.length) fail('Resep kosong');
  var warnings = drugWarnings_(pet, items);
  var rx = dbInsert('Prescriptions', {
    petId: pet.id, recordId: str(d.recordId), partnerId: partner.id, partnerName: partner.name, items: items, notes: str(d.notes, 500),
    validUntil: str(d.validUntil) || addDays(todayStr(), 30), status: 'active'
  });
  notify(pet.ownerId, 'transaction', 'E-resep untuk ' + pet.name, 'Tebus di menu Toko & Apotek', '#/shop?rx=' + rx.id);
  rx.warnings = warnings;
  return rx;
}

/** Peringatan sederhana obat berbahaya per spesies (tidak menggantikan penilaian dokter). */
function drugWarnings_(pet, items) {
  var sp = String(pet.species).toLowerCase();
  var rules = {
    kucing: ['parasetamol', 'paracetamol', 'acetaminophen', 'permetrin', 'permethrin', 'ibuprofen', 'aspirin'],
    anjing: ['xylitol', 'ibuprofen', 'naproxen', 'parasetamol', 'paracetamol']
  };
  var bad = rules[sp] || [];
  var out = [];
  items.forEach(function (i) {
    var n = String(i.name).toLowerCase();
    bad.forEach(function (b) { if (n.indexOf(b) >= 0) out.push(i.name + ' berisiko untuk ' + sp + '. Periksa kembali.'); });
    if (pet.allergies && String(pet.allergies).toLowerCase().indexOf(n.split(' ')[0]) >= 0) out.push('Pasien tercatat alergi: ' + pet.allergies);
  });
  return out;
}

function prescriptions_mine(ctx) {
  var petIds = dbWhere('Pets', { ownerId: ctx.user.id }).map(function (p) { return p.id; });
  var names = partnerNameMap_();
  return newest(dbAll('Prescriptions', function (r) { return petIds.indexOf(r.petId) >= 0; })).map(function (r) {
    r.partnerName = r.partnerName || names[r.partnerId] || '';
    r.petName = (dbFind('Pets', r.petId) || {}).name;
    if (r.status === 'active' && r.validUntil < todayStr()) r.status = 'expired';
    return r;
  });
}

function reminders_list(ctx) {
  return dbAll('Reminders', function (r) { return r.ownerId === ctx.user.id && !bool(r.done); })
    .sort(function (a, b) { return String(a.dueDate).localeCompare(String(b.dueDate)); });
}

function reminders_done(ctx, d) {
  var r = dbGet('Reminders', d.id);
  if (r.ownerId !== ctx.user.id) fail('Tidak punya akses', 403);
  return dbUpdate('Reminders', r.id, { done: true });
}

/** Upload file (base64) ke Google Drive. private=true untuk dokumen medis/izin. */
function files_upload(ctx, d) {
  req(d, ['name', 'mime', 'base64']);
  if (String(d.base64).length > 7 * 1024 * 1024) fail('File maksimal ±5 MB');
  var allowed = /^(image\/(png|jpeg|webp|gif)|application\/pdf)$/;
  if (!allowed.test(d.mime)) fail('Tipe file harus gambar atau PDF');
  var folderId = prop('DRIVE_FOLDER_ID');
  var folder = folderId ? DriveApp.getFolderById(folderId) : DriveApp.getRootFolder();
  var blob = Utilities.newBlob(Utilities.base64Decode(String(d.base64).replace(/^data:[^,]+,/, '')), d.mime, str(d.name, 100));
  var file = folder.createFile(blob);
  var isPrivate = bool(d.private);
  if (!isPrivate) file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  var rec = dbInsert('Files', { ownerId: ctx.user.id, driveId: file.getId(), name: str(d.name, 100), mime: d.mime, refType: str(d.refType), refId: str(d.refId), private: isPrivate });
  return { id: rec.id, url: isPrivate ? '' : 'https://drive.google.com/thumbnail?id=' + file.getId() + '&sz=w1000' };
}

/** Ambil file privat sebagai base64 bila berhak. */
function files_get(ctx, d) {
  var f = dbGet('Files', d.id, 'File');
  var ok = f.ownerId === ctx.user.id || ctx.user.role === 'admin' || !bool(f.private);
  if (!ok && f.refType === 'lab') {
    var lab = dbFind('LabOrders', f.refId);
    if (lab && lab.ownerId === ctx.user.id) { checkPin_(ctx.user, d.pin); ok = true; }
  }
  if (!ok && f.refType === 'pet') ok = petAccess_(ctx, dbFind('Pets', f.refId));
  if (!ok) fail('Tidak punya akses ke file ini', 403);
  var blob = DriveApp.getFileById(f.driveId).getBlob();
  return { name: f.name, mime: f.mime, base64: Utilities.base64Encode(blob.getBytes()) };
}
