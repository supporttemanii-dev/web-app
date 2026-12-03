/* PawCare — aplikasi pemilik hewan. */
(function () {
  const { esc, icon, api, $, $$, rp, route } = PC;
  const OWN = { role: ['owner'] };

  const partnerRow = (p, href) => `<a class="card click row" href="${href || '#/partner/' + p.id}" style="color:inherit">
    ${PC.avatar(p.name, p.photo, 'sq')}
    <div class="grow"><b class="ellipsis" style="display:block">${esc(p.name)}</b><p class="tiny muted">${esc(PC.PTYPE[p.type] || '')} · ${esc(p.city || '')}${p.distanceKm ? ' · ' + p.distanceKm + ' km' : ''}</p>
    <p class="tiny mt">${PC.stars(p.rating, p.ratingCount)} ${PC.bool(p.open24h) ? '<span class="badge bad">24 jam</span>' : ''} ${PC.bool(p.homeVisit) ? '<span class="badge">Home visit</span>' : ''}</p></div><span class="chev">${icon('chev', 18)}</span></a>`;

  async function myPets() {
    if (!PC.state.pets) PC.state.pets = await api('pets.list');
    return PC.state.pets;
  }
  PC.invalidatePets = () => { PC.state.pets = null; };

  /* ------------------------------ Beranda ------------------------------ */
  route('/home', async () => {
    const u = PC.state.user;
    PC.render({
      nav: 'home', top: `<div class="brandbar"><div class="row between"><div class="logo">${icon('paw', 24)} ${esc(PC.cfg.APP_NAME)}</div><a href="#/cart" style="color:#fff;position:relative">${icon('bag')}${PC.state.cart.length ? `<b class="count" style="position:absolute;top:-6px;right:-8px;background:var(--accent);border-radius:99px;font-size:10px;padding:1px 5px">${PC.state.cart.length}</b>` : ''}</a></div>
      <div class="row between" style="margin-top:8px"><p style="opacity:.95">Halo, ${esc(String(u.name).split(' ')[0])} 👋</p>${PC.multi ? `<button class="chip" id="citysw" style="background:rgba(255,255,255,.18);color:#fff;border-color:rgba(255,255,255,.4)">${icon('pin', 14)} ${esc(PC.shardCity(PC.browseShard()))} ▾</button>` : ''}</div>
      <a class="search" href="#/booking">${icon('search', 18)} Cari dokter, klinik, grooming, produk…</a></div>`,
      html: `<div class="page pull">
        <div id="petstrip"></div>
        <div class="quick mt">
          <a href="#/consult/new"><span class="ic">${icon('chat')}</span>Chat Dokter</a>
          <a href="#/booking?category=clinic"><span class="ic">${icon('cal')}</span>Buat Janji</a>
          <a href="#/booking?category=grooming"><span class="ic">${icon('scissors')}</span>Grooming</a>
          <a href="#/shop"><span class="ic">${icon('bag')}</span>Toko & Apotek</a>
          <a href="#/booking?category=hotel"><span class="ic">${icon('bed')}</span>Pet Hotel</a>
          <a href="#/booking?category=vaccine"><span class="ic">${icon('syringe')}</span>Vaksinasi</a>
          <a href="#/booking?type=lab"><span class="ic">${icon('flask')}</span>Lab</a>
          <a href="#/emergency" class="alert"><span class="ic">${icon('siren')}</span>Darurat 24 Jam</a>
        </div>
        <div id="homebody">${PC.skeleton(3)}</div>
      </div>`
    });
    if ($('#citysw')) $('#citysw').onclick = () => PC.modal('Pilih kota', PC.state.shards.map(s => `<button class="btn ${s.code === PC.browseShard() ? '' : 'line'} block mb" data-c="${s.code}">${esc(s.city)}${s.code === u.home ? ' (kota asal)' : ''}</button>`).join('') + '<p class="tiny muted">Rekam medis, poin, dan notifikasi tetap tersimpan di kota asalmu, di mana pun kamu memakai layanan.</p>', m => $$('[data-c]', m).forEach(b => b.onclick = () => { PC.setBrowseShard(b.dataset.c); PC.closeModal(); location.reload(); }));
    const browseCity = PC.multi ? PC.shardCity(PC.browseShard()) : u.city;
    const [pets, home] = await Promise.all([myPets().catch(() => []), api('public.home', { city: PC.multi ? '' : u.city })]);
    $('#petstrip').innerHTML = pets.length ? `<div class="hscroll">${pets.map(p => `<a class="card petcard click" href="#/pets/${p.id}" style="color:inherit">${PC.avatar(p.name, p.photo)}<div class="grow"><b>${esc(p.name)}</b><p class="tiny muted">${esc(p.species)}${p.breed ? ' · ' + esc(p.breed) : ''} · ${esc(p.age || '')}</p>${p.nextReminder ? `<p class="tiny mt" style="color:var(--accent)">${icon('cal', 12)} ${esc(p.nextReminder.title.split(' — ')[0])} · ${PC.date(p.nextReminder.dueDate)}</p>` : ''}</div></a>`).join('')}<a class="card petcard click" href="#/pets/new" style="color:var(--brand);width:auto">${icon('plus')}<b>Tambah</b></a></div>`
      : `<a class="card click row" href="#/pets/new" style="color:inherit"><div class="avatar">${icon('plus')}</div><div class="grow"><b>Belum ada anabul</b><p class="small muted">Tambahkan hewanmu untuk jadwal vaksin otomatis & rekam medis digital.</p></div></a>`;
    $('#homebody').innerHTML = `
      ${home.banners.length ? `<div class="section"><div class="hscroll">${home.banners.map(b => `<a class="banner" href="${esc(b.link || '#')}" ${b.image ? `style="background-image:linear-gradient(0deg,rgba(0,0,0,.45),transparent),url('${esc(b.image)}')"` : ''}><h3>${esc(b.title)}</h3><p>${esc(b.subtitle || '')}</p></a>`).join('')}</div></div>` : ''}
      <div class="section"><div class="section-head"><h3>Dokter online sekarang</h3><a href="#/consult/new">Lihat semua</a></div>
        ${home.onlineVets.length ? `<div class="hscroll">${home.onlineVets.map(v => `<a class="card doc click" href="#/consult/new?vet=${v.id}" style="color:inherit">${PC.avatar(v.name, v.photo)}<b class="small ellipsis" style="display:block">${esc(v.name)}</b><p class="tiny muted ellipsis">${esc((v.specialties || []).join(', ') || 'Umum')}</p><p class="tiny mt"><span class="dot"></span> ${rp(v.chatPrice)}</p></a>`).join('')}</div>` : '<p class="muted small">Belum ada dokter online. Coba beberapa saat lagi.</p>'}</div>
      <div class="section"><div class="section-head"><h3>${PC.regions() ? 'Layanan di ' + esc(PC.cfg.REGION_NAME) : 'Terdekat di ' + esc(browseCity || 'kotamu')}</h3><a href="#/booking">Lihat semua</a></div>${home.nearby.slice(0, 4).map(p => partnerRow(p)).join('') || '<p class="muted small">Belum ada mitra di kotamu.</p>'}</div>
      ${home.events.length ? `<div class="section"><div class="section-head"><h3>Event terdekat</h3><a href="#/events">Lihat semua</a></div><div class="hscroll">${home.events.map(e => `<a class="card click" href="#/events" style="width:240px;color:inherit"><span class="badge">${PC.date(e.date)}</span><b class="mt" style="display:block">${esc(e.title)}</b><p class="tiny muted">${esc(e.location || e.city)}</p><p class="small bold mt">${Number(e.price) ? rp(e.price) : 'Gratis'}</p></a>`).join('')}</div></div>` : ''}
      <div class="section"><div class="section-head"><h3>Artikel kesehatan</h3><a href="#/articles">Lihat semua</a></div>${home.articles.slice(0, 3).map(a => `<a class="card click row" href="#/articles/${a.id}" style="color:inherit"><div class="avatar sq">${icon('doc')}</div><div class="grow"><b class="small">${esc(a.title)}</b><p class="tiny muted">${esc(a.species || 'Semua hewan')} · ${esc(a.category || '')}</p></div></a>`).join('')}</div>
      <div class="section grid2"><a class="card click" href="#/triage" style="color:inherit"><b>${icon('heart', 18)} Cek gejala</b><p class="tiny muted mt">Panduan awal: perlu ke dokter sekarang?</p></a><a class="card click" href="#/lostfound" style="color:inherit"><b>${icon('pin', 18)} Hilang & temu</b><p class="tiny muted mt">Bantu anabul pulang ke rumah</p></a><a class="card click" href="#/adoption" style="color:inherit"><b>${icon('paw', 18)} Adopsi</b><p class="tiny muted mt">Beri rumah untuk anabul</p></a><a class="card click" href="#/membership" style="color:inherit"><b>${icon('gift', 18)} Membership</b><p class="tiny muted mt">Hemat chat & grooming</p></a></div>`;
  }, OWN);

  /* ------------------------------ Hewanku ------------------------------ */
  route('/pets', async () => {
    PC.render({ title: 'Hewanku', nav: 'pets', actions: `<a class="btn sm" href="#/pets/new">${icon('plus', 16)} Tambah</a>`, html: `<div class="page" id="list">${PC.skeleton(3)}</div>` });
    PC.invalidatePets();
    const pets = await myPets();
    $('#list').innerHTML = pets.length ? pets.map(p => `<a class="card click row" href="#/pets/${p.id}" style="color:inherit">${PC.avatar(p.name, p.photo, 'lg')}<div class="grow"><h3>${esc(p.name)}</h3><p class="small muted">${esc(p.species)}${p.breed ? ' · ' + esc(p.breed) : ''} · ${esc(p.sex || '')} · ${esc(p.age || '')}</p><p class="tiny muted">${p.weightKg ? p.weightKg + ' kg · ' : ''}<span class="mono">ID ${esc(PC.petNo(p.shareCode))}</span></p>${p.nextReminder ? `<p class="tiny mt" style="color:var(--accent)">${esc(p.nextReminder.title.split(' — ')[0])} · ${PC.date(p.nextReminder.dueDate)}</p>` : ''}</div><span class="chev">${icon('chev')}</span></a>`).join('')
      : PC.empty('paw', 'Belum ada anabul', 'Tambahkan hewanmu untuk mulai mencatat kesehatan, vaksin, dan pertumbuhannya.', '<a class="btn" href="#/pets/new">Tambah hewan</a>');
  }, OWN);

  const PET_FIELDS = [
    { name: 'photo', label: 'Foto', type: 'file' },
    { name: 'name', label: 'Nama', required: true },
    { name: 'species', label: 'Spesies', type: 'select', options: PC.SPECIES, required: true },
    { name: 'breed', label: 'Ras', placeholder: 'mis. Persia, Domestik, Golden Retriever' },
    { name: 'sex', label: 'Jenis kelamin', type: 'select', options: [['', '-'], ['jantan', 'Jantan'], ['betina', 'Betina']] },
    { name: 'birthDate', label: 'Tanggal lahir (atau perkiraan)', type: 'date' },
    { name: 'weightKg', label: 'Berat (kg)', type: 'number', step: '0.01' },
    { name: 'color', label: 'Warna / tanda khusus' },
    { name: 'sterilized', label: 'Sudah steril', type: 'checkbox' },
    { name: 'microchip', label: 'Nomor microchip' },
    { name: 'allergies', label: 'Alergi obat/pakan', placeholder: 'Kosongkan bila tidak ada' },
    { name: 'chronic', label: 'Penyakit kronis' },
    { name: 'bloodType', label: 'Golongan darah' },
    { name: 'behaviorNotes', label: 'Catatan perilaku', placeholder: 'mis. takut suara keras, agresif saat diperiksa' }
  ];
  async function petForm(id) {
    let pet = {};
    if (id) pet = (await api('pets.get', { id })).pet;
    PC.render({ title: id ? 'Ubah ' + pet.name : 'Tambah hewan', back: true, noNav: true, html: `<div class="page"><form class="card" id="f">${PC.fields(PET_FIELDS, pet)}<button class="btn block">Simpan</button>${id ? '<button type="button" class="btn danger block mt" id="del">Tandai sudah meninggal</button>' : ''}</form>${!id ? '<p class="tiny muted center mt">Jadwal vaksin, obat cacing & kutu dibuat otomatis sesuai spesies dan umur. Tinjau bersama dokter hewanmu.</p>' : ''}</div>` });
    $('#f').onsubmit = e => { e.preventDefault(); PC.busy($('#f .btn'), async () => { const d = await PC.readForm($('#f')); if (id) d.id = id; const r = await api('pets.save', d); PC.invalidatePets(); PC.toast('Tersimpan', 'ok'); location.hash = '#/pets/' + r.id; }); };
    if (id) $('#del').onclick = async () => { if (await PC.confirm('Turut berduka', 'Profil akan disembunyikan dari daftar, rekam medis tetap tersimpan.', 'Ya, tandai')) { await api('pets.save', { id, name: pet.name, species: pet.species, deceased: true }); PC.invalidatePets(); location.hash = '#/pets'; } };
  }
  route('/pets/new', () => petForm(), OWN);
  route('/pets/:id/edit', p => petForm(p.id), OWN);

  route('/pets/:id', async (p, q) => {
    const tab = q.t || 'ringkasan';
    PC.render({ title: 'Profil hewan', back: '#/pets', nav: 'pets', actions: `<a class="linkbtn small" href="#/pets/${p.id}/edit">Ubah</a>`, html: `<div id="pv">${PC.skeleton(4)}</div>` });
    const d = await api('pets.get', { id: p.id });
    const pet = d.pet;
    const tabs = [['ringkasan', 'Ringkasan'], ['medis', 'Rekam medis'], ['vaksin', 'Vaksin & parasit'], ['lab', 'Hasil lab'], ['berat', 'Berat'], ['resep', 'Resep'], ['layanan', 'Grooming & hotel'], ['akses', 'Akses']];
    let body = '';
    const rabiesDue = PC.cfg.RABIES_ENDEMIC && ['kucing', 'anjing'].indexOf(String(pet.species).toLowerCase()) >= 0 && !d.vaccines.some(v => /rabies/i.test(v.name) && v.date >= PC.today(-365));
    if (tab === 'ringkasan') {
      body = (rabiesDue ? `<div class="notice bad mb">${icon('syringe', 18)}<div><b>${esc(pet.name)} belum tercatat vaksin rabies dalam 12 bulan terakhir</b><p class="small mt">${esc(PC.cfg.REGION_NAME || 'Daerah ini')} termasuk daerah endemis rabies. Vaksin rabies tahunan melindungi ${esc(pet.name)} dan keluargamu.</p><div class="row mt"><a class="btn sm" href="#/booking?category=vaccine&pet=${pet.id}">Buat janji vaksin</a><a class="btn sm line" href="#/events">Cek vaksin massal</a></div></div></div>` : '') + `<div class="card"><dl class="kv"><dt>Spesies</dt><dd>${esc(pet.species)} ${pet.breed ? '· ' + esc(pet.breed) : ''}</dd><dt>Kelamin</dt><dd>${esc(pet.sex || '-')} ${PC.bool(pet.sterilized) ? '(steril)' : ''}</dd><dt>Umur</dt><dd>${esc(pet.age || '-')} ${pet.birthDate ? '(' + PC.date(pet.birthDate) + ')' : ''}</dd><dt>Berat</dt><dd>${pet.weightKg ? pet.weightKg + ' kg' : '-'}</dd><dt>Microchip</dt><dd>${esc(pet.microchip || '-')}</dd><dt>Alergi</dt><dd style="color:${pet.allergies ? 'var(--bad)' : 'inherit'}">${esc(pet.allergies || 'Tidak ada')}</dd><dt>Kronis</dt><dd>${esc(pet.chronic || '-')}</dd><dt>Perilaku</dt><dd>${esc(pet.behaviorNotes || '-')}</dd></dl></div>
        <div class="section"><div class="section-head"><h3>Pengingat</h3></div>${d.reminders.length ? `<div class="card">${d.reminders.map(r => `<div class="list-item"><div class="avatar sq" style="width:38px;height:38px">${icon(r.kind === 'vaccine' ? 'syringe' : r.kind === 'grooming' ? 'scissors' : 'cal', 18)}</div><div class="grow"><b class="small">${esc(r.title.split(' — ')[0])}</b><p class="tiny muted">${PC.date(r.dueDate)} ${r.dueDate < PC.today() ? '<span class="badge bad">Terlewat</span>' : ''}</p></div><a class="btn sm ghost" href="#/booking?category=${r.kind === 'grooming' ? 'grooming' : r.kind === 'vaccine' ? 'vaccine' : 'clinic'}&pet=${pet.id}">Buat janji</a><button class="linkbtn tiny" data-done="${r.id}">Selesai</button></div>`).join('')}</div>` : '<p class="muted small">Tidak ada pengingat.</p>'}</div>
        <div class="section"><div class="section-head"><h3>Kunjungan terakhir</h3><a href="#/pets/${pet.id}?t=medis">Semua</a></div>${d.records.slice(0, 2).map(recordCard).join('') || '<p class="muted small">Belum ada catatan.</p>'}</div>
        <div class="grid2 section"><a class="btn" href="#/consult/new?pet=${pet.id}">${icon('chat', 18)} Chat dokter</a><a class="btn ghost" href="#/booking?category=clinic&pet=${pet.id}">${icon('cal', 18)} Buat janji</a></div>`;
    } else if (tab === 'medis') {
      body = d.records.length ? `<div class="timeline">${d.records.map(r => `<div class="tl-item">${recordCard(r)}</div>`).join('')}</div>` : PC.empty('doc', 'Belum ada rekam medis', 'Catatan dari dokter, klinik, lab, dan groomer akan tersimpan di sini.');
    } else if (tab === 'vaksin') {
      body = `<button class="btn ghost block mb" id="addvax">${icon('plus', 16)} Catat vaksin/obat yang sudah diberikan</button>` + (d.vaccines.length ? `<div class="card">${d.vaccines.map(v => `<div class="list-item"><div class="avatar sq" style="width:38px;height:38px">${icon('syringe', 18)}</div><div class="grow"><b class="small">${esc(v.name)}</b><p class="tiny muted">${PC.date(v.date)} · ${esc(v.partnerName || 'dicatat pemilik')}${v.batch ? ' · batch ' + esc(v.batch) : ''}</p>${v.nextDue ? `<p class="tiny">Berikutnya: <b>${PC.date(v.nextDue)}</b></p>` : ''}</div></div>`).join('')}</div>` : PC.empty('syringe', 'Belum ada catatan vaksin', ''));
    } else if (tab === 'lab') {
      body = d.labs.length ? d.labs.map(l => `<a class="card click" href="${l.status === 'released' ? '#/labs/' + l.id : '#/activity'}" style="color:inherit;display:block"><div class="row between"><b class="small">${esc((l.tests || []).map(t => t.name).join(', '))}</b>${PC.badge(l.status)}</div><p class="tiny muted mt">${esc(l.partnerName)} · ${PC.date(l.releasedAt || l.createdAt)}</p></a>`).join('') : PC.empty('flask', 'Belum ada hasil lab', '', '<a class="btn" href="#/booking?type=lab">Pesan pemeriksaan lab</a>');
    } else if (tab === 'berat') {
      body = `<div class="card">${PC.lineChart(d.weights.map(w => ({ x: PC.date(w.date).replace(/ \d{4}$/, ''), y: Number(w.weightKg) })).slice(-10), 'Berat badan (kg)')}</div><form class="card row" id="wf"><input class="input" type="number" step="0.01" name="weightKg" placeholder="Berat hari ini (kg)" required><button class="btn">Catat</button></form>`;
    } else if (tab === 'resep') {
      body = d.prescriptions.length ? d.prescriptions.map(rxCard).join('') : PC.empty('doc', 'Belum ada resep', 'E-resep dari dokter akan muncul di sini dan bisa ditebus di apotek mitra.');
    } else if (tab === 'layanan') {
      body = d.services.length ? d.services.map(s => `<div class="card"><div class="row between"><b class="small">${esc(PC.CAT[s.category] || s.category)} · ${esc(s.partnerName)}</b><span class="tiny muted">${PC.date(s.date)}</span></div>${s.partnerNotes ? `<p class="small mt">${esc(s.partnerNotes)}</p>` : ''}</div>`).join('') : PC.empty('scissors', 'Belum ada riwayat', 'Riwayat grooming & penitipan akan tercatat di sini.');
    } else if (tab === 'akses') {
      body = `<a class="card click row idlink" href="#/pets/${pet.id}/card" style="color:inherit">${icon('card', 30)}<div class="grow"><b>Kartu ID digital & QR layanan</b><p class="tiny muted">Tunjukkan QR layanan di klinik/groomer/lab mana pun untuk menghubungkan rekam medis.</p><p class="mono small mt">${esc(PC.petNo(pet.shareCode))}</p></div><span class="chev">${icon('chev')}</span></a>
        ${(d.requests || []).length ? `<div class="section"><div class="section-head"><h3>Permintaan akses</h3></div><div class="card">${d.requests.map(r => `<div class="list-item"><div class="grow"><b class="small">${esc(r.partnerName)}</b><p class="tiny muted">${esc(r.reason || '')} · ${PC.datetime(r.createdAt)}</p></div><button class="btn sm" data-rq="${r.id}" data-ap="1">Setujui</button><button class="btn sm line" data-rq="${r.id}">Tolak</button></div>`).join('')}</div></div>` : ''}
        <div class="section"><div class="section-head"><h3>Klinik dengan akses</h3></div>${(d.access || []).length ? `<div class="card">${d.access.map(a => `<div class="list-item"><div class="grow"><b class="small">${esc(a.partnerName)}</b><p class="tiny muted">Sejak ${PC.date(a.createdAt)}</p></div><button class="btn sm danger" data-revoke="${a.id}">Cabut</button></div>`).join('')}</div>` : '<p class="small muted">Belum ada akses permanen. Akses sementara diberikan otomatis saat kamu membuat janji/konsultasi (30 hari).</p>'}</div>`;
    }
    $('#pv').innerHTML = `<div class="card" style="border-radius:0"><div class="row">${PC.avatar(pet.name, pet.photo, 'lg')}<div class="grow"><h2>${esc(pet.name)}</h2><p class="small muted">${esc(pet.species)} · ${esc(pet.age || '')}</p><p class="tiny muted mono">ID ${esc(PC.petNo(pet.shareCode))}</p></div></div>
      <a class="minicard" href="#/pets/${pet.id}/card" aria-label="Buka kartu ID digital ${esc(pet.name)}"><span class="mc-ic">${icon('card', 22)}</span><span class="grow"><span class="mc-lbl">KARTU ID DIGITAL</span><b class="mc-no">${/^(?:[A-Z]{3}-)?\d{14}$/.test(pet.shareCode) ? esc(PC.petNo(pet.shareCode)) : 'Ketuk untuk membuat kartu'}</b><span class="mc-sub">QR layanan untuk klinik, groomer, lab & toko</span></span><span class="mc-go">Buka ${icon('chev', 16)}</span></a></div>
      <div class="tabs" style="top:56px">${tabs.map(t => `<a class="tab ${t[0] === tab ? 'on' : ''}" href="#/pets/${pet.id}?t=${t[0]}">${t[1]}</a>`).join('')}</div><div class="page">${body}</div>`;
    $$('[data-done]').forEach(b => b.onclick = async () => { await api('reminders.done', { id: b.dataset.done }); PC.invalidatePets(); b.closest('.list-item').remove(); });
    $$('[data-revoke]').forEach(b => b.onclick = async () => { if (await PC.confirm('Cabut akses?', 'Klinik tidak dapat lagi membuka rekam medis hewan ini.', 'Cabut')) { await api('pets.revokeAccess', { accessId: b.dataset.revoke }); b.closest('.list-item').remove(); } });
    $$('[data-rq]').forEach(b => b.onclick = () => PC.busy(b, async () => { await api('pets.respondAccess', { id: b.dataset.rq, approve: !!b.dataset.ap }); location.reload(); }));
    if ($('#wf')) $('#wf').onsubmit = e => { e.preventDefault(); PC.busy($('#wf .btn'), async () => { await api('pets.addWeight', { petId: pet.id, weightKg: Number($('#wf input').value) }); PC.invalidatePets(); location.reload(); }); };
    if ($('#addvax')) $('#addvax').onclick = () => {
      PC.modal('Catat vaksin / obat', `<form id="vf">${PC.fields([{ name: 'kind', label: 'Jenis', type: 'select', options: [['vaccine', 'Vaksin'], ['deworm', 'Obat cacing'], ['flea', 'Obat kutu']] }, { name: 'name', label: 'Nama vaksin/obat', required: true }, { name: 'date', label: 'Tanggal diberikan', type: 'date', required: true, value: PC.today() }, { name: 'nextDue', label: 'Jadwal berikutnya', type: 'date' }, { name: 'batch', label: 'No. batch (lihat stiker buku vaksin)' }])}<button class="btn block">Simpan</button></form>`, m => {
        m.querySelector('form').onsubmit = e => { e.preventDefault(); PC.busy(m.querySelector('.btn'), async () => { const v = await PC.readForm(m.querySelector('form')); v.petId = pet.id; await api('vaccines.save', v); PC.closeModal(); location.reload(); }); };
      });
    };
  }, OWN);

  function recordCard(r) {
    const typeLabel = { visit: 'Kunjungan', chat: 'Konsultasi online', lab: 'Hasil lab', inpatient: 'Rawat inap', grooming: 'Grooming', hotel: 'Pet hotel', sitter: 'Pet sitter', vaccine: 'Vaksinasi' }[r.type] || r.type;
    return `<div class="card"><div class="row between"><span class="badge">${esc(typeLabel)}</span><span class="tiny muted">${PC.date(r.visitDate)}</span></div>
      <p class="small bold mt">${esc(r.partnerName || '')}</p>
      ${r.diagnosisName || r.assessment ? `<p class="mt"><b>${esc(r.diagnosisName || r.assessment)}</b></p>` : ''}
      ${r.subjective ? `<p class="small mt"><span class="muted">Keluhan:</span> ${esc(r.subjective)}</p>` : ''}
      ${r.objective ? `<p class="small"><span class="muted">Pemeriksaan:</span> ${esc(r.objective)}</p>` : ''}
      ${r.temp || r.weightKg ? `<p class="tiny muted">${r.temp ? 'Suhu ' + r.temp + '°C · ' : ''}${r.weightKg ? 'Berat ' + r.weightKg + ' kg' : ''}${r.bcs ? ' · BCS ' + r.bcs + '/9' : ''}</p>` : ''}
      ${r.plan ? `<p class="small"><span class="muted">Rencana:</span> ${esc(r.plan)}</p>` : ''}
      ${r.nextControl ? `<p class="tiny mt">Kontrol: <b>${PC.date(r.nextControl)}</b></p>` : ''}
      ${r.addendum ? `<p class="tiny muted mt" style="white-space:pre-wrap">${esc(r.addendum)}</p>` : ''}</div>`;
  }
  PC.recordCard = recordCard;

  function rxCard(rx) {
    const st = rx.status === 'active' && rx.validUntil < PC.today() ? 'expired' : rx.status;
    return `<div class="card"><div class="row between"><b class="small">${esc(rx.partnerName || 'E-resep')}</b>${st === 'active' ? '<span class="badge ok">Berlaku</span>' : PC.badge(st)}</div>
      <p class="tiny muted">${PC.date(rx.createdAt)} · berlaku s.d. ${PC.date(rx.validUntil)}${rx.petName ? ' · ' + esc(rx.petName) : ''}</p>
      <table class="tbl mt"><tr><th>Obat</th><th>Aturan pakai</th></tr>${(rx.items || []).map(i => `<tr><td>${esc(i.name)}${i.qty ? ' ×' + esc(i.qty) : ''}</td><td>${esc([i.dose, i.freq, i.route, i.days ? i.days + ' hari' : ''].filter(Boolean).join(', '))}</td></tr>`).join('')}</table>
      ${rx.notes ? `<p class="small mt">${esc(rx.notes)}</p>` : ''}
      ${st === 'active' ? `<a class="btn sm block mt" href="#/shop?rx=${rx.id}">Tebus di apotek</a>` : ''}</div>`;
  }
  PC.rxCard = rxCard;

  route('/prescriptions', async () => {
    PC.render({ title: 'E-resep saya', back: '#/account', nav: 'account', html: `<div class="page" id="l">${PC.skeleton(2)}</div>` });
    const rx = await api('prescriptions.mine');
    $('#l').innerHTML = rx.length ? rx.map(rxCard).join('') : PC.empty('doc', 'Belum ada resep', '');
  }, OWN);

  /* ------------------------- Konsultasi chat ------------------------- */
  /** Slot waktu konsultasi terjadwal: 07:00–21:30 tiap 30 menit, maks. 7 hari. */
  const consultSlots = date => {
    const out = [], now = Date.now() + 15 * 60000;
    for (let h = 7; h < 22; h++) for (const m of [0, 30]) {
      const t = new Date(date + 'T' + String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':00');
      if (t.getTime() > now) out.push([t.toISOString(), String(h).padStart(2, '0') + '.' + String(m).padStart(2, '0')]);
    }
    return out;
  };

  route('/consult/new', async (p, q) => {
    PC.render({ title: 'Chat dokter hewan', back: true, noNav: true, html: `<div class="page" id="cv">${PC.skeleton(3)}</div>` });
    const pets = await myPets();
    if (!pets.length) { $('#cv').innerHTML = PC.empty('paw', 'Tambahkan hewan dulu', 'Dokter perlu tahu siapa pasiennya.', '<a class="btn" href="#/pets/new">Tambah hewan</a>'); return; }
    const cats = ['umum', 'kucing', 'anjing', 'kulit', 'eksotik', 'gigi', 'perilaku'];
    const opts = await api('consult.options', {}, { silent: true }).catch(() => ({ anyPrice: 50000, onlineCount: 0, dispatchSeconds: 30 }));
    let state = { petId: q.pet || pets[0].id, cat: 'umum', vet: q.vet || 'any', when: 'now', date: PC.today(), slot: '' };
    const draw = async () => {
      const pet = pets.find(x => x.id === state.petId) || pets[0];
      const vargs = { category: state.cat === 'umum' ? '' : state.cat, species: pet.species, includeOffline: state.when === 'later' };
      const vets = PC.multi ? await PC.apiAll('consult.vets', vargs, PC.state.shards.map(s => s.code)) : await api('consult.vets', vargs);
      if (state.vet !== 'any' && !vets.some(v => v.id === state.vet)) state.vet = 'any';
      const days = Array.from({ length: 7 }, (_, i) => PC.today(i));
      const slots = consultSlots(state.date);
      if (state.when === 'later' && !slots.some(s => s[0] === state.slot)) state.slot = slots[0] ? slots[0][0] : '';
      $('#cv').innerHTML = `
        <div class="step"><i>1</i>Untuk siapa?</div><div class="chips">${pets.map(x => `<button class="chip ${x.id === state.petId ? 'on' : ''}" data-pet="${x.id}">${esc(x.name)}</button>`).join('')}</div>
        <div class="step"><i>2</i>Ceritakan keluhannya</div><textarea class="input" id="complaint" placeholder="mis. Muntah 3x sejak pagi, tidak mau makan, masih minum…">${esc(PC.LS.get('complaint', ''))}</textarea>
        <label class="field mt"><span>Foto/video gejala (opsional)</span><input class="input" type="file" id="cfile" accept="image/*"></label>
        <div class="step"><i>3</i>Kapan?</div>
        <div class="seg wide"><label><input type="radio" name="when" value="now" ${state.when === 'now' ? 'checked' : ''}><span>${icon('bolt', 16)} Sekarang</span></label><label><input type="radio" name="when" value="later" ${state.when === 'later' ? 'checked' : ''}><span>${icon('cal', 16)} Jadwalkan</span></label></div>
        ${state.when === 'later' ? `<div class="hscroll mt">${days.map(d => `<button class="chip ${d === state.date ? 'on' : ''}" data-day="${d}">${d === PC.today() ? 'Hari ini' : PC.date(d).replace(/ \d{4}$/, '')}</button>`).join('')}</div>
          <div class="slotgrid mt">${slots.length ? slots.map(s => `<button class="slot ${s[0] === state.slot ? 'on' : ''}" data-slot="${s[0]}">${s[1]}</button>`).join('') : '<p class="small muted">Tidak ada slot tersisa hari ini, pilih hari lain.</p>'}</div>` : ''}
        <div class="step"><i>4</i>Pilih dokter</div><div class="chips mb">${cats.map(c => `<button class="chip ${c === state.cat ? 'on' : ''}" data-cat="${c}">${c[0].toUpperCase() + c.slice(1)}</button>`).join('')}</div>
        <label class="card row click vetopt any ${state.vet === 'any' ? 'on' : ''}"><input type="radio" name="vet" value="any" ${state.vet === 'any' ? 'checked' : ''}><span class="anyic">${icon('bolt', 22)}</span><div class="grow"><b class="small">Dokter mana saja yang tersedia</b><p class="tiny muted">Ditawarkan ke semua dokter ${state.when === 'now' ? 'online' : 'yang aktif pada slotmu'} — siapa cepat dia yang melayani. ${opts.onlineCount ? `<b style="color:var(--ok)">${opts.onlineCount} online</b>` : ''}</p></div><div class="center"><p class="small bold">${rp(opts.anyPrice)}</p><p class="tiny muted">tercepat</p></div></label>
        ${vets.map(v => `<label class="card row click vetopt ${state.vet === v.id ? 'on' : ''}"><input type="radio" name="vet" value="${v.id}" ${state.vet === v.id ? 'checked' : ''}>${PC.avatar(v.name, v.photo)}<div class="grow"><b class="small">${esc(v.name)}</b><p class="tiny muted ellipsis">${esc((v.specialties || []).join(', ') || 'Umum')}${PC.multi ? ' · ' + esc(v.city || '') : ''}</p><p class="tiny">${PC.stars(v.rating, v.ratingCount)}</p></div><div class="center"><span class="dot ${PC.bool(v.online) ? '' : 'off'}"></span><p class="small bold">${rp(v.chatPrice)}</p></div></label>`).join('')}
        <div class="notice info mt"><div class="tiny">${icon('bolt', 14)} Jika dokter pilihanmu tidak merespons dalam <b>${opts.dispatchSeconds || 30} detik</b>${state.when === 'later' ? ' saat jadwal tiba' : ''}, konsultasi otomatis ditawarkan ke semua dokter lain yang tersedia. Dokter pertama yang menerima akan melayanimu; harga tidak berubah.</div></div>
        <div class="card flat mt"><div class="row"><input class="input" id="voucher" placeholder="Kode voucher (mis. PAWBARU)"><button class="btn line sm" id="cv-check">Pakai</button></div><p class="tiny mt" id="vmsg"></p>
        ${Number(PC.state.user.points) > 0 ? `<label class="check mt"><input type="checkbox" id="usepts"><span class="small">Pakai ${Number(PC.state.user.points).toLocaleString('id-ID')} poin</span></label>` : ''}
        <label class="check"><input type="checkbox" id="consent" checked><span class="small">Saya setuju dokter yang melayani melihat rekam medis hewan ini selama konsultasi.</span></label></div>
        <p class="tiny muted mt">${PC.state.settings.followupDays || 3} hari konsultasi lanjutan gratis. Jika tidak ada dokter yang menerima, dana bisa dikembalikan. Untuk kondisi darurat, segera ke <a href="#/emergency">klinik 24 jam</a>.</p>
        <div style="height:80px"></div>
        <div class="sticky-cta"><div><div class="grow"><p class="tiny muted" id="whenlbl">Total</p><b id="tot">-</b></div><button class="btn" id="go" style="flex:1">${state.when === 'later' ? 'Bayar & jadwalkan' : 'Bayar & mulai chat'}</button></div></div>`;
      const keep = () => PC.LS.set('complaint', $('#complaint').value);
      const price = () => state.vet === 'any' ? Number(opts.anyPrice) : Number((vets.find(x => x.id === state.vet) || {}).chatPrice || 0);
      const upd = () => { const disc = Number($('#voucher').dataset.amount || 0); $('#tot').innerHTML = price() ? (disc ? `<span class="strike small">${rp(price())}</span> ` : '') + rp(Math.max(0, price() - disc)) : '-'; $('#whenlbl').textContent = state.when === 'later' && state.slot ? 'Total · ' + PC.datetime(state.slot) : 'Total'; };
      $$('[data-pet]').forEach(b => b.onclick = () => { state.petId = b.dataset.pet; keep(); draw(); });
      $$('[data-cat]').forEach(b => b.onclick = () => { state.cat = b.dataset.cat; keep(); draw(); });
      $$('[data-day]').forEach(b => b.onclick = () => { state.date = b.dataset.day; keep(); draw(); });
      $$('[data-slot]').forEach(b => b.onclick = () => { state.slot = b.dataset.slot; $$('[data-slot]').forEach(x => x.classList.toggle('on', x === b)); upd(); });
      $$('input[name=when]').forEach(r => r.onchange = () => { state.when = r.value; keep(); draw(); });
      $$('input[name=vet]').forEach(r => r.onchange = () => { state.vet = r.value; $$('.vetopt').forEach(l => l.classList.toggle('on', l.contains(r))); $('#voucher').dataset.amount = 0; $('#vmsg').textContent = ''; upd(); });
      $('#cv-check').onclick = async () => { try { const v = await api('vouchers.check', { code: $('#voucher').value, amount: price(), category: 'consult_chat' }, { shard: state.vet === 'any' ? '' : PC.shardOf(state.vet) }); $('#voucher').dataset.amount = v.amount; $('#vmsg').innerHTML = `<span style="color:var(--ok)">Hemat ${rp(v.amount)}</span>`; upd(); } catch (e) { $('#voucher').dataset.amount = 0; $('#vmsg').textContent = ''; upd(); } };
      upd();
      $('#go').onclick = e => PC.busy(e.target, async () => {
        if ($('#complaint').value.trim().length < 10) return PC.toast('Ceritakan keluhan lebih detail (min. 10 karakter)');
        if (state.when === 'later' && !state.slot) return PC.toast('Pilih jam konsultasi');
        const vet = state.vet === 'any' ? '' : state.vet;
        let fileId = '';
        if ($('#cfile').files[0]) fileId = (await PC.upload($('#cfile').files[0], true, 'pet', state.petId, PC.shardOf(vet))).id;
        const r = await api('consult.create', { partnerId: vet, petId: state.petId, complaint: $('#complaint').value, category: state.cat, scheduledAt: state.when === 'later' ? state.slot : '', voucherCode: $('#voucher').dataset.amount ? $('#voucher').value : '', usePoints: $('#usepts') ? $('#usepts').checked : false, consent: $('#consent').checked, fileId });
        PC.LS.del('complaint');
        PC.goPay(r.payment);
      });
    };
    draw();
  }, OWN);

  /** Ruang chat (dipakai pemilik & dokter). */
  PC.chatRoom = async function (id, isVet) {
    const c = await api('consult.get', { id });
    const me = PC.state.user.id;
    const other = isVet ? c.ownerName + ' · ' + c.petName : c.vetName;
    PC.render({
      title: other, back: isVet ? '#/p/consults' : '#/activity?t=chat', noNav: true,
      actions: `<span id="timer" class="badge"></span><button class="linkbtn" id="video" title="Video call" style="margin-left:6px">${icon('video')}</button>${isVet ? `<button class="linkbtn" id="pinfo" style="margin-left:8px">${icon('doc')}</button>` : ''}`,
      html: `<div class="page" style="padding-bottom:0"><div class="card flat small"><b>${esc(c.petName)}</b> (${esc(c.petSpecies)}) — ${esc(c.complaint)}</div><div id="banner"></div></div><div class="chat" id="msgs"></div>
        <div class="composer" id="comp"><div><label class="btn line sm" style="cursor:pointer">${icon('file', 18)}<input type="file" id="att" accept="image/*" hidden></label><input class="input" id="txt" placeholder="Tulis pesan…" autocomplete="off"><button class="btn" id="snd" aria-label="Kirim">${icon('send', 18)}</button></div></div>`
    });
    let last = '', status = c.status, timer = null, seen = {};
    const draw = (msgs) => {
      const box = $('#msgs'); if (!box) return;
      msgs.forEach(m => {
        if (seen[m.id]) return; seen[m.id] = 1;
        const cls = m.senderId === 'system' ? 'sys' : m.senderId === me ? 'me' : 'them';
        const div = document.createElement('div');
        div.className = 'msg ' + cls;
        div.innerHTML = `${esc(m.text)}${m.fileId ? `<br><button class="linkbtn small" data-file="${m.fileId}" style="color:inherit;text-decoration:underline">Lihat lampiran</button>` : ''}<time>${PC.time(m.createdAt)}</time>`;
        box.appendChild(div);
        last = m.createdAt > last ? m.createdAt : last;
      });
      $$('[data-file]', box).forEach(b => b.onclick = () => openFile(b.dataset.file));
      if (msgs.length) window.scrollTo(0, document.body.scrollHeight);
    };
    let offerEnd = 0, cdTimer = null;
    PC.onLeave(() => clearInterval(cdTimer));
    const setOffer = secs => { if (secs === null || secs === undefined) { offerEnd = 0; return; } offerEnd = Date.now() + secs * 1000; };
    /** Tahap pencarian dokter: terjadwal → tawaran ke dokter pilihan (30 dtk) → terbuka untuk semua dokter. */
    const waitingBanner = () => {
      const mine = isVet && c.requestedPartnerId && PC.state.user.partner && c.requestedPartnerId === PC.state.user.partner.id;
      const total = c.dispatchSeconds || 30;
      if (c.stage === 'scheduled') return `<div class="notice info mt">${icon('cal', 18)}<div><b>Terjadwal ${PC.datetime(c.scheduledAt)}</b><p class="small mt">${isVet ? 'Tawaran aktif saat jadwal tiba.' : (c.requestedName ? esc(c.requestedName) + ' akan ditawari saat jadwal tiba. Bila tidak merespons ' + total + ' detik, dokter lain yang tersedia bisa mengambil alih.' : 'Dokter yang tersedia akan ditawari saat jadwal tiba.')}</p></div></div>`;
      if (isVet) {
        if (c.stage === 'offered' && mine) return `<div class="dispatch vet mt"><div class="ring" style="--p:1"><b id="cdn">${total}</b><span>detik</span></div><div class="grow"><b>Pasien memilih Anda</b><p class="small muted">Terima sebelum waktu habis, atau konsultasi ditawarkan ke dokter lain.</p><div class="grid2 mt"><button class="btn" id="acc">Terima</button><button class="btn line" id="dec">Tolak</button></div></div></div>`;
        return `<div class="dispatch vet open mt"><span class="pulse">${icon('bolt', 22)}</span><div class="grow"><b>Konsultasi terbuka</b><p class="small muted">${c.requestedName ? esc(c.requestedName) + ' tidak merespons. ' : ''}Dokter pertama yang mengambil akan melayani.</p><button class="btn block mt" id="acc">Ambil konsultasi</button></div></div>`;
      }
      if (c.stage === 'offered') return `<div class="dispatch mt"><div class="ring" style="--p:1"><b id="cdn">${total}</b><span>detik</span></div><div class="grow"><b>Menunggu ${esc(c.requestedName || c.vetName)} merespons…</b><p class="small muted">Jika tidak merespons, kami tawarkan ke semua dokter lain yang tersedia. Kamu bisa menambah info di bawah.</p></div></div>`;
      return `<div class="dispatch mt"><span class="pulse">${icon('search', 22)}</span><div class="grow"><b>Mencari dokter yang tersedia…</b><p class="small muted">${c.requestedName ? esc(c.requestedName) + ' belum merespons. ' : ''}Konsultasi sudah ditawarkan ke semua dokter online. Biasanya kurang dari 2 menit.</p>${c.canRefund ? '<button class="linkbtn small mt" id="rf">Belum ada dokter? Ajukan refund</button>' : ''}</div></div>`;
    };
    const runCountdown = () => {
      clearInterval(cdTimer);
      if (!offerEnd) return;
      const total = (c.dispatchSeconds || 30) * 1000;
      const tick = () => {
        const left = Math.max(0, offerEnd - Date.now());
        const el = $('#cdn'); if (el) { el.textContent = Math.ceil(left / 1000); el.parentNode.style.setProperty('--p', (left / total).toFixed(3)); }
        if (left <= 0) { clearInterval(cdTimer); clearTimeout(timer); poll(); }
      };
      tick(); cdTimer = setInterval(tick, 250);
    };
    const setBanner = (st, mins, room) => {
      status = st;
      $('#timer').textContent = st === 'active' && mins !== null ? mins + ' mnt' : '';
      $('#video').classList.toggle('hidden', !(st === 'active' && room));
      $('#video').onclick = () => window.open('https://meet.jit.si/' + room, '_blank');
      const comp = $('#comp');
      let b = '';
      if (st === 'waiting') b = waitingBanner();
      if (st === 'active' && isVet) b = `<button class="btn ghost block mt" id="fin">Akhiri & tulis ringkasan</button>`;
      if (st === 'done') {
        b = `<div class="notice info mt">Sesi selesai. ${c.summary ? 'Ringkasan: ' + esc(c.summary) : ''}</div>`;
        if (!isVet) b += `<div class="grid2 mt">${c.outcome === 'referral' && c.referralPartnerId ? `<a class="btn" href="#/partner/${c.referralPartnerId}">Buat janji rujukan</a>` : ''}${c.outcome === 'prescription' ? `<a class="btn" href="#/prescriptions">Tebus resep</a>` : ''}${c.canFollowup ? `<button class="btn ghost" id="fu">Konsultasi lanjutan gratis</button>` : ''}${!c.reviewed ? `<button class="btn line" id="rv">Beri ulasan</button>` : ''}</div>`;
      }
      if (['refund_requested', 'refunded', 'expired'].indexOf(st) >= 0) b = `<div class="notice mt">${PC.badge(st)}</div>`;
      $('#banner').innerHTML = b;
      comp.classList.toggle('hidden', !(st === 'active' || (st === 'waiting' && !isVet)));
      if ($('#acc')) $('#acc').onclick = e => PC.busy(e.target, async () => {
        try { await api('consult.accept', { id }, { silent: true }); } catch (err) { PC.toast(err.message || 'Gagal', 'bad'); if (/diambil|akses/.test(err.message || '')) { location.hash = '#/p/consults'; return; } }
        Object.assign(c, await api('consult.get', { id }, { silent: true })); clearTimeout(timer); poll();
      });
      if ($('#dec')) $('#dec').onclick = e => PC.busy(e.target, async () => { await api('consult.decline', { id }); PC.toast('Ditawarkan ke dokter lain'); location.hash = '#/p/consults'; });
      if (st === 'waiting') runCountdown();
      if ($('#rf')) $('#rf').onclick = async () => { if (await PC.confirm('Ajukan refund?', 'Dana dikembalikan setelah diverifikasi admin.', 'Ajukan')) { await api('consult.requestRefund', { id }); location.reload(); } };
      if ($('#fu')) $('#fu').onclick = () => PC.modal('Konsultasi lanjutan', `<textarea class="input" id="fuc" placeholder="Bagaimana kondisinya sekarang?"></textarea><button class="btn block mt" id="fus">Kirim</button>`, m => { m.querySelector('#fus').onclick = e => PC.busy(e.target, async () => { const n = await api('consult.followup', { id, complaint: m.querySelector('#fuc').value }); PC.closeModal(); location.hash = '#/consult/' + n.id; }); });
      if ($('#rv')) $('#rv').onclick = () => PC.reviewModal('consult', id);
      if ($('#fin')) $('#fin').onclick = () => PC.finishConsultModal(c);
    };
    async function poll() {
      try {
        const r = await api('consult.messages', { id, since: last }, { silent: true });
        draw(r.messages);
        const stageChanged = r.stage !== c.stage;
        if (r.status !== status || stageChanged) { Object.assign(c, await api('consult.get', { id }, { silent: true })); if (!isVet && r.status === 'active' && $('.topbar h1')) $('.topbar h1').textContent = c.vetName; }
        setOffer(r.offerSecondsLeft);
        setBanner(r.status, r.minutesLeft, r.videoRoom);
      } catch (e) { }
      if (['waiting', 'active'].indexOf(status) >= 0) timer = setTimeout(poll, status === 'waiting' ? 2500 : 4000);
    }
    PC.onLeave(() => clearTimeout(timer));
    const send = async () => {
      const t = $('#txt').value.trim();
      if (!t) return;
      $('#txt').value = '';
      try { await api('consult.send', { id, text: t }); } catch (e) { $('#txt').value = t; }
      clearTimeout(timer); poll();
    };
    $('#snd').onclick = send;
    $('#txt').onkeydown = e => { if (e.key === 'Enter') send(); };
    $('#att').onchange = async () => { const f = $('#att').files[0]; if (!f) return; const up = await PC.upload(f, true, 'pet', c.petId, PC.shardOf(id)); await api('consult.send', { id, text: '(foto)', fileId: up.id }); poll(); };
    if (isVet && $('#pinfo')) $('#pinfo').onclick = () => PC.modal('Riwayat ' + c.petName, `<dl class="kv"><dt>Spesies</dt><dd>${esc(c.pet.species)} ${esc(c.pet.breed || '')}</dd><dt>Umur</dt><dd>${esc(c.pet.birthDate ? PC.date(c.pet.birthDate) : '-')}</dd><dt>Berat</dt><dd>${esc(c.pet.weightKg || '-')} kg</dd><dt>Alergi</dt><dd>${esc(c.pet.allergies || '-')}</dd><dt>Kronis</dt><dd>${esc(c.pet.chronic || '-')}</dd></dl><h3 class="mt2 mb">Kunjungan terakhir</h3>${c.history.map(recordCard).join('') || '<p class="muted small">Belum ada.</p>'}<h3 class="mt2 mb">Vaksin</h3>${c.vaccines.map(v => `<p class="small">${esc(v.name)} · ${PC.date(v.date)}</p>`).join('') || '<p class="muted small">Belum ada.</p>'}`);
    setOffer(c.offerSecondsLeft);
    setBanner(c.status, c.minutesLeft, c.videoRoom);
    poll();
  };

  async function openFile(id) {
    try {
      const f = await api('files.get', { id });
      const url = `data:${f.mime};base64,${f.base64}`;
      PC.modal(f.name, f.mime.indexOf('image') === 0 ? `<img src="${url}" style="border-radius:12px">` : `<a class="btn block" download="${esc(f.name)}" href="${url}">Unduh ${esc(f.name)}</a>`);
    } catch (e) { }
  }
  PC.openFile = openFile;

  route('/consult/:id', p => PC.chatRoom(p.id, false), OWN);

  PC.reviewModal = (refType, refId) => {
    PC.modal('Beri ulasan', `<div class="row" id="st" style="font-size:34px;justify-content:center;gap:6px">${[1, 2, 3, 4, 5].map(i => `<button class="linkbtn" data-s="${i}" style="font-size:34px;color:#ddd">★</button>`).join('')}</div><textarea class="input mt" id="rc" placeholder="Ceritakan pengalamanmu (opsional)"></textarea><button class="btn block mt" id="rs">Kirim ulasan</button>`, m => {
      let s = 0;
      $$('[data-s]', m).forEach(b => b.onclick = () => { s = Number(b.dataset.s); $$('[data-s]', m).forEach(x => x.style.color = Number(x.dataset.s) <= s ? '#f5a623' : '#ddd'); });
      m.querySelector('#rs').onclick = e => PC.busy(e.target, async () => { if (!s) return PC.toast('Pilih bintang'); await api('reviews.create', { refType, refId, rating: s, comment: m.querySelector('#rc').value }); PC.closeModal(); PC.toast('Terima kasih atas ulasanmu!', 'ok'); });
    });
  };

  /* --------------------------- Cari & booking --------------------------- */
  route('/booking', async (p, q) => {
    const cats = [['', 'Semua'], ['clinic', 'Klinik'], ['vaccine', 'Vaksin'], ['homevisit', 'Home visit'], ['grooming', 'Grooming'], ['hotel', 'Pet hotel'], ['lab', 'Lab']];
    const cat = q.type === 'lab' ? 'lab' : (q.category || '');
    PC.render({
      title: cat ? (PC.CAT[cat] || 'Cari') : 'Cari layanan', back: true, nav: 'home', html: `<div class="page">
      <div class="row mb"><input class="input" id="qq" placeholder="Cari nama, kota, keahlian…" value="${esc(q.q || '')}">${PC.multi ? `<button class="chip" id="citysw2" style="white-space:nowrap">${icon('pin', 14)} ${esc(PC.shardCity(PC.browseShard()))}</button><input type="hidden" id="city" value="">` : (PC.regions() ? `<select class="input" id="city" style="max-width:140px"><option value="">Semua ${esc(PC.cfg.REGION_NAME || 'wilayah')}</option>${PC.regions().map(r => `<option ${r === (q.city || '') ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select>` : `<input class="input" id="city" style="max-width:120px" placeholder="Kota" value="${esc(q.city !== undefined ? q.city : (PC.state.user.city || ''))}">`)}</div>
      <div class="chips mb">${cats.map(c => `<a class="chip ${c[0] === cat ? 'on' : ''}" href="#/booking?category=${c[0]}${q.pet ? '&pet=' + q.pet : ''}">${c[1]}</a>`).join('')}<button class="chip" id="near">${icon('pin', 14)} Terdekat</button></div>
      <div id="res">${PC.skeleton(3)}</div></div>`
    });
    let geo = null;
    const load = async () => {
      const args = { q: $('#qq').value, city: $('#city').value, limit: 50 };
      if (cat === 'lab') args.type = 'lab'; else if (cat) args.category = cat;
      if (geo) { args.lat = geo.lat; args.lng = geo.lng; args.city = ''; }
      const r = await api('partners.search', args);
      $('#res').innerHTML = r.items.length ? r.items.map(x => partnerRow(x, `#/partner/${x.id}${cat ? '?category=' + cat : ''}${q.pet ? (cat ? '&' : '?') + 'pet=' + q.pet : ''}`)).join('') : PC.empty('search', 'Tidak ditemukan', 'Coba kata kunci atau kota lain.');
    };
    let t; $('#qq').oninput = $('#city').oninput = $('#city').onchange = () => { clearTimeout(t); t = setTimeout(load, 300); };
    if ($('#citysw2')) $('#citysw2').onclick = () => PC.modal('Cari di kota', PC.state.shards.map(s => `<button class="btn ${s.code === PC.browseShard() ? '' : 'line'} block mb" data-c="${s.code}">${esc(s.city)}</button>`).join(''), m => $$('[data-c]', m).forEach(b => b.onclick = () => { PC.setBrowseShard(b.dataset.c); PC.closeModal(); location.reload(); }));
    $('#near').onclick = () => navigator.geolocation ? navigator.geolocation.getCurrentPosition(pos => { geo = { lat: pos.coords.latitude, lng: pos.coords.longitude }; $('#near').classList.add('on'); load(); }, () => PC.toast('Izin lokasi ditolak')) : PC.toast('Lokasi tidak didukung');
    load();
  }, OWN);

  route('/partner/:id', async (p, q) => {
    PC.render({ title: 'Detail', back: true, nav: 'home', html: `<div id="pd">${PC.skeleton(4)}</div>` });
    const d = await api('partners.get', { id: p.id });
    const x = d.partner;
    const services = d.services.filter(s => !q.category || s.category === q.category || q.category === 'lab');
    $('#pd').innerHTML = `<div class="card" style="border-radius:0"><div class="row">${PC.avatar(x.name, x.photo, 'lg sq')}<div class="grow"><h2>${esc(x.name)}</h2><p class="small muted">${esc(PC.PTYPE[x.type])} · ${esc(x.city)}</p><p class="small">${PC.stars(x.rating, x.ratingCount)}</p></div></div>
      ${x.bio ? `<p class="small mt">${esc(x.bio)}</p>` : ''}<p class="small muted mt">${icon('pin', 14)} ${esc(x.address || '')}</p>
      <div class="row wrap mt">${PC.bool(x.open24h) ? '<span class="badge bad">Buka 24 jam</span>' : ''}${PC.bool(x.homeVisit) ? '<span class="badge">Home visit</span>' : ''}${(x.specialties || []).map(s => `<span class="badge gray">${esc(s)}</span>`).join('')}</div>
      ${Number(x.chatPrice) > 0 && (x.type === 'vet' || x.type === 'clinic') ? `<a class="btn ghost block mt" href="#/consult/new?vet=${x.id}">${icon('chat', 18)} Chat dokter · ${rp(x.chatPrice)} ${PC.bool(x.online) ? '' : '(offline)'}</a>` : ''}</div>
      <div class="page">
      ${x.type === 'lab' ? `<div class="section-head"><h3>Pilih pemeriksaan</h3></div><form id="labf">${d.services.map(s => `<label class="card row" style="cursor:pointer"><input type="checkbox" value="${s.id}" data-price="${s.price}" style="width:18px;height:18px;accent-color:var(--brand)"><div class="grow"><b class="small">${esc(s.name)}</b><p class="tiny muted">${esc(s.description || '')}</p></div><b class="small">${rp(s.price)}</b></label>`).join('')}<div id="labpet" class="mt"></div><button class="btn block mt" type="submit">Pesan pemeriksaan</button></form>`
        : `<div class="section-head"><h3>Layanan</h3></div>${services.map(s => `<a class="card click row" href="#/book/${x.id}/${s.id}${q.pet ? '?pet=' + q.pet : ''}" style="color:inherit"><div class="grow"><span class="badge gray">${esc(PC.CAT[s.category] || s.category)}</span><b class="small" style="display:block;margin-top:4px">${esc(s.name)}</b><p class="tiny muted">${esc(s.description || '')}${s.durationMin && s.durationMin < 1440 ? ' · ' + s.durationMin + ' menit' : ''}</p></div><div class="center"><b class="small">${s.sizePricing ? 'mulai ' + rp(Math.min(...Object.values(s.sizePricing).map(Number))) : rp(s.price)}</b><p class="tiny" style="color:var(--brand)">Pilih</p></div></a>`).join('') || '<p class="muted small">Belum ada layanan.</p>'}`}
      ${d.products.length ? `<div class="section"><div class="section-head"><h3>Produk</h3><a href="#/shop?partner=${x.id}">Lihat semua</a></div><div class="hscroll">${d.products.slice(0, 8).map(productCard).join('')}</div></div>` : ''}
      ${d.events.length ? `<div class="section"><div class="section-head"><h3>Event</h3></div>${d.events.map(eventCard).join('')}</div>` : ''}
      <div class="section"><div class="section-head"><h3>Ulasan</h3></div>${d.reviews.length ? `<div class="card">${d.reviews.map(r => `<div class="list-item" style="display:block"><div class="row between"><b class="small">${esc(r.userName)}</b><span class="star small">${'★'.repeat(Number(r.rating))}</span></div>${r.comment ? `<p class="small mt">${esc(r.comment)}</p>` : ''}<p class="tiny muted">${PC.date(r.createdAt)}</p></div>`).join('')}</div>` : '<p class="muted small">Belum ada ulasan.</p>'}</div></div>`;
    bindProductButtons();
    bindEventButtons();
    if ($('#labf')) {
      const pets = await myPets();
      $('#labpet').innerHTML = PC.fields([{ name: 'petId', label: 'Untuk hewan', type: 'select', options: pets.map(pp => [pp.id, pp.name]) }]);
      $('#labf').onsubmit = e => {
        e.preventDefault();
        const ids = $$('#labf input[type=checkbox]:checked').map(i => i.value);
        if (!ids.length) return PC.toast('Pilih minimal satu pemeriksaan');
        PC.busy($('#labf .btn'), async () => { const r = await api('lab.create', { partnerId: x.id, petId: $('#labf [name=petId]').value, serviceIds: ids }); PC.goPay(r.payment); });
      };
    }
  }, OWN);

  /** Layar jadwal: pilih tanggal → sesi → hewan (pola Sobat Bunda). */
  route('/book/:pid/:sid', async (p, q) => {
    PC.render({ title: 'Jadwal', back: true, noNav: true, html: `<div id="bk">${PC.skeleton(4)}</div>` });
    const [d, pets, scheds] = await Promise.all([api('partners.get', { id: p.pid }), myPets(), api('schedules.list', { partnerId: p.pid, serviceId: p.sid, days: 14 })]);
    const svc = d.services.find(s => s.id === p.sid);
    if (!svc) { $('#bk').innerHTML = PC.empty('cal', 'Layanan tidak tersedia', ''); return; }
    if (!pets.length) { $('#bk').innerHTML = PC.empty('paw', 'Tambahkan hewan dulu', '', '<a class="btn" href="#/pets/new">Tambah hewan</a>'); return; }
    const dates = Array.from({ length: 14 }, (_, i) => PC.today(i));
    const byDate = {}; scheds.forEach(s => { (byDate[s.date] = byDate[s.date] || []).push(s); });
    let st = { date: dates.find(dt => (byDate[dt] || []).some(s => s.remaining > 0 && !s.past)) || dates[0], slot: null, pet: q.pet || (pets.length === 1 ? pets[0].id : '') };
    const fee = Number(PC.state.settings.bookingFee || 0);
    const priceFor = petId => { const pet = pets.find(x => x.id === petId); if (!svc.sizePricing || !pet) return Number(svc.price); const w = Number(pet.weightKg) || 0; const size = w <= 0 ? 'M' : w < 5 ? 'S' : w < 15 ? 'M' : 'L'; return Number(svc.sizePricing[size] !== undefined ? svc.sizePricing[size] : svc.price); };
    const draw = () => {
      const day = (byDate[st.date] || []);
      $('#bk').innerHTML = `<div class="card" style="border-radius:0"><div class="row">${PC.avatar(d.partner.name, d.partner.photo, 'sq')}<div class="grow"><span class="tiny muted">${esc(PC.CAT[svc.category])}</span><b style="display:block">${esc(svc.name)}</b><p class="small muted">${esc(d.partner.name)}</p></div></div></div>
      <div class="page">
        <div class="step"><i>1</i>Pilih tanggal</div>
        <div class="datestrip">${dates.map(dt => { const x = new Date(dt + 'T00:00:00'); const has = (byDate[dt] || []).some(s => s.remaining > 0 && !s.past); return `<button class="dateb ${dt === st.date ? 'on' : ''} ${has ? '' : 'off'}" data-d="${dt}" ${has ? '' : 'disabled'}><small>${PC.BULAN[x.getMonth()]}</small><b>${x.getDate()}</b><small>${PC.HARI[x.getDay()]}</small></button>`; }).join('')}</div>
        <div class="step"><i>2</i>Pilih sesi yang tersedia</div>
        <div class="stack">${day.length ? day.map(s => { const full = s.remaining <= 0 || s.past; return `<div class="session ${st.slot === s.id ? 'on' : ''} ${full ? 'full' : ''}" data-s="${full ? '' : s.id}"><div><b>${esc(s.start)} – ${esc(s.end)}</b><p class="tiny muted">${esc(s.location || '')}</p></div><div class="center">${full ? `<span class="badge gray">${s.past ? 'Selesai' : 'Penuh'}</span>` : `<span class="badge ok">${s.remaining} kuota</span>`}</div></div>`; }).join('') : '<p class="muted small">Tidak ada sesi di tanggal ini.</p>'}</div>
        <div class="step"><i>3</i>Buat reservasi untuk</div>
        <div class="chips">${pets.map(x => `<button class="chip ${x.id === st.pet ? 'on' : ''}" data-p="${x.id}">${esc(x.name)}</button>`).join('')}<a class="chip" href="#/pets/new">+ Hewan</a></div>
        ${svc.category === 'homevisit' || (svc.category === 'grooming' && PC.bool(d.partner.homeVisit)) ? `<label class="field mt"><span>Alamat kunjungan ${svc.category === 'homevisit' ? '*' : '(isi jika minta panggilan ke rumah)'}</span><textarea class="input" id="addr">${esc(PC.state.user.address || '')}</textarea></label>` : ''}
        <label class="field mt"><span>Catatan untuk ${esc(d.partner.name)}</span><input class="input" id="notes" placeholder="mis. keluhan singkat, permintaan khusus"></label>
        <div class="card flat"><div class="row"><input class="input" id="voucher" placeholder="Kode voucher"><button class="btn line sm" id="vchk">Pakai</button></div><p class="tiny mt" id="vmsg"></p>
        ${Number(PC.state.user.points) > 0 ? `<label class="check mt"><input type="checkbox" id="usepts"><span class="small">Pakai ${Number(PC.state.user.points).toLocaleString('id-ID')} poin</span></label>` : ''}
        <label class="check"><input type="checkbox" id="consent" checked><span class="small">Saya setuju ${esc(d.partner.name)} melihat & menambah rekam medis hewan ini.</span></label></div>
        <div class="card flat mt small"><div class="row between"><span>Harga layanan</span><b id="pr">-</b></div><div class="row between"><span>Biaya layanan aplikasi</span><b>${rp(fee)}</b></div><div class="row between" id="drow" style="color:var(--ok)"></div></div>
        <div style="height:90px"></div></div>
        <div class="sticky-cta"><div><div class="grow"><p class="tiny muted" id="sum">${st.slot ? '' : 'Sesi belum dipilih'}</p><b id="tot"></b></div><button class="btn" id="go" style="flex:1" ${st.slot && st.pet ? '' : 'disabled'}>Lanjutkan</button></div></div>`;
      const price = st.pet ? priceFor(st.pet) : 0;
      const disc = Number($('#voucher').dataset.amount || 0);
      $('#pr').textContent = st.pet ? rp(price) : '-';
      $('#drow').innerHTML = disc ? `<span>Diskon voucher</span><b>-${rp(disc)}</b>` : '';
      const s = scheds.find(x => x.id === st.slot);
      if (s) $('#sum').textContent = PC.date(s.date) + ', ' + s.start;
      $('#tot').textContent = st.pet ? rp(Math.max(0, price - disc) + fee) : '';
      $$('[data-d]').forEach(b => b.onclick = () => { st.date = b.dataset.d; st.slot = null; draw(); });
      $$('[data-s]').forEach(b => b.onclick = () => { if (b.dataset.s) { st.slot = b.dataset.s; draw(); } });
      $$('[data-p]').forEach(b => b.onclick = () => { st.pet = b.dataset.p; $('#voucher').dataset.amount = 0; draw(); });
      $('#vchk').onclick = async () => { if (!st.pet) return PC.toast('Pilih hewan dulu'); try { const v = await api('vouchers.check', { code: $('#voucher').value, amount: price, category: svc.category }, { shard: PC.shardOf(p.pid) }); const code = $('#voucher').value; draw(); $('#voucher').value = code; $('#voucher').dataset.amount = v.amount; $('#vmsg').innerHTML = `<span style="color:var(--ok)">Hemat ${rp(v.amount)}</span>`; $('#drow').innerHTML = `<span>Diskon voucher</span><b>-${rp(v.amount)}</b>`; $('#tot').textContent = rp(Math.max(0, price - v.amount) + fee); } catch (e) { } };
      $('#go').onclick = e => PC.busy(e.target, async () => {
        const r = await api('bookings.create', { partnerId: p.pid, serviceId: p.sid, scheduleId: st.slot, petId: st.pet, address: $('#addr') ? $('#addr').value : '', notes: $('#notes').value, voucherCode: Number($('#voucher').dataset.amount) ? $('#voucher').value : '', usePoints: $('#usepts') ? $('#usepts').checked : false, consent: $('#consent').checked });
        PC.goPay(r.payment);
      });
    };
    draw();
  }, OWN);

  /* ------------------------------ Toko ------------------------------ */
  function productCard(x) {
    return `<div class="card" style="width:160px;display:flex;flex-direction:column"><div class="avatar sq" style="width:100%;height:100px;border-radius:10px">${x.photo ? `<img src="${esc(x.photo)}" style="width:100%;height:100%;object-fit:cover">` : icon('bag', 34)}</div><b class="small mt" style="display:block;min-height:38px">${esc(x.name)}</b><p class="tiny muted ellipsis">${esc(x.partnerName || '')}</p>${PC.bool(x.requiresRx) ? '<span class="badge warn">Perlu resep</span>' : ''}<div class="row between mt" style="margin-top:auto;padding-top:6px"><b class="small">${rp(x.price)}</b><button class="btn sm" data-add='${esc(JSON.stringify({ id: x.id, name: x.name, price: Number(x.price), partnerId: x.partnerId, partnerName: x.partnerName || '', rx: PC.bool(x.requiresRx) }))}'>+</button></div></div>`;
  }
  function bindProductButtons() {
    $$('[data-add]').forEach(b => b.onclick = () => {
      const it = JSON.parse(b.dataset.add);
      const ex = PC.state.cart.find(c => c.id === it.id);
      if (ex) ex.qty++; else PC.state.cart.push(Object.assign(it, { qty: 1 }));
      PC.LS.set('cart', PC.state.cart);
      PC.toast('Ditambahkan ke keranjang · ' + PC.state.cart.reduce((a, c) => a + c.qty, 0) + ' item', 'ok');
      const cb = $('#cartbtn'); if (cb) cb.textContent = 'Keranjang (' + PC.state.cart.length + ')';
    });
  }

  route('/shop', async (p, q) => {
    if (q.rx) PC.LS.set('rx', q.rx);
    const cats = [['', 'Semua'], ['food', 'Pakan'], ['treat', 'Snack'], ['vitamin', 'Vitamin'], ['medicine_otc', 'Obat bebas'], ['medicine_rx', 'Obat resep'], ['grooming', 'Perawatan'], ['accessory', 'Aksesori']];
    PC.render({
      title: 'Toko & Apotek', back: true, nav: 'home', actions: `<a class="btn sm" id="cartbtn" href="#/cart">Keranjang (${PC.state.cart.length})</a>`,
      html: `<div class="page">${q.rx ? '<div class="notice info mb">E-resep dipilih. Tambahkan obat resep ke keranjang, resep otomatis dilampirkan saat checkout.</div>' : ''}<input class="input mb" id="qq" placeholder="Cari pakan, vitamin, obat…" value="${esc(q.q || '')}"><div class="chips mb">${cats.map(c => `<a class="chip ${c[0] === (q.c || (q.rx ? 'medicine_rx' : '')) ? 'on' : ''}" href="#/shop?c=${c[0]}${q.rx ? '&rx=' + q.rx : ''}">${c[1]}</a>`).join('')}</div><div id="res" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px">${PC.skeleton(2)}</div></div>`
    });
    const load = async () => {
      const r = await api('products.search', { q: $('#qq').value, category: q.c || (q.rx ? 'medicine_rx' : ''), partnerId: q.partner || '', limit: 100 });
      $('#res').innerHTML = r.items.length ? r.items.map(x => productCard(x).replace('width:160px;', '')).join('') : `<div style="grid-column:1/-1">${PC.empty('bag', 'Produk tidak ditemukan', '')}</div>`;
      bindProductButtons();
    };
    let t; $('#qq').oninput = () => { clearTimeout(t); t = setTimeout(load, 400); };
    load();
  }, OWN);

  route('/cart', async () => {
    PC.render({ title: 'Keranjang', back: true, noNav: true, html: `<div class="page" id="ct"></div>` });
    const rxs = (await api('prescriptions.mine').catch(() => [])).filter(r => r.status === 'active');
    const draw = () => {
      const cart = PC.state.cart;
      if (!cart.length) { $('#ct').innerHTML = PC.empty('bag', 'Keranjang kosong', '', '<a class="btn" href="#/shop">Belanja</a>'); return; }
      const groups = {};
      cart.forEach(c => { (groups[c.partnerId] = groups[c.partnerId] || []).push(c); });
      const ship = Number(PC.state.settings.shippingFlat || 0);
      $('#ct').innerHTML = Object.keys(groups).map(pid => {
        const items = groups[pid]; const sub = items.reduce((a, c) => a + c.price * c.qty, 0); const needRx = items.some(c => c.rx);
        return `<div class="card" data-g="${pid}"><b>${esc(items[0].partnerName || 'Toko')}</b>${items.map(c => `<div class="list-item"><div class="grow"><p class="small">${esc(c.name)}</p>${c.rx ? '<span class="badge warn">Perlu resep</span>' : ''}<p class="small bold">${rp(c.price)}</p></div><div class="row"><button class="btn sm line" data-q="${c.id}" data-d="-1">−</button><b>${c.qty}</b><button class="btn sm line" data-q="${c.id}" data-d="1">+</button></div></div>`).join('')}
          ${needRx ? `<label class="field mt"><span>E-resep *</span><select class="input" name="rx">${rxs.length ? rxs.map(r => `<option value="${r.id}" ${PC.LS.get('rx', '') === r.id ? 'selected' : ''}>${esc(r.petName)} · ${esc(r.partnerName)} · ${PC.date(r.createdAt)}</option>`).join('') : '<option value="">Tidak ada resep aktif</option>'}</select></label>` : ''}
          <label class="field mt"><span>Alamat pengiriman *</span><textarea class="input" name="addr">${esc(PC.state.user.address || '')}</textarea></label>
          ${!needRx ? `<label class="field"><span>Langganan otomatis</span><select class="input" name="rep"><option value="0">Sekali beli</option><option value="2">Tiap 2 minggu</option><option value="4">Tiap 4 minggu</option><option value="8">Tiap 8 minggu</option></select></label>` : ''}
          ${Number(PC.state.user.points) > 0 ? `<label class="check"><input type="checkbox" name="pts"><span class="small">Pakai poin (${Number(PC.state.user.points).toLocaleString('id-ID')})</span></label>` : ''}
          <div class="row between small"><span>Subtotal</span><b>${rp(sub)}</b></div><div class="row between small"><span>Ongkir</span><b>${rp(ship)}</b></div><div class="row between mt"><b>Total</b><b class="price">${rp(sub + ship)}</b></div>
          <button class="btn block mt" data-co="${pid}">Checkout toko ini</button></div>`;
      }).join('') + '<p class="tiny muted center mt">Satu checkout per toko. Obat keras hanya dapat dibeli dengan e-resep dokter hewan yang masih berlaku.</p>';
      $$('[data-q]').forEach(b => b.onclick = () => { const c = PC.state.cart.find(x => x.id === b.dataset.q); c.qty += Number(b.dataset.d); if (c.qty <= 0) PC.state.cart = PC.state.cart.filter(x => x !== c); PC.LS.set('cart', PC.state.cart); draw(); });
      $$('[data-co]').forEach(b => b.onclick = () => PC.busy(b, async () => {
        const g = b.closest('[data-g]'); const pid = b.dataset.co;
        if (!g.querySelector('[name=addr]').value.trim()) { g.querySelector('[name=addr]').focus(); return PC.toast('Isi alamat pengiriman dulu'); }
        const items = PC.state.cart.filter(c => c.partnerId === pid);
        const r = await api('orders.checkout', { items: items.map(c => ({ productId: c.id, qty: c.qty })), address: g.querySelector('[name=addr]').value, prescriptionId: g.querySelector('[name=rx]') ? g.querySelector('[name=rx]').value : '', repeatWeeks: g.querySelector('[name=rep]') ? Number(g.querySelector('[name=rep]').value) : 0, usePoints: g.querySelector('[name=pts]') ? g.querySelector('[name=pts]').checked : false });
        PC.state.cart = PC.state.cart.filter(c => c.partnerId !== pid); PC.LS.set('cart', PC.state.cart); PC.LS.del('rx');
        PC.goPay(r.payment);
      }));
    };
    draw();
  }, OWN);

  /* ------------------------------ Lab ------------------------------ */
  route('/labs/:id', async (p) => {
    PC.render({ title: 'Detail hasil lab', back: true, noNav: true, html: `<div class="page" id="lv"></div>` });
    const ask = (msg) => {
      $('#lv').innerHTML = `<div class="card center"><div class="empty" style="padding:10px"><div class="ic">${icon('lock', 38)}</div><h3>Masukkan PIN rekam medis</h3><p class="small muted">${esc(msg || 'Hasil lab bersifat rahasia.')}</p></div><input class="input pin-input" id="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="one-time-code"><button class="btn block mt" id="ver">Verifikasi</button>${PC.state.user.hasPin ? '' : '<a class="btn ghost block mt" href="#/account/pin">Buat PIN dulu</a>'}</div>`;
      $('#ver').onclick = e => PC.busy(e.target, show);
      $('#pin').onkeydown = e => { if (e.key === 'Enter') show(); };
      $('#pin').focus();
    };
    async function show() {
      let l;
      try { l = await api('lab.view', { id: p.id, pin: $('#pin').value }); } catch (e) { if (e.code === 412) location.hash = '#/account/pin'; return; }
      $('#lv').innerHTML = `<div class="card"><div class="row between"><b>${esc(PC.cfg.APP_NAME)}</b><span class="tiny muted">${esc(l.id)}</span></div><dl class="kv mt small"><dt>Pasien</dt><dd>${esc(l.petName)} (${esc(l.petSpecies)})</dd><dt>ID hewan</dt><dd>${esc(l.shareCode)}</dd><dt>Laboratorium</dt><dd>${esc(l.partnerName)}</dd><dt>Tanggal</dt><dd>${PC.date(l.releasedAt)}</dd></dl></div>
        <div class="notice mt">Dokumen resmi dari ${esc(l.partnerName)}. Untuk interpretasi medis, silakan konsultasi ke dokter hewan.</div>
        <div class="card mt"><p class="tiny muted">Diverifikasi oleh</p><p class="bold">${esc(l.verifiedBy)}</p></div>
        <div class="card mt tbl-wrap"><table class="tbl"><tr><th>Pemeriksaan</th><th class="num">Hasil</th><th>Nilai rujukan</th></tr>${(l.results || []).map(r => `<tr><td>${esc(r.name)}</td><td class="num flag-${esc(r.flag)}">${esc(r.value)} ${esc(r.unit || '')} ${r.flag && r.flag !== 'N' ? '(' + esc(r.flag) + ')' : ''}</td><td>${esc(r.normal || '')}</td></tr>`).join('')}</table></div>
        ${l.resultFileId ? `<button class="btn line block mt" id="pdf">${icon('file', 18)} Lihat dokumen hasil</button>` : ''}
        <a class="btn block mt" href="#/consult/new?pet=${l.petId}">Konsultasi ke dokter</a>`;
      if ($('#pdf')) $('#pdf').onclick = async () => { const f = await api('files.get', { id: l.resultFileId, pin: $('#pin') ? $('#pin').value : '' }).catch(() => null); if (f) { const url = `data:${f.mime};base64,${f.base64}`; const a = document.createElement('a'); a.href = url; a.download = f.name; a.click(); } };
      PC.state.lastPin = true;
    }
    ask();
  }, OWN);

  /* ---------------------------- Darurat ---------------------------- */
  route('/emergency', async () => {
    PC.render({ title: 'Darurat 24 jam', back: true, nav: 'home', html: `<div class="page" id="em">${PC.skeleton(3)}</div>` });
    const get = async (pos) => {
      const r = await api('emergency.list', pos ? { lat: pos.coords.latitude, lng: pos.coords.longitude } : { city: PC.multi ? '' : PC.state.user.city });
      $('#em').innerHTML = `<div class="notice bad">${icon('siren', 18)}<div><b>Panduan pertama</b><p class="small mt">${esc(r.tips)}</p></div></div>
        <div class="section"><div class="section-head"><h3>Klinik 24 jam ${pos ? 'terdekat' : 'di ' + esc(PC.state.user.city || '')}</h3></div>
        ${r.partners.length ? r.partners.map(x => `<div class="card"><div class="row"><div class="grow"><b>${esc(x.name)}</b><p class="small muted">${esc(x.address)}${x.distanceKm ? ' · ' + x.distanceKm + ' km' : ''}</p></div></div><div class="grid2 mt"><a class="btn sm" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(x.lat && x.lng ? x.lat + ',' + x.lng : x.name + ' ' + x.address)}" target="_blank" rel="noopener">${icon('pin', 16)} Navigasi</a><a class="btn sm ghost" href="#/partner/${x.id}">Detail</a></div></div>`).join('') : '<p class="muted small">Belum ada klinik 24 jam terdaftar di kotamu.</p>'}</div>
        <a class="btn line block mt" href="https://wa.me/${esc(r.supportWhatsapp)}" target="_blank" rel="noopener">Hubungi CS ${esc(PC.cfg.APP_NAME)}</a>`;
    };
    if (navigator.geolocation) navigator.geolocation.getCurrentPosition(get, () => get(null), { timeout: 5000 }); else get(null);
  }, OWN);

  route('/triage', () => {
    PC.render({ title: 'Cek gejala', back: true, nav: 'home', html: `<div class="page"><div class="card"><p class="small muted">Tuliskan gejala yang terlihat. Kami bantu menilai seberapa mendesak.</p><textarea class="input mt" id="sy" placeholder="mis. muntah terus sejak pagi, lemas, tidak mau makan"></textarea><button class="btn block mt" id="go">Periksa</button></div><div id="out"></div></div>` });
    $('#go').onclick = e => PC.busy(e.target, async () => {
      const r = await api('triage.check', { symptoms: $('#sy').value });
      const color = { darurat: 'bad', segera: '', konsultasi: 'info' }[r.level];
      $('#out').innerHTML = `<div class="notice ${color} mt"><div><b style="text-transform:uppercase">${esc(r.level)}</b><p class="mt">${esc(r.advice)}</p>${r.matched.length ? `<p class="tiny mt">Kata kunci: ${esc(r.matched.join(', '))}</p>` : ''}</div></div><a class="btn block mt" href="${r.action}">${r.level === 'darurat' ? 'Cari klinik 24 jam' : 'Chat dokter sekarang'}</a><p class="tiny muted mt">${esc(r.disclaimer)}</p>`;
    });
  }, OWN);

  /* ---------------------------- Aktivitas ---------------------------- */
  route('/activity', async (p, q) => {
    const tab = q.t || 'run';
    const tabs = [['run', 'Berlangsung'], ['up', 'Akan datang'], ['done', 'Selesai'], ['cancel', 'Dibatalkan'], ['chat', 'Chat']];
    PC.render({ title: 'Aktivitas', nav: 'activity', html: `<div class="tabs">${tabs.map(t => `<a class="tab ${t[0] === tab ? 'on' : ''}" href="#/activity?t=${t[0]}">${t[1]}</a>`).join('')}</div><div class="page" id="ac">${PC.skeleton(3)}</div>` });
    if (PC.multi) { try { const me = await api('auth.me', {}, { silent: true }); PC.state.user = me; PC.LS.set('user', me); } catch (e) { } }
    const [bk, cs, od, lb] = await Promise.all([PC.apiAll('bookings.mine', {}), PC.apiAll('consult.mine', {}), PC.apiAll('orders.mine', {}), PC.apiAll('lab.mine', {})]);
    const items = [];
    bk.forEach(b => items.push({ kind: 'booking', status: b.status, when: b.date + ' ' + b.start, title: (PC.CAT[b.category] || '') + ' · ' + b.partnerName, sub: (b.serviceName || '') + ' · ' + b.petName + ' · ' + PC.date(b.date) + ' ' + b.start, href: '#/activity/booking/' + b.id, amount: b.amount, created: b.createdAt }));
    cs.forEach(c => items.push({ kind: 'chat', status: c.status, when: c.createdAt, title: 'Chat · ' + c.vetName, sub: c.petName + ' · ' + String(c.complaint).slice(0, 60), href: c.status === 'pending_payment' ? '#/payment/' + c.paymentId : '#/consult/' + c.id, amount: c.amount, created: c.createdAt }));
    od.forEach(o => items.push({ kind: 'order', status: o.status, when: o.createdAt, title: 'Pesanan · ' + o.partnerName, sub: o.items.map(i => i.name + ' ×' + i.qty).join(', '), href: '', id: o.id, amount: o.total, created: o.createdAt, order: o }));
    lb.forEach(l => items.push({ kind: 'lab', status: l.status, when: l.createdAt, title: 'Lab · ' + l.partnerName, sub: l.petName + ' · ' + (l.tests || []).map(t => t.name).join(', '), href: l.status === 'released' ? '#/labs/' + l.id : '', amount: l.amount, created: l.createdAt }));
    const now = PC.today();
    const groupOf = it => {
      if (['cancelled', 'expired', 'refunded', 'refund_requested'].indexOf(it.status) >= 0) return 'cancel';
      if (['done', 'delivered', 'released'].indexOf(it.status) >= 0) return 'done';
      if (it.kind === 'booking' && it.status === 'paid' && it.when.slice(0, 10) > now) return 'up';
      return 'run';
    };
    const list = items.filter(it => tab === 'chat' ? it.kind === 'chat' : groupOf(it) === tab).sort((a, b) => String(b.created).localeCompare(String(a.created)));
    $('#ac').innerHTML = list.length ? list.map(it => `<${it.href ? 'a href="' + it.href + '"' : 'div'} class="card ${it.href ? 'click' : ''}" style="display:block;color:inherit"><div class="row between"><b class="small">${esc(it.title)}</b>${PC.badge(it.status)}</div><p class="tiny muted mt">${esc(it.sub)}</p><div class="row between mt"><span class="tiny muted">${PC.datetime(it.created)}</span><b class="small">${rp(it.amount)}</b></div>
      ${it.kind === 'order' && it.status === 'shipped' ? `<button class="btn sm block mt" data-recv="${it.id}">Pesanan sudah diterima</button>` : ''}${it.kind === 'order' && it.status === 'delivered' && !it.order.reviewed ? `<button class="btn sm line block mt" data-rv="${it.id}">Beri ulasan</button>` : ''}${it.kind === 'order' && it.order.trackingNo ? `<p class="tiny mt">Resi: ${esc(it.order.courier)} ${esc(it.order.trackingNo)}</p>` : ''}${it.status === 'pending_payment' && it.kind !== 'chat' ? `<p class="tiny mt" style="color:var(--warn)">Selesaikan pembayaran agar pesanan diproses.</p>` : ''}</${it.href ? 'a' : 'div'}>`).join('')
      : PC.empty('list', 'Belum ada aktivitas', 'Booking, chat dokter, pesanan, dan hasil lab akan muncul di sini.');
    $$('[data-recv]').forEach(b => b.onclick = e => { e.preventDefault(); PC.busy(b, async () => { await api('orders.updateStatus', { id: b.dataset.recv, status: 'delivered' }); location.reload(); }); });
    $$('[data-rv]').forEach(b => b.onclick = e => { e.preventDefault(); PC.reviewModal('order', b.dataset.rv); });
  }, OWN);

  route('/activity/booking/:id', async (p) => {
    PC.render({ title: 'Detail reservasi', back: '#/activity', nav: 'activity', html: `<div class="page" id="bd">${PC.skeleton(3)}</div>` });
    const b = await api('bookings.get', { id: p.id });
    $('#bd').innerHTML = `<div class="card center"><p class="tiny muted">Kode booking</p><div id="qr" class="mt"></div><p class="code">${esc(b.code)}</p>${PC.badge(b.status)}<p class="tiny muted mt">Tunjukkan kode ini saat tiba</p></div>
      <div class="card"><dl class="kv small"><dt>Layanan</dt><dd>${esc(b.serviceName || PC.CAT[b.category])}</dd><dt>Tempat</dt><dd>${esc(b.partnerName)}</dd><dt>Alamat</dt><dd>${esc(b.address || b.partnerAddress || '-')}</dd><dt>Jadwal</dt><dd>${PC.date(b.date)}, ${esc(b.start)}</dd><dt>Hewan</dt><dd>${esc(b.petName)}</dd><dt>Total</dt><dd>${rp(b.amount)}${Number(b.discount) ? ` <span class="tiny muted">(hemat ${rp(b.discount)})</span>` : ''}</dd>${b.partnerNotes ? `<dt>Catatan mitra</dt><dd>${esc(b.partnerNotes)}</dd>` : ''}</dl></div>
      ${b.status === 'pending_payment' && b.payment ? `<a class="btn block mt" href="${esc(b.payment.link)}">Bayar sekarang</a>` : ''}
      ${b.status === 'done' && !b.reviewed ? `<button class="btn block mt" id="rv">Beri ulasan</button>` : ''}
      ${['paid', 'pending_payment'].indexOf(b.status) >= 0 ? `<button class="btn danger block mt" id="cn">Batalkan</button>` : ''}
      <a class="btn line block mt" href="#/help?ref=booking&id=${b.id}">Ada kendala? Hubungi kami</a>`;
    PC.qr($('#qr'), b.code);
    if ($('#rv')) $('#rv').onclick = () => PC.reviewModal('booking', b.id);
    if ($('#cn')) $('#cn').onclick = async () => { if (await PC.confirm('Batalkan reservasi?', b.status === 'paid' ? 'Pembatalan maksimal 24 jam sebelum jadwal. Dana dikembalikan setelah diverifikasi admin.' : 'Tagihan akan dibatalkan.', 'Batalkan')) { await api('bookings.cancel', { id: b.id }); location.reload(); } };
  }, OWN);

  /* ------------------------------ Akun ------------------------------ */
  route('/account', async () => {
    const u = PC.state.user;
    const item = (href, ic, label, extra) => `<a class="list-item" href="${href}" style="color:inherit"><span style="color:var(--brand)">${icon(ic, 20)}</span><span class="grow">${label}</span>${extra || ''}<span class="chev">${icon('chev', 16)}</span></a>`;
    PC.render({
      title: 'Akun', nav: 'account', html: `<div class="page">
      <div class="card row">${PC.avatar(u.name)}<div class="grow"><b>${esc(u.name)}</b><p class="small muted">${esc(u.email)}</p><p class="tiny muted">${esc(u.phone || '')}</p></div>${u.isMember ? '<span class="badge ok">Member</span>' : ''}</div>
      <div class="grid2 mt"><div class="card stat"><span>Poin</span><b>${Number(u.points || 0).toLocaleString('id-ID')}</b></div><div class="card stat"><span>Kode undangan</span><b style="letter-spacing:2px">${esc(u.referralCode)}</b></div></div>
      ${PC.multi ? `<div class="card mt row"><span style="color:var(--brand)">${icon('pin', 20)}</span><div class="grow"><b class="small">Kota asal: ${esc(PC.shardCity(u.home))}</b><p class="tiny muted">Rekam medis, poin & notifikasi tersimpan di sini. Kamu tetap bisa memakai layanan di kota lain.</p></div></div>` : ''}
      <p class="tiny muted mt2 mb bold">PERSONAL</p><div class="card">${item('#/account/profile', 'user', 'Profil saya')}${item('#/prescriptions', 'doc', 'E-resep')}${item('#/tickets', 'gift', 'Tiket event')}${item('#/membership', 'star', 'Membership', u.isMember ? `<span class="tiny muted">s.d. ${PC.date(u.membershipUntil)}</span>` : '')}${item('#/insurance', 'shield', 'Asuransi hewan')}<a class="list-item" id="ref" style="color:inherit;cursor:pointer"><span style="color:var(--brand)">${icon('users', 20)}</span><span class="grow">Undang teman, dapat poin</span><span class="chev">${icon('chev', 16)}</span></a></div>
      <p class="tiny muted mt2 mb bold">KEAMANAN</p><div class="card">${item('#/account/pin', 'lock', 'PIN rekam medis', u.hasPin ? '<span class="badge ok">Aktif</span>' : '<span class="badge warn">Belum</span>')}${item('#/account/password', 'shield', 'Ubah password')}</div>
      <p class="tiny muted mt2 mb bold">KOMUNITAS</p><div class="card">${item('#/events', 'cal', 'Event')}${item('#/articles', 'doc', 'Artikel kesehatan')}${item('#/lostfound', 'pin', 'Hilang & temu')}${item('#/adoption', 'heart', 'Adopsi')}</div>
      <p class="tiny muted mt2 mb bold">BANTUAN & PRIVASI</p><div class="card">${item('#/help', 'chat', 'Pusat bantuan')}${item('#/privacy', 'lock', 'Kebijakan privasi')}<a class="list-item" id="inst" style="color:inherit;cursor:pointer"><span style="color:var(--brand)">${icon('plus', 20)}</span><span class="grow">Pasang aplikasi di HP</span></a><a class="list-item" href="#/register?partner=1" style="color:inherit"><span style="color:var(--brand)">${icon('store', 20)}</span><span class="grow">Daftar jadi mitra</span></a></div>
      <button class="btn danger block mt2" id="out">${icon('logout', 18)} Keluar</button>${PC.demo ? `<button class="btn line block mt" id="dreset">Reset data demo</button><p class="tiny muted center mt">Mode demo: data hanya tersimpan di browser ini.</p>` : ''}<p class="tiny muted center mt">${esc(PC.cfg.APP_NAME)} v1.2</p></div>`
    });
    $('#out').onclick = PC.logout;
    if ($('#dreset')) $('#dreset').onclick = async () => { if (await PC.confirm('Reset data demo?', 'Semua data demo di browser ini dihapus dan diisi ulang.', 'Reset')) window.PawcareDemo.reset(); };
    $('#inst').onclick = PC.install;
    $('#ref').onclick = () => PC.share('Gabung ' + PC.cfg.APP_NAME, `Yuk rawat anabul bareng ${PC.cfg.APP_NAME}! Pakai kode undanganku ${u.referralCode} saat daftar untuk dapat poin.`);
    api('auth.me', {}, { silent: true }).then(me => { PC.state.user = me; PC.LS.set('user', me); }).catch(() => { });
  }, OWN);

  route('/account/profile', () => {
    PC.render({ title: 'Profil saya', back: '#/account', noNav: true, html: `<div class="page"><form class="card" id="f">${PC.fields([{ name: 'name', label: 'Nama', required: true }, { name: 'phone', label: 'No. HP', type: 'tel' }, { name: 'city', label: 'Kota' }, { name: 'address', label: 'Alamat (untuk pengiriman & home visit)', type: 'textarea' }], PC.state.user)}<button class="btn block">Simpan</button></form></div>` });
    $('#f').onsubmit = e => { e.preventDefault(); PC.busy($('#f .btn'), async () => { const u = await api('auth.updateProfile', await PC.readForm($('#f'))); PC.state.user = u; PC.LS.set('user', u); PC.toast('Tersimpan', 'ok'); history.back(); }); };
  }, { role: ['owner', 'partner', 'admin'] });

  route('/account/pin', () => {
    PC.render({ title: 'PIN rekam medis', back: true, noNav: true, html: `<div class="page"><form class="card" id="f"><p class="small muted mb">PIN 6 digit dipakai untuk membuka hasil lab dan dokumen medis.</p>${PC.fields([{ name: 'pin', label: 'PIN baru (6 digit)', type: 'password', required: true, inputmode: 'numeric' }, { name: 'password', label: 'Password akun', type: 'password', required: true }])}<button class="btn block">Simpan PIN</button></form></div>` });
    $('#f').onsubmit = e => { e.preventDefault(); PC.busy($('#f .btn'), async () => { await api('auth.setPin', await PC.readForm($('#f'))); PC.state.user.hasPin = true; PC.LS.set('user', PC.state.user); PC.toast('PIN tersimpan', 'ok'); history.back(); }); };
  }, OWN);

  route('/account/password', () => {
    PC.render({ title: 'Ubah password', back: true, noNav: true, html: `<div class="page"><form class="card" id="f">${PC.fields([{ name: 'oldPassword', label: 'Password lama', type: 'password', required: true }, { name: 'newPassword', label: 'Password baru (min. 8)', type: 'password', required: true }])}<button class="btn block">Simpan</button></form></div>` });
    $('#f').onsubmit = e => { e.preventDefault(); PC.busy($('#f .btn'), async () => { await api('auth.changePassword', await PC.readForm($('#f'))); PC.toast('Password diperbarui', 'ok'); history.back(); }); };
  }, { role: ['owner', 'partner', 'admin'] });

  route('/membership', async () => {
    PC.render({ title: 'Membership', back: true, nav: 'account', html: `<div class="page" id="m">${PC.skeleton(2)}</div>` });
    const plans = await api('membership.plans');
    const u = PC.state.user;
    $('#m').innerHTML = (u.isMember ? `<div class="notice info mb">Membership aktif sampai ${PC.date(u.membershipUntil)}. Membeli lagi akan memperpanjang.</div>` : '') + (plans.map(pl => `<div class="card"><h2>${esc(pl.name)}</h2><p class="price mt" style="font-size:22px">${rp(pl.price)} <span class="small muted">/ ${pl.months} bulan</span></p><ul class="small">${(pl.benefits || []).map(b => `<li>${esc(b)}</li>`).join('')}</ul><button class="btn block mt" data-buy="${pl.id}">Berlangganan</button></div>`).join('') || PC.empty('star', 'Belum ada paket', ''));
    $$('[data-buy]').forEach(b => b.onclick = () => PC.busy(b, async () => PC.goPay((await api('membership.buy', { planId: b.dataset.buy })).payment)));
  }, OWN);

  route('/insurance', async () => {
    PC.render({ title: 'Asuransi hewan', back: true, nav: 'account', html: `<div class="page"><div class="card"><p class="small">Lindungi anabul dari biaya operasi & rawat inap tak terduga. Polis diterbitkan oleh perusahaan asuransi berizin OJK yang bermitra dengan kami; tim kami akan menghubungimu untuk penawaran.</p></div><form class="card" id="f"></form></div>` });
    const pets = await myPets();
    $('#f').innerHTML = PC.fields([{ name: 'petId', label: 'Hewan', type: 'select', options: pets.map(p => [p.id, p.name]) }, { name: 'plan', label: 'Paket minat', type: 'select', options: ['Basic (rawat jalan)', 'Plus (rawat inap & operasi)', 'Premium (lengkap + vaksin)'] }, { name: 'phone', label: 'No. HP untuk dihubungi', value: PC.state.user.phone }, { name: 'notes', label: 'Catatan', type: 'textarea' }]) + '<button class="btn block">Minta penawaran</button>';
    $('#f').onsubmit = e => { e.preventDefault(); PC.busy($('#f .btn'), async () => { await api('insurance.apply', await PC.readForm($('#f'))); PC.toast('Terima kasih! Tim kami akan menghubungimu.', 'ok'); history.back(); }); };
  }, OWN);

  /* ---------------------------- Komunitas ---------------------------- */
  function eventCard(e) {
    return `<div class="card"><div class="row between"><span class="badge">${PC.date(e.date)} ${esc(e.time || '')}</span><b class="small">${Number(e.price) ? rp(e.price) : 'Gratis'}</b></div><h3 class="mt">${esc(e.title)}</h3><p class="small muted">${esc(e.location || '')} · ${esc(e.city || '')}${e.partnerName ? ' · ' + esc(e.partnerName) : ''}</p><p class="small mt">${esc(e.description || '')}</p><div class="row between mt"><span class="tiny muted">Sisa ${e.remaining !== undefined ? e.remaining : Number(e.quota) - Number(e.booked)} kuota</span><button class="btn sm" data-ev="${e.id}">Daftar</button></div></div>`;
  }
  function bindEventButtons() { $$('[data-ev]').forEach(b => b.onclick = () => PC.busy(b, async () => { const r = await api('events.buy', { eventId: b.dataset.ev }); PC.goPay(r.payment); })); }

  route('/events', async () => {
    PC.render({ title: 'Event', back: true, nav: 'home', html: `<div class="page" id="ev">${PC.skeleton(2)}</div>` });
    const ev = await api('events.list', {});
    $('#ev').innerHTML = ev.length ? ev.map(eventCard).join('') : PC.empty('cal', 'Belum ada event', '');
    bindEventButtons();
  }, OWN);

  route('/tickets', async () => {
    PC.render({ title: 'Tiket saya', back: true, nav: 'account', html: `<div class="page" id="tk">${PC.skeleton(2)}</div>` });
    const t = await PC.apiAll('events.myTickets', {})
    $('#tk').innerHTML = t.length ? t.map(x => `<div class="card"><div class="row between"><b>${esc(x.event ? x.event.title : '')}</b>${PC.badge(x.status)}</div><p class="small muted">${x.event ? PC.date(x.event.date) + ' ' + esc(x.event.time) + ' · ' + esc(x.event.location) : ''}</p>${x.status === 'paid' ? `<p class="code mt">${esc(x.code)}</p>` : ''}</div>`).join('') : PC.empty('gift', 'Belum ada tiket', '', '<a class="btn" href="#/events">Lihat event</a>');
  }, OWN);

  route('/articles', async () => {
    PC.render({ title: 'Artikel kesehatan', back: true, nav: 'home', html: `<div class="page" id="ar">${PC.skeleton(3)}</div>` });
    const a = await api('articles.list', {});
    $('#ar').innerHTML = a.map(x => `<a class="card click row" href="#/articles/${x.id}" style="color:inherit"><div class="avatar sq">${icon('doc')}</div><div class="grow"><b class="small">${esc(x.title)}</b><p class="tiny muted">${esc(x.species || 'Semua hewan')} · ${PC.date(x.createdAt)}</p></div></a>`).join('') || PC.empty('doc', 'Belum ada artikel', '');
  }, { auth: false });

  route('/articles/:id', async (p) => {
    PC.render({ title: 'Artikel', back: true, noNav: !PC.state.user, nav: 'home', html: `<div class="page" id="ar">${PC.skeleton(3)}</div>` });
    const a = await api('articles.get', { id: p.id });
    $('#ar').innerHTML = `<div class="card">${a.cover ? `<img src="${esc(a.cover)}" style="border-radius:12px;margin-bottom:12px">` : ''}<span class="badge">${esc(a.species || 'Semua hewan')}</span><h1 class="mt">${esc(a.title)}</h1><p class="tiny muted mt">${PC.date(a.createdAt)}</p><div class="mt" style="white-space:pre-wrap;line-height:1.7">${esc(a.body)}</div></div><a class="btn block mt" href="#/consult/new">Tanya dokter hewan</a>`;
  }, { auth: false });

  route('/lostfound', async (p, q) => {
    const t = q.t || '';
    PC.render({ title: 'Hilang & temu', back: true, nav: 'home', actions: `<button class="btn sm" id="new">${icon('plus', 16)} Lapor</button>`, html: `<div class="tabs"><a class="tab ${!t ? 'on' : ''}" href="#/lostfound">Semua</a><a class="tab ${t === 'lost' ? 'on' : ''}" href="#/lostfound?t=lost">Hilang</a><a class="tab ${t === 'found' ? 'on' : ''}" href="#/lostfound?t=found">Ditemukan</a></div><div class="page" id="lf">${PC.skeleton(2)}</div>` });
    const rows = await api('lostfound.list', { type: t });
    const me = PC.state.user.id;
    $('#lf').innerHTML = rows.length ? rows.map(x => `<div class="card"><div class="row">${x.photo ? `<img src="${esc(x.photo)}" class="avatar lg sq">` : `<div class="avatar lg sq">${icon('paw')}</div>`}<div class="grow"><span class="badge ${x.type === 'lost' ? 'bad' : 'ok'}">${x.type === 'lost' ? 'HILANG' : 'DITEMUKAN'}</span><b class="mt" style="display:block">${esc(x.title)}</b><p class="small muted">${esc(x.city)} · ${esc(x.lastSeen || '')}</p></div></div><p class="small mt">${esc(x.description)}</p><div class="row between mt"><span class="tiny muted">${PC.date(x.createdAt)}</span>${x.userId === me ? `<button class="btn sm ghost" data-close="${x.id}">Tandai selesai</button>` : `<a class="btn sm" href="https://wa.me/${esc(String(x.contact).replace(/^0/, '62').replace(/\D/g, ''))}" target="_blank" rel="noopener">Hubungi</a>`}</div></div>`).join('') : PC.empty('pin', 'Belum ada laporan', 'Semoga semua anabul aman di rumah.');
    $$('[data-close]').forEach(b => b.onclick = async () => { await api('lostfound.save', { id: b.dataset.close, status: 'closed' }); location.reload(); });
    $('#new').onclick = async () => {
      const pets = await myPets();
      PC.modal('Buat laporan', `<form id="lff">${PC.fields([{ name: 'type', label: 'Jenis', type: 'select', options: [['lost', 'Hewan saya hilang'], ['found', 'Saya menemukan hewan']] }, { name: 'petId', label: 'Hewan (jika milikmu)', type: 'select', options: [['', '-']].concat(pets.map(x => [x.id, x.name])) }, { name: 'title', label: 'Judul', required: true, placeholder: 'mis. Kucing persia putih hilang' }, { name: 'city', label: 'Kota', required: true, value: PC.state.user.city }, { name: 'lastSeen', label: 'Terakhir terlihat di' }, { name: 'description', label: 'Ciri-ciri', type: 'textarea' }, { name: 'photo', label: 'Foto', type: 'file' }, { name: 'contact', label: 'Kontak', value: PC.state.user.phone }])}<button class="btn block">Kirim laporan</button></form>`, m => {
        m.querySelector('form').onsubmit = e => { e.preventDefault(); PC.busy(m.querySelector('.btn'), async () => { await api('lostfound.save', await PC.readForm(m.querySelector('form'))); PC.closeModal(); location.reload(); }); };
      });
    };
  }, OWN);

  route('/adoption', async () => {
    PC.render({ title: 'Adopsi', back: true, nav: 'home', actions: `<button class="btn sm" id="new">${icon('plus', 16)} Pasang</button>`, html: `<div class="page" id="ad">${PC.skeleton(2)}</div>` });
    const rows = await api('adoptions.list', {});
    const me = PC.state.user.id;
    $('#ad').innerHTML = rows.length ? rows.map(x => `<div class="card"><div class="row">${x.photo ? `<img src="${esc(x.photo)}" class="avatar lg sq">` : `<div class="avatar lg sq">${icon('heart')}</div>`}<div class="grow"><b>${esc(x.name)}</b><p class="small muted">${esc(x.species)} · ${esc(x.breed || '')} · ${esc(x.ageText || '')}</p><p class="tiny muted">${esc(x.city)}</p></div></div><p class="small mt">${esc(x.description)}</p>${x.posterId === me ? `<button class="btn sm ghost block mt" data-done="${x.id}">Sudah diadopsi</button>` : `<button class="btn sm block mt" data-int="${x.id}">Saya tertarik</button>`}</div>`).join('') : PC.empty('heart', 'Belum ada hewan untuk diadopsi', '');
    $$('[data-int]').forEach(b => b.onclick = () => PC.modal('Pesan untuk pemilik', `<textarea class="input" id="msg" placeholder="Perkenalkan dirimu & pengalaman merawat hewan"></textarea><button class="btn block mt" id="s">Kirim</button>`, m => { m.querySelector('#s').onclick = e => PC.busy(e.target, async () => { await api('adoptions.interest', { id: b.dataset.int, message: m.querySelector('#msg').value }); PC.closeModal(); PC.toast('Pesan terkirim. Pemilik akan menghubungimu.', 'ok'); }); }));
    $$('[data-done]').forEach(b => b.onclick = async () => { await api('adoptions.save', { id: b.dataset.done, status: 'adopted' }); location.reload(); });
    $('#new').onclick = () => PC.modal('Pasang adopsi', `<form id="af">${PC.fields([{ name: 'name', label: 'Nama', required: true }, { name: 'species', label: 'Spesies', type: 'select', options: PC.SPECIES }, { name: 'breed', label: 'Ras' }, { name: 'ageText', label: 'Umur', placeholder: 'mis. 6 bulan' }, { name: 'city', label: 'Kota', required: true, value: PC.state.user.city }, { name: 'description', label: 'Deskripsi (kesehatan, vaksin, sifat)', type: 'textarea' }, { name: 'photo', label: 'Foto', type: 'file' }])}<button class="btn block">Pasang</button></form>`, m => {
      m.querySelector('form').onsubmit = e => { e.preventDefault(); PC.busy(m.querySelector('.btn'), async () => { await api('adoptions.save', await PC.readForm(m.querySelector('form'))); PC.closeModal(); location.reload(); }); };
    });
  }, OWN);

  route('/help', (p, q) => {
    const wa = PC.state.settings.supportWhatsapp || '';
    PC.render({ title: 'Pusat bantuan', back: true, noNav: true, html: `<div class="page"><div class="card"><h3>Pertanyaan umum</h3>
      <details class="mt"><summary class="bold small">Bagaimana jika dokter tidak merespons?</summary><p class="small mt">Jika dokter belum menerima dalam beberapa menit, tombol "Ajukan refund" muncul di ruang chat.</p></details>
      <details class="mt"><summary class="bold small">Bagaimana membatalkan reservasi?</summary><p class="small mt">Buka Aktivitas → detail reservasi → Batalkan (maks. 24 jam sebelum jadwal).</p></details>
      <details class="mt"><summary class="bold small">Siapa yang bisa melihat rekam medis hewanku?</summary><p class="small mt">Hanya kamu, klinik yang kamu beri akses, dan mitra yang sedang melayanimu (30 hari). Kamu bisa mencabut akses kapan saja.</p></details>
      <details class="mt"><summary class="bold small">Metode pembayaran apa saja?</summary><p class="small mt">QRIS, virtual account, e-wallet, dan kartu melalui Mayar.</p></details></div>
      <form class="card" id="f"><h3 class="mb">Kirim komplain</h3>${PC.fields([{ name: 'refType', label: 'Terkait', type: 'select', options: [['booking', 'Reservasi'], ['consult', 'Chat dokter'], ['order', 'Pesanan toko'], ['other', 'Lainnya']], value: q.ref }, { name: 'refId', label: 'ID transaksi (opsional)', value: q.id }, { name: 'reason', label: 'Ceritakan kendalanya', type: 'textarea', required: true }])}<button class="btn block">Kirim</button></form>
      ${wa ? `<a class="btn line block mt" href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener">Chat CS via WhatsApp</a>` : ''}</div>` });
    $('#f').onsubmit = e => { e.preventDefault(); PC.busy($('#f .btn'), async () => { const d = await PC.readForm($('#f')); d.refId = d.refId || '-'; await api('disputes.create', d); PC.toast('Komplain terkirim. Kami akan menindaklanjuti.', 'ok'); history.back(); }); };
  }, { role: ['owner', 'partner'] });

  route('/privacy', () => {
    PC.render({ title: 'Kebijakan privasi', back: true, noNav: !PC.state.user, html: `<div class="page"><div class="card small" style="line-height:1.7">
      <p><b>Ringkasan.</b> ${esc(PC.cfg.APP_NAME)} memproses data akun (nama, email, HP, alamat), data hewan, dan rekam medis hewan untuk menyediakan layanan konsultasi, reservasi, toko, dan pengingat kesehatan.</p>
      <p class="mt"><b>Akses rekam medis.</b> Rekam medis hanya dapat dibuka oleh pemilik, mitra yang diberi akses, dan mitra yang sedang melayani (30 hari setelah transaksi). Setiap akses admin dicatat di log audit.</p>
      <p class="mt"><b>Pembayaran.</b> Diproses oleh Mayar. Kami tidak menyimpan data kartu.</p>
      <p class="mt"><b>Hak Anda.</b> Anda dapat meminta salinan atau penghapusan data melalui Pusat bantuan, sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.</p>
      <p class="mt"><b>Laporan agregat.</b> Data penyakit menular dapat dilaporkan ke Dinas terkait dalam bentuk agregat tanpa identitas pemilik.</p>
      <p class="mt muted tiny">Dokumen ini adalah templat dan perlu ditinjau konsultan hukum sebelum peluncuran.</p></div></div>` });
  }, { auth: false });

  PC.productCard = productCard;
  PC.eventCard = eventCard;
})();
