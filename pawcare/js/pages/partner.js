/* PawCare — aplikasi & dasbor mitra. */
(function () {
  const { esc, icon, api, $, $$, rp, route } = PC;
  const PR = { role: ['partner'] };
  const me = () => PC.state.user.partner || {};
  const isMedic = () => PC.hasType(me(), ['vet', 'clinic']);

  async function refreshMe() {
    const r = await api('partners.me');
    PC.storePartner(r.partner);
    return r;
  }

  /* ------------------------------ Beranda ------------------------------ */
  route('/p/home', async () => {
    PC.render({ title: 'Beranda mitra', nav: 'phome', html: `<div class="page" id="ph">${PC.skeleton(4)}</div>` });
    const r = await refreshMe();
    const p = r.partner;
    const [wallet, bookings, consults] = await Promise.all([
      api('wallet.summary'),
      api('bookings.partnerList', { date: PC.today() }),
      isMedic() ? api('consult.mine', { status: 'waiting' }).catch(() => []) : Promise.resolve([])
    ]);
    const verified = PC.bool(p.verified);
    $('#ph').innerHTML = `
      ${verified ? '' : p.onboardingStatus === 'submitted' ? `<a class="notice info mb" href="#/p/onboarding?s=kirim" style="color:inherit">${icon('shield', 18)}<div><b>Data sedang ditinjau admin</b><p class="small mt">Biasanya 1–3 hari kerja. Sambil menunggu, atur layanan & jadwal.</p></div></a>` : `<a class="notice ${p.onboardingStatus === 'revision' ? 'bad' : ''} mb" href="#/p/onboarding" style="color:inherit">${icon('shield', 18)}<div><b>${p.onboardingStatus === 'revision' ? 'Ada data yang perlu diperbaiki' : 'Lengkapi data legal untuk verifikasi'}</b><p class="small mt">Foto profil, identitas, izin (SIP DRH / NIB / izin obat hewan sesuai jenis layanan), dan rekening pencairan. Ketuk untuk melanjutkan →</p></div></a>`}
      <div class="card row">${PC.avatar(p.name, p.photo, 'lg sq')}<div class="grow"><h2>${esc(p.name)}</h2><p class="small muted">${esc(PC.ptypeLabel(p))} · ${esc(p.city || '')}</p><p class="small">${PC.stars(p.rating, p.ratingCount)}</p></div>
        ${isMedic() && Number(p.chatPrice) > 0 ? `<label class="center" style="cursor:pointer"><input type="checkbox" id="onl" ${PC.bool(p.online) ? 'checked' : ''} ${verified ? '' : 'disabled'} style="width:22px;height:22px;accent-color:var(--ok)"><p class="tiny bold" id="onlt">${PC.bool(p.online) ? 'Online' : 'Offline'}</p></label>` : ''}</div>
      <div class="grid3 mt"><div class="card stat"><span>Jadwal hari ini</span><b>${bookings.length}</b></div><div class="card stat"><span>Saldo tersedia</span><b class="small">${rp(wallet.available)}</b></div><div class="card stat"><span>Ditahan</span><b class="small">${rp(wallet.held)}</b></div></div>
      ${consults.length ? `<div class="section"><div class="section-head"><h3>Chat menunggu (${consults.length})</h3><a href="#/p/consults">Semua</a></div>${consults.slice(0, 3).map(c => `<a class="card click row" href="#/p/consults/${c.id}" style="color:inherit"><span class="dot" style="background:var(--accent)"></span><div class="grow"><b class="small">${esc(c.petName)} · ${esc(c.ownerName)}</b><p class="tiny muted ellipsis">${esc(c.complaint)}</p></div>${PC.badge(c.status)}</a>`).join('')}</div>` : ''}
      <div class="section"><div class="section-head"><h3>Antrean hari ini</h3><a href="#/p/bookings">Semua jadwal</a></div>${bookings.length ? bookings.map(bookingRow).join('') : '<p class="muted small">Belum ada jadwal hari ini.</p>'}</div>
      <div class="section quick">
        ${isMedic() ? `<a href="#/p/patients"><span class="ic">${icon('doc')}</span>Pasien & RME</a><a href="#/p/walkin"><span class="ic">${icon('plus')}</span>Walk-in</a>` : ''}
        <a href="#/p/services"><span class="ic">${icon('cal')}</span>Layanan & jadwal</a>
        ${isMedic() ? `<a href="#/p/scan"><span class="ic">${icon('scan')}</span>Pindai ID hewan</a>` : ''}
        ${PC.hasType(p, ['shop', 'pharmacy', 'clinic', 'vet']) ? `<a href="#/p/products"><span class="ic">${icon('bag')}</span>Produk & stok</a><a href="#/p/orders"><span class="ic">${icon('store')}</span>Pesanan toko</a>` : ''}
        ${PC.hasType(p, ['lab', 'clinic']) ? `<a href="#/p/labs"><span class="ic">${icon('flask')}</span>Order lab</a>` : ''}
        <a href="#/p/report"><span class="ic">${icon('chart')}</span>Laporan</a><a href="#/p/events"><span class="ic">${icon('gift')}</span>Event</a>
      </div>`;
    if ($('#onl')) $('#onl').onchange = async e => { try { await api('partners.setOnline', { online: e.target.checked }); $('#onlt').textContent = e.target.checked ? 'Online' : 'Offline'; PC.toast(e.target.checked ? 'Kamu online, siap menerima chat' : 'Kamu offline', 'ok'); } catch (err) { e.target.checked = !e.target.checked; } };
    bindBookingActions();
  }, PR);

  function bookingRow(b) {
    const actions = [];
    if (b.status === 'paid') actions.push(`<button class="btn sm ghost" data-ci="${b.id}">Check-in</button>`);
    if (b.status === 'paid' || b.status === 'checked_in') actions.push(`<button class="btn sm" data-done="${b.id}" data-cat="${b.category}" data-pet="${b.petId}">Selesaikan</button>`);
    if (isMedic() && b.petId) actions.push(`<a class="btn sm line" href="#/p/patients/${b.petId}">RME</a>`);
    if (b.status === 'paid') actions.push(`<button class="btn sm danger" data-cancel="${b.id}">Batal</button>`);
    return `<div class="card"><div class="row between"><b class="small">${esc(b.start)} · ${esc(b.petName)} <span class="muted">(${esc(b.petSpecies || '')})</span></b>${PC.badge(b.status)}</div>
      <p class="tiny muted">${esc(PC.CAT[b.category] || b.category)} · ${esc(b.serviceName || '')} · ${esc(b.ownerName || '')} ${b.ownerPhone ? '· ' + esc(b.ownerPhone) : ''} ${PC.bool(b.walkIn) ? '<span class="badge gray">walk-in</span>' : ''}</p>
      <p class="tiny muted">${PC.date(b.date)} · kode <b>${esc(b.code)}</b>${b.address ? ' · ' + esc(b.address) : ''}</p>${b.notes ? `<p class="small mt">“${esc(b.notes)}”</p>` : ''}
      <div class="row wrap mt">${actions.join('')}</div></div>`;
  }

  function bindBookingActions() {
    $$('[data-ci]').forEach(b => b.onclick = () => PC.busy(b, async () => { await api('bookings.checkIn', { id: b.dataset.ci }); location.reload(); }));
    $$('[data-cancel]').forEach(b => b.onclick = async () => { const why = prompt('Alasan pembatalan (akan dikirim ke pemilik):'); if (why === null) return; await api('bookings.cancel', { id: b.dataset.cancel, reason: why }); location.reload(); });
    $$('[data-done]').forEach(b => b.onclick = () => completeModal(b.dataset.done, b.dataset.cat));
  }

  const SOAP_FIELDS = [
    { name: 'subjective', label: 'S — Keluhan / anamnesis', type: 'textarea' },
    { name: 'temp', label: 'Suhu (°C)', type: 'number', step: '0.1' },
    { name: 'pulse', label: 'Nadi (/menit)', type: 'number' },
    { name: 'resp', label: 'Napas (/menit)', type: 'number' },
    { name: 'weightKg', label: 'Berat (kg)', type: 'number', step: '0.01' },
    { name: 'bcs', label: 'BCS (1-9)', type: 'number', min: 1, max: 9 },
    { name: 'objective', label: 'O — Pemeriksaan fisik', type: 'textarea' },
    { name: 'diagnosisCode', label: 'Kode diagnosis', placeholder: 'mis. OTITIS, RABIES, PARVO' },
    { name: 'diagnosisName', label: 'A — Diagnosis', placeholder: 'Diagnosis kerja / banding' },
    { name: 'plan', label: 'P — Rencana / tindakan', type: 'textarea' },
    { name: 'nextControl', label: 'Jadwal kontrol', type: 'date' },
    { name: 'lock', label: 'Kunci catatan (tidak bisa diubah, hanya addendum)', type: 'checkbox', value: true }
  ];

  function completeModal(id, cat) {
    const medic = isMedic() && ['clinic', 'homevisit', 'vaccine'].indexOf(cat) >= 0;
    const body = medic
      ? `<form id="cf"><p class="small muted mb">Catatan SOAP masuk ke rekam medis hewan.</p><div class="grid2">${PC.fields(SOAP_FIELDS.slice(1, 6))}</div>${PC.fields([SOAP_FIELDS[0], SOAP_FIELDS[6], SOAP_FIELDS[7], SOAP_FIELDS[8], SOAP_FIELDS[9], SOAP_FIELDS[10]])}
        ${cat === 'vaccine' ? `<h3 class="mt mb">Vaksin diberikan</h3>${PC.fields([{ name: 'vname', label: 'Nama vaksin' }, { name: 'vbatch', label: 'No. batch' }, { name: 'vnext', label: 'Jadwal berikutnya', type: 'date' }])}` : ''}
        ${PC.fields([SOAP_FIELDS[11], { name: 'partnerNotes', label: 'Catatan untuk pemilik', type: 'textarea' }])}<button class="btn block">Selesaikan layanan</button></form>`
      : `<form id="cf">${PC.fields([{ name: 'partnerNotes', label: 'Catatan layanan untuk pemilik', type: 'textarea', required: true }, { name: 'finding', label: 'Temuan kesehatan (opsional)', placeholder: 'mis. ada kutu, kemerahan di telinga', help: 'Pemilik akan disarankan konsultasi ke dokter.' }, { name: 'afterPhoto', label: 'Foto sesudah', type: 'file' }])}<button class="btn block">Selesaikan layanan</button></form>`;
    PC.modal('Selesaikan layanan', body, m => {
      m.querySelector('form').onsubmit = e => {
        e.preventDefault();
        PC.busy(m.querySelector('.btn'), async () => {
          const d = await PC.readForm(m.querySelector('form'));
          const payload = { id, partnerNotes: d.partnerNotes, finding: d.finding, afterPhoto: d.afterPhoto };
          if (medic) {
            payload.record = {}; SOAP_FIELDS.forEach(f => { if (d[f.name] !== undefined && d[f.name] !== '') payload.record[f.name] = d[f.name]; });
            if (d.vname) payload.vaccine = { name: d.vname, batch: d.vbatch, nextDue: d.vnext, kind: 'vaccine' };
          }
          await api('bookings.complete', payload);
          PC.closeModal(); PC.toast('Layanan selesai', 'ok'); location.reload();
        });
      };
    });
  }

  /* ------------------------------ Jadwal ------------------------------ */
  route('/p/bookings', async (p, q) => {
    const t = q.t || 'today';
    PC.render({
      title: 'Jadwal & reservasi', nav: 'pbookings', actions: `<button class="btn sm ghost" id="scan">Check-in kode</button>`,
      html: `<div class="tabs"><a class="tab ${t === 'today' ? 'on' : ''}" href="#/p/bookings?t=today">Hari ini</a><a class="tab ${t === 'up' ? 'on' : ''}" href="#/p/bookings?t=up">Akan datang</a><a class="tab ${t === 'all' ? 'on' : ''}" href="#/p/bookings?t=all">Semua</a></div><div class="page" id="bl">${PC.skeleton(3)}</div>`
    });
    const args = t === 'today' ? { date: PC.today() } : t === 'up' ? { upcoming: true } : {};
    let rows = await api('bookings.partnerList', args);
    if (t === 'all') rows = rows.reverse();
    $('#bl').innerHTML = (isMedic() ? `<a class="btn ghost block mb" href="#/p/walkin">${icon('plus', 16)} Daftarkan pasien walk-in</a>` : '') + (rows.length ? rows.map(bookingRow).join('') : PC.empty('cal', 'Tidak ada jadwal', 'Pastikan layanan & jadwal praktik sudah diatur.', '<a class="btn" href="#/p/services">Atur layanan</a>'));
    bindBookingActions();
    $('#scan').onclick = () => PC.modal('Check-in dengan kode', `<input class="input code center" id="cc" maxlength="6" placeholder="KODE"><button class="btn block mt" id="go">Check-in</button>`, m => {
      m.querySelector('#go').onclick = e => PC.busy(e.target, async () => { const b = await api('bookings.checkIn', { code: m.querySelector('#cc').value }); PC.closeModal(); PC.toast('Check-in ' + b.petName, 'ok'); location.reload(); });
    });
  }, PR);

  route('/p/walkin', async () => {
    PC.render({ title: 'Pasien walk-in', back: true, nav: 'pbookings', html: `<div class="page"><div class="notice info mb">Pasien yang datang langsung dicatat tanpa komisi platform. Pembayaran tunai/QRIS diterima klinik. Rekam medis tetap tersimpan di RME-H pemilik.</div><form class="card" id="f"></form></div>` });
    const svcs = (await api('services.mine')).filter(s => PC.bool(s.active));
    $('#f').innerHTML = PC.fields([
      { name: 'shareCode', label: 'Nomor ID hewan (14 digit dari kartu ID, jika sudah punya)', placeholder: '5171 1 2612 0001 3', inputmode: 'numeric', help: 'Kosongkan untuk pasien baru: nomor ID dibuat otomatis.' },
      { name: 'ownerName', label: 'Nama pemilik' }, { name: 'ownerPhone', label: 'No. HP pemilik', type: 'tel' }, { name: 'ownerEmail', label: 'Email pemilik (opsional, untuk akses aplikasi)', type: 'email' },
      { name: 'petName', label: 'Nama hewan' }, { name: 'species', label: 'Spesies', type: 'select', options: PC.SPECIES }, { name: 'breed', label: 'Ras' }, { name: 'weightKg', label: 'Berat (kg)', type: 'number', step: '0.01' },
      { name: 'serviceId', label: 'Layanan', type: 'select', options: [['', '-']].concat(svcs.map(s => [s.id, s.name + ' · ' + rp(s.price)])) },
      { name: 'amount', label: 'Total tagihan (Rp)', type: 'number' }, { name: 'payMethod', label: 'Metode bayar', type: 'select', options: [['cash', 'Tunai'], ['qris', 'QRIS klinik'], ['transfer', 'Transfer'], ['debit', 'Debit/kartu']] },
      { name: 'notes', label: 'Keluhan', type: 'textarea' }
    ]) + '<button class="btn block">Daftarkan & buka RME</button>';
    $('#f').onsubmit = e => { e.preventDefault(); PC.busy($('#f .btn'), async () => { const b = await api('bookings.walkIn', await PC.readForm($('#f'))); PC.toast('Pasien terdaftar', 'ok'); location.hash = '#/p/patients/' + b.petId; }); };
  }, PR);

  /* -------------------------- Konsultasi chat -------------------------- */
  /** Bunyi & getar saat ada tawaran konsultasi baru. */
  const alertNew = () => {
    try { if (navigator.vibrate) navigator.vibrate([180, 80, 180]); } catch (e) { }
    try {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      const ctx = PC._actx || (PC._actx = new A()); const o = ctx.createOscillator(), g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination); o.frequency.value = 880; g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
      o.start(); o.stop(ctx.currentTime + 0.5);
    } catch (e) { }
  };

  route('/p/consults', async (p, q) => {
    const t = q.t || 'waiting';
    PC.render({ title: 'Konsultasi', nav: 'pconsults', html: `<div class="tabs">${[['waiting', 'Antrean'], ['active', 'Berlangsung'], ['done', 'Selesai']].map(x => `<a class="tab ${x[0] === t ? 'on' : ''}" href="#/p/consults?t=${x[0]}">${x[1]}</a>`).join('')}</div><div class="page" id="cl">${PC.skeleton(3)}</div>` });
    const row = c => `<a class="card click" href="#/p/consults/${c.id}" style="display:block;color:inherit"><div class="row between"><b class="small">${esc(c.petName)} (${esc(c.petSpecies)}) · ${esc(c.ownerName)}</b>${PC.badge(c.status)}</div><p class="small mt">${esc(c.complaint)}</p><p class="tiny muted mt">${PC.datetime(c.createdAt)} · ${rp(c.amount)}${c.parentId ? ' · lanjutan gratis' : ''}${c.takenOver ? ' · diambil alih' : ''}</p></a>`;
    if (t !== 'waiting') {
      const rows = await api('consult.mine', { status: t });
      $('#cl').innerHTML = rows.length ? rows.map(row).join('') : PC.empty('chat', 'Tidak ada konsultasi', '');
      return;
    }
    let known = null, timer = null, ends = {};
    PC.onLeave(() => { clearTimeout(timer); clearInterval(cd); });
    const cd = setInterval(() => $$('[data-end]').forEach(el => { const s = Math.max(0, Math.ceil((Number(el.dataset.end) - Date.now()) / 1000)); el.textContent = s + ' dtk'; el.closest('.offer') && el.closest('.offer').style.setProperty('--p', (s / (PC.state.settings.dispatchSeconds || 30)).toFixed(3)); if (!s) { clearTimeout(timer); load(); } }), 500);
    const load = async () => {
      let qd;
      try { qd = await api('consult.queue', {}, { silent: true }); } catch (e) { timer = setTimeout(load, 8000); return; }
      const ids = qd.offers.concat(qd.open).map(c => c.id);
      if (known && ids.some(id => known.indexOf(id) < 0)) alertNew();
      known = ids;
      qd.offers.forEach(c => { if (!ends[c.id] && c.offerSecondsLeft !== null && c.offerSecondsLeft !== undefined) ends[c.id] = Date.now() + c.offerSecondsLeft * 1000; });
      if (!$('#cl')) return;
      const offerCard = c => `<div class="card offer" style="--p:1"><div class="row between"><b class="small">${esc(c.petName)} (${esc(c.petSpecies)}) · ${esc(c.ownerName)}</b>${ends[c.id] ? `<span class="badge warn" data-end="${ends[c.id]}">${c.offerSecondsLeft} dtk</span>` : '<span class="badge warn">Menunggu</span>'}</div><p class="small mt">${esc(c.complaint)}</p><p class="tiny muted mt">${rp(Number(c.amount) + Number(c.discount || 0))}${c.parentId ? ' · lanjutan gratis' : ''}</p><div class="grid2 mt"><button class="btn" data-acc="${c.id}">Terima</button><button class="btn line" data-dec="${c.id}">Tolak</button></div></div>`;
      const openCard = c => `<div class="card"><div class="row between"><b class="small">${esc(c.petName)} (${esc(c.petSpecies)})</b><span class="badge">${c.mode === 'any' ? 'Dokter mana saja' : 'Diambil alih'}</span></div><p class="small mt">${esc(c.complaint)}</p><p class="tiny muted mt">${PC.datetime(c.broadcastAt || c.createdAt)} · ${rp(Number(c.amount) + Number(c.discount || 0))}${c.requestedName ? ' · awalnya untuk ' + esc(c.requestedName) : ''}</p><div class="row mt"><a class="btn sm line" href="#/p/consults/${c.id}">Lihat</a><button class="btn sm" data-acc="${c.id}" style="flex:1">${icon('bolt', 14)} Ambil</button></div></div>`;
      $('#cl').innerHTML = `${qd.online ? '' : `<a class="notice mb" href="#/p/home" style="color:inherit">${icon('siren', 18)}<div><b>Kamu sedang offline</b><p class="small mt">Hanya tawaran untukmu yang tampil. Aktifkan Online di Beranda untuk menerima konsultasi terbuka.</p></div></a>`}
        ${qd.active.length ? `<div class="section"><div class="section-head"><h3>Sedang berlangsung</h3></div>${qd.active.map(row).join('')}</div>` : ''}
        <div class="section"><div class="section-head"><h3>Untuk Anda</h3><span class="tiny muted">respons ≤ ${PC.state.settings.dispatchSeconds || 30} detik</span></div>${qd.offers.length ? qd.offers.map(offerCard).join('') : '<p class="small muted">Belum ada pasien yang memilih Anda.</p>'}</div>
        <div class="section"><div class="section-head"><h3>Terbuka — siapa cepat dia dapat</h3></div>${qd.open.length ? qd.open.map(openCard).join('') : '<p class="small muted">Tidak ada konsultasi terbuka.</p>'}</div>
        ${qd.scheduled.length ? `<div class="section"><div class="section-head"><h3>Terjadwal untuk Anda</h3></div>${qd.scheduled.map(c => `<div class="card"><div class="row between"><b class="small">${esc(c.petName)} · ${esc(c.ownerName)}</b><span class="badge">${PC.datetime(c.scheduledAt)}</span></div><p class="small mt">${esc(c.complaint)}</p></div>`).join('')}</div>` : ''}`;
      $$('[data-acc]').forEach(b => b.onclick = () => PC.busy(b, async () => {
        try { await api('consult.accept', { id: b.dataset.acc }, { silent: true }); location.hash = '#/p/consults/' + b.dataset.acc; }
        catch (e) { PC.toast(/diambil|akses/.test(e.message) ? 'Sudah diambil dokter lain' : e.message, 'bad'); clearTimeout(timer); load(); }
      }));
      $$('[data-dec]').forEach(b => b.onclick = () => PC.busy(b, async () => { await api('consult.decline', { id: b.dataset.dec }); clearTimeout(timer); load(); }));
      timer = setTimeout(load, 5000);
    };
    load();
  }, PR);

  route('/p/consults/:id', p => PC.chatRoom(p.id, true), PR);

  /** Modal akhir konsultasi: ringkasan, diagnosis, resep, rujukan. */
  PC.finishConsultModal = (c) => {
    PC.modal('Ringkasan konsultasi', `<form id="ff">${PC.fields([
      { name: 'summary', label: 'Ringkasan & saran untuk pemilik', type: 'textarea', required: true },
      { name: 'diagnosisCode', label: 'Kode diagnosis', placeholder: 'opsional' }, { name: 'diagnosisName', label: 'Diagnosis kerja' },
      { name: 'outcome', label: 'Tindak lanjut', type: 'select', options: [['home_care', 'Perawatan di rumah'], ['prescription', 'E-resep'], ['referral', 'Rujuk ke klinik']] }
    ])}
    <div id="rxbox" class="hidden"><h3 class="mb">E-resep</h3><div id="rxitems"></div><button type="button" class="btn sm line" id="addrx">+ Obat</button>${PC.fields([{ name: 'rxNotes', label: 'Catatan resep' }])}</div>
    <div id="refbox" class="hidden"><label class="field"><span>Klinik rujukan</span><select class="input" name="referralPartnerId" id="refsel"><option value="">Memuat…</option></select></label></div>
    <button class="btn block mt">Akhiri sesi</button></form>`, m => {
      const addItem = () => $('#rxitems', m).insertAdjacentHTML('beforeend', `<div class="card flat mb rxi"><div class="grid2"><input class="input" placeholder="Nama obat" data-k="name"><input class="input" placeholder="Dosis (mis. 1/4 tab)" data-k="dose"><input class="input" placeholder="Frekuensi (2x sehari)" data-k="freq"><input class="input" placeholder="Rute (oral)" data-k="route"><input class="input" type="number" placeholder="Hari" data-k="days"><input class="input" type="number" placeholder="Jumlah" data-k="qty"></div></div>`);
      addItem();
      $('#addrx', m).onclick = addItem;
      const sel = m.querySelector('[name=outcome]');
      sel.onchange = async () => {
        $('#rxbox', m).classList.toggle('hidden', sel.value !== 'prescription');
        $('#refbox', m).classList.toggle('hidden', sel.value !== 'referral');
        if (sel.value === 'referral') { const r = await api('partners.search', { type: 'clinic', limit: 50 }); $('#refsel', m).innerHTML = r.items.map(x => `<option value="${x.id}">${esc(x.name)} · ${esc(x.city)}</option>`).join(''); }
      };
      m.querySelector('form').onsubmit = e => {
        e.preventDefault();
        PC.busy(m.querySelector('.btn.block'), async () => {
          const d = await PC.readForm(m.querySelector('form'));
          d.id = c.id;
          d.items = $$('.rxi', m).map(row => { const o = {}; $$('[data-k]', row).forEach(i => { o[i.dataset.k] = i.value; }); return o; }).filter(o => o.name);
          const r = await api('consult.finish', d);
          PC.closeModal();
          if (r.prescription && r.prescription.warnings && r.prescription.warnings.length) PC.modal('Peringatan obat', `<div class="notice bad">${r.prescription.warnings.map(esc).join('<br>')}</div><p class="small muted mt">Resep sudah tersimpan. Tambahkan addendum di rekam medis jika perlu koreksi.</p>`);
          else location.reload();
        });
      };
    });
  };

  /* --------------------------- Pasien & RME --------------------------- */
  route('/p/patients', () => location.replace('#/p/scan'), PR);

  route('/p/patients/:id', async (p) => {
    PC.render({ title: 'Rekam medis', back: true, nav: 'pmenu', html: `<div id="rm">${PC.skeleton(4)}</div>` });
    const d = await api('pets.get', { id: p.id });
    const pet = d.pet;
    $('#rm').innerHTML = `<div class="card" style="border-radius:0"><div class="row">${PC.avatar(pet.name, pet.photo, 'lg')}<div class="grow"><h2>${esc(pet.name)}</h2><p class="small muted">${esc(pet.species)} ${esc(pet.breed || '')} · ${esc(pet.sex || '')} · ${esc(pet.age || '')} · ${pet.weightKg || '-'} kg</p><p class="small">Pemilik: ${esc(pet.owner.name)} · ${esc(pet.owner.phone || '')}</p><p class="tiny muted mono">ID ${esc(PC.petNo(pet.shareCode))}</p></div></div>
      ${pet.allergies ? `<div class="notice bad mt">Alergi: ${esc(pet.allergies)}</div>` : ''}${pet.chronic ? `<div class="notice mt">Kronis: ${esc(pet.chronic)}</div>` : ''}${pet.behaviorNotes ? `<p class="small mt">Perilaku: ${esc(pet.behaviorNotes)}</p>` : ''}</div>
      <div class="page">${isMedic() ? '' : '<div class="notice info mb small">Mode lihat: hanya dokter hewan/klinik yang dapat menulis rekam medis.</div>'}<div class="grid2 ${isMedic() ? '' : 'hidden'}"><button class="btn" id="addrec">${icon('plus', 16)} Catatan SOAP</button><button class="btn ghost" id="addrx">${icon('doc', 16)} E-resep</button><button class="btn ghost" id="addvax">${icon('syringe', 16)} Vaksin</button><button class="btn ghost" id="addinp">${icon('bed', 16)} Rawat inap</button></div>
      <div class="section"><div class="section-head"><h3>Riwayat</h3></div><div class="timeline">${d.records.map(r => `<div class="tl-item">${PC.recordCard(r)}${!PC.bool(r.locked) || true ? `<button class="linkbtn tiny" data-add="${r.id}">+ addendum</button>` : ''}</div>`).join('') || '<p class="muted small">Belum ada catatan.</p>'}</div></div>
      <div class="section"><div class="section-head"><h3>Vaksin & parasit</h3></div>${d.vaccines.map(v => `<p class="small">${esc(v.name)} · ${PC.date(v.date)} · ${esc(v.partnerName || 'pemilik')}${v.nextDue ? ' → ' + PC.date(v.nextDue) : ''}</p>`).join('') || '<p class="muted small">Belum ada.</p>'}</div>
      <div class="section"><div class="section-head"><h3>Berat badan</h3></div><div class="card">${PC.lineChart(d.weights.map(w => ({ x: PC.date(w.date).replace(/ \d{4}$/, ''), y: Number(w.weightKg) })).slice(-10), 'kg')}</div></div>
      <div class="section"><div class="section-head"><h3>Resep</h3></div>${d.prescriptions.map(PC.rxCard).join('') || '<p class="muted small">Belum ada.</p>'}</div></div>`;
    $('#addrec').onclick = () => PC.modal('Catatan SOAP', `<form id="rf">${PC.fields([{ name: 'type', label: 'Jenis', type: 'select', options: [['visit', 'Kunjungan'], ['inpatient', 'Rawat inap'], ['chat', 'Konsultasi online']] }, { name: 'visitDate', label: 'Tanggal', type: 'date', value: PC.today() }])}<div class="grid2">${PC.fields(SOAP_FIELDS.slice(1, 6))}</div>${PC.fields([SOAP_FIELDS[0], SOAP_FIELDS[6], SOAP_FIELDS[7], SOAP_FIELDS[8], SOAP_FIELDS[9], SOAP_FIELDS[10], SOAP_FIELDS[11]])}<button class="btn block">Simpan</button></form>`, m => {
      m.querySelector('form').onsubmit = e => { e.preventDefault(); PC.busy(m.querySelector('.btn'), async () => { const v = await PC.readForm(m.querySelector('form')); v.petId = pet.id; await api('records.save', v); PC.closeModal(); location.reload(); }); };
    });
    $('#addinp').onclick = () => PC.modal('Lembar rawat inap', `<form id="rf">${PC.fields([{ name: 'visitDate', label: 'Tanggal', type: 'date', value: PC.today() }, { name: 'objective', label: 'Observasi (suhu, makan, minum, BAB/BAK, cairan infus)', type: 'textarea', required: true }, { name: 'plan', label: 'Obat & tindakan per jam', type: 'textarea' }, { name: 'assessment', label: 'Kondisi umum', placeholder: 'mis. membaik / stabil / kritis' }])}<button class="btn block">Simpan</button></form>`, m => {
      m.querySelector('form').onsubmit = e => { e.preventDefault(); PC.busy(m.querySelector('.btn'), async () => { const v = await PC.readForm(m.querySelector('form')); v.petId = pet.id; v.type = 'inpatient'; v.lock = true; await api('records.save', v); PC.closeModal(); location.reload(); }); };
    });
    $('#addvax').onclick = () => PC.modal('Catat vaksin / obat parasit', `<form>${PC.fields([{ name: 'kind', label: 'Jenis', type: 'select', options: [['vaccine', 'Vaksin'], ['deworm', 'Obat cacing'], ['flea', 'Obat kutu']] }, { name: 'name', label: 'Nama produk', required: true }, { name: 'batch', label: 'No. batch' }, { name: 'date', label: 'Tanggal', type: 'date', value: PC.today(), required: true }, { name: 'nextDue', label: 'Jadwal berikutnya', type: 'date' }, { name: 'notes', label: 'Catatan' }])}<button class="btn block">Simpan</button></form>`, m => {
      m.querySelector('form').onsubmit = e => { e.preventDefault(); PC.busy(m.querySelector('.btn'), async () => { const v = await PC.readForm(m.querySelector('form')); v.petId = pet.id; await api('vaccines.save', v); PC.closeModal(); location.reload(); }); };
    });
    $('#addrx').onclick = () => PC.modal('E-resep untuk ' + pet.name, `<div id="items"></div><button class="btn sm line" id="more">+ Obat</button>${PC.fields([{ name: 'notes', label: 'Catatan' }, { name: 'validUntil', label: 'Berlaku sampai', type: 'date', value: PC.today(30) }])}<button class="btn block mt" id="save">Terbitkan resep</button>`, m => {
      const add = () => $('#items', m).insertAdjacentHTML('beforeend', `<div class="card flat mb rxi"><div class="grid2"><input class="input" placeholder="Nama obat" data-k="name"><input class="input" placeholder="Dosis" data-k="dose"><input class="input" placeholder="Frekuensi" data-k="freq"><input class="input" placeholder="Rute" data-k="route"><input class="input" type="number" placeholder="Hari" data-k="days"><input class="input" type="number" placeholder="Jumlah" data-k="qty"></div></div>`);
      add(); $('#more', m).onclick = add;
      $('#save', m).onclick = e => PC.busy(e.target, async () => {
        const items = $$('.rxi', m).map(row => { const o = {}; $$('[data-k]', row).forEach(i => { o[i.dataset.k] = i.value; }); return o; }).filter(o => o.name);
        const r = await api('prescriptions.save', { petId: pet.id, items, notes: m.querySelector('[name=notes]').value, validUntil: m.querySelector('[name=validUntil]').value });
        PC.closeModal();
        if (r.warnings.length) PC.modal('Peringatan obat', `<div class="notice bad">${r.warnings.map(esc).join('<br>')}</div>`); else location.reload();
      });
    });
    $$('[data-add]').forEach(b => b.onclick = () => { const t = prompt('Addendum (koreksi/tambahan catatan):'); if (t) api('records.addendum', { id: b.dataset.add, text: t }).then(() => location.reload()); });
  }, PR);

  /* -------------------------- Layanan & jadwal -------------------------- */
  route('/p/services', async () => {
    PC.render({ title: 'Layanan & jadwal', back: '#/p/home', nav: 'pmenu', actions: `<button class="btn sm" id="new">${icon('plus', 16)} Layanan</button>`, html: `<div class="page" id="sv">${PC.skeleton(3)}</div>` });
    const [svcs, partner] = [await api('services.mine'), me()];
    const sch = await api('schedules.list', { partnerId: partner.id, days: 14 });
    const svcName = {}; svcs.forEach(s => { svcName[s.id] = s.name; });
    $('#sv').innerHTML = `${svcs.map(s => `<div class="card"><div class="row between"><div><span class="badge gray">${esc(PC.CAT[s.category])}</span><b style="display:block;margin-top:4px">${esc(s.name)}</b><p class="small muted">${s.sizePricing ? 'S ' + rp(s.sizePricing.S) + ' · M ' + rp(s.sizePricing.M) + ' · L ' + rp(s.sizePricing.L) : rp(s.price)} · ${s.durationMin} mnt</p></div>${PC.bool(s.active) ? '<span class="badge ok">Aktif</span>' : '<span class="badge gray">Nonaktif</span>'}</div><button class="btn sm line mt" data-edit="${s.id}">Ubah</button></div>`).join('') || PC.empty('cal', 'Belum ada layanan', 'Tambahkan layanan agar pemilik bisa membuat janji.')}
      <div class="section"><div class="section-head"><h3>Jadwal 14 hari</h3><button class="btn sm" id="gen">Buat jadwal berulang</button></div>
      ${sch.length ? `<div class="card tbl-wrap"><table class="tbl"><tr><th>Tanggal</th><th>Jam</th><th>Layanan</th><th class="num">Terisi</th><th></th></tr>${sch.map(s => `<tr><td>${PC.date(s.date)}</td><td>${esc(s.start)}–${esc(s.end)}</td><td>${esc(svcName[s.serviceId] || 'Semua layanan')}</td><td class="num">${s.booked}/${s.quota}</td><td>${Number(s.booked) ? '' : `<button class="linkbtn tiny" data-del="${s.id}">hapus</button>`}</td></tr>`).join('')}</table></div>` : '<p class="muted small">Belum ada jadwal.</p>'}</div>`;
    const form = (s) => PC.modal(s ? 'Ubah layanan' : 'Layanan baru', `<form>${PC.fields([
      { name: 'category', label: 'Kategori', type: 'select', options: Object.entries(PC.CAT).filter(c => c[0] !== 'consult_chat'), required: true },
      { name: 'name', label: 'Nama layanan', required: true }, { name: 'description', label: 'Deskripsi', type: 'textarea' },
      { name: 'price', label: 'Harga (Rp)', type: 'number', required: true }, { name: 'durationMin', label: 'Durasi (menit)', type: 'number', value: 30 },
      { name: 'sizeS', label: 'Harga ukuran S <5kg (opsional)', type: 'number' }, { name: 'sizeM', label: 'Harga ukuran M 5-15kg', type: 'number' }, { name: 'sizeL', label: 'Harga ukuran L >15kg', type: 'number' },
      { name: 'active', label: 'Aktif', type: 'checkbox', value: true }
    ], s ? Object.assign({}, s, s.sizePricing ? { sizeS: s.sizePricing.S, sizeM: s.sizePricing.M, sizeL: s.sizePricing.L } : {}) : {})}<button class="btn block">Simpan</button></form>`, m => {
      m.querySelector('form').onsubmit = e => {
        e.preventDefault();
        PC.busy(m.querySelector('.btn'), async () => {
          const d = await PC.readForm(m.querySelector('form'));
          if (s) d.id = s.id;
          if (d.sizeS || d.sizeM || d.sizeL) d.sizePricing = { S: d.sizeS || d.price, M: d.sizeM || d.price, L: d.sizeL || d.price };
          await api('services.save', d); PC.closeModal(); location.reload();
        });
      };
    });
    $('#new').onclick = () => form(null);
    $$('[data-edit]').forEach(b => b.onclick = () => form(svcs.find(s => s.id === b.dataset.edit)));
    $$('[data-del]').forEach(b => b.onclick = async () => { await api('schedules.delete', { id: b.dataset.del }); location.reload(); });
    $('#gen').onclick = () => PC.modal('Jadwal berulang', `<form><p class="small muted mb">Pilih hari praktik:</p><div class="chips mb">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((h, i) => `<label class="chip"><input type="checkbox" value="${i + 1}" ${i < 6 ? 'checked' : ''} style="margin-right:4px">${h}</label>`).join('')}</div>${PC.fields([
      { name: 'serviceId', label: 'Untuk layanan', type: 'select', options: [['', 'Semua layanan']].concat(svcs.map(s => [s.id, s.name])) },
      { name: 'start', label: 'Mulai', type: 'time', value: '09:00', required: true }, { name: 'end', label: 'Selesai', type: 'time', value: '12:00', required: true },
      { name: 'quota', label: 'Kuota per sesi', type: 'number', value: 8, required: true }, { name: 'days', label: 'Untuk berapa hari ke depan', type: 'number', value: 14 }, { name: 'location', label: 'Lokasi/ruang', placeholder: me().name }
    ])}<button class="btn block">Buat jadwal</button></form>`, m => {
      m.querySelector('form').onsubmit = e => {
        e.preventDefault();
        PC.busy(m.querySelector('.btn'), async () => {
          const d = await PC.readForm(m.querySelector('form'));
          d.weekdays = $$('.chips input:checked', m).map(i => Number(i.value));
          const r = await api('schedules.generate', d); PC.closeModal(); PC.toast(r.created + ' sesi dibuat', 'ok'); location.reload();
        });
      };
    });
  }, PR);

  /* ---------------------------- Produk & toko ---------------------------- */
  route('/p/products', async () => {
    PC.render({ title: 'Produk & stok', back: '#/p/home', nav: 'pmenu', actions: `<button class="btn sm" id="new">${icon('plus', 16)} Produk</button>`, html: `<div class="page" id="pl">${PC.skeleton(3)}</div>` });
    const rows = await api('products.mine');
    const CATS = [['food', 'Pakan'], ['treat', 'Snack'], ['accessory', 'Aksesori'], ['vitamin', 'Vitamin'], ['grooming', 'Perawatan'], ['medicine_otc', 'Obat bebas'], ['medicine_rx', 'Obat keras (resep)'], ['other', 'Lainnya']];
    $('#pl').innerHTML = rows.length ? `<div class="card tbl-wrap"><table class="tbl"><tr><th>Produk</th><th class="num">Harga</th><th class="num">Stok</th><th>Status</th><th></th></tr>${rows.map(x => `<tr><td><b>${esc(x.name)}</b><br><span class="tiny muted">${esc((CATS.find(c => c[0] === x.category) || [])[1] || x.category)}</span></td><td class="num">${rp(x.price)}</td><td class="num" style="color:${Number(x.stock) < 5 ? 'var(--bad)' : 'inherit'}">${x.stock}</td><td>${PC.bool(x.listed) ? '<span class="badge ok">Dijual online</span>' : '<span class="badge gray">Stok internal</span>'}</td><td><button class="linkbtn small" data-edit="${x.id}">Ubah</button></td></tr>`).join('')}</table></div>` : PC.empty('bag', 'Belum ada produk', 'Tambahkan produk untuk dijual di aplikasi atau sebagai stok obat klinik.');
    const form = x => PC.modal(x ? 'Ubah produk' : 'Produk baru', `<form>${PC.fields([{ name: 'photo', label: 'Foto', type: 'file' }, { name: 'name', label: 'Nama', required: true }, { name: 'category', label: 'Kategori', type: 'select', options: CATS }, { name: 'species', label: 'Untuk spesies', placeholder: 'kucing, anjing' }, { name: 'price', label: 'Harga (Rp)', type: 'number', required: true }, { name: 'stock', label: 'Stok', type: 'number', required: true }, { name: 'description', label: 'Deskripsi', type: 'textarea' }, { name: 'listed', label: 'Tampilkan di toko online', type: 'checkbox', value: true }, { name: 'active', label: 'Aktif', type: 'checkbox', value: true }], x || {})}<button class="btn block">Simpan</button></form>`, m => {
      m.querySelector('form').onsubmit = e => { e.preventDefault(); PC.busy(m.querySelector('.btn'), async () => { const d = await PC.readForm(m.querySelector('form')); if (x) d.id = x.id; await api('products.save', d); PC.closeModal(); location.reload(); }); };
    });
    $('#new').onclick = () => form(null);
    $$('[data-edit]').forEach(b => b.onclick = () => form(rows.find(r => r.id === b.dataset.edit)));
  }, PR);

  route('/p/orders', async (p, q) => {
    const t = q.t || 'paid';
    PC.render({ title: 'Pesanan toko', back: '#/p/home', nav: 'pmenu', html: `<div class="tabs">${[['paid', 'Baru'], ['processing', 'Diproses'], ['shipped', 'Dikirim'], ['delivered', 'Selesai']].map(x => `<a class="tab ${x[0] === t ? 'on' : ''}" href="#/p/orders?t=${x[0]}">${x[1]}</a>`).join('')}</div><div class="page" id="ol">${PC.skeleton(3)}</div>` });
    const rows = await api('orders.partnerList', { status: t });
    $('#ol').innerHTML = rows.length ? rows.map(o => `<div class="card"><div class="row between"><b class="small">${esc(o.ownerName)}</b>${PC.badge(o.status)}</div><p class="tiny muted">${PC.datetime(o.createdAt)} · ${esc(o.id)}</p>
      <ul class="small">${o.items.map(i => `<li>${esc(i.name)} ×${i.qty} ${i.requiresRx ? '<span class="badge warn">resep</span>' : ''}</li>`).join('')}</ul>
      ${o.prescription ? `<div class="notice info small">E-resep terlampir: ${(o.prescription.items || []).map(i => esc(i.name)).join(', ')} · berlaku s.d. ${PC.date(o.prescription.validUntil)}</div>` : ''}
      <p class="small mt">${icon('pin', 14)} ${esc(o.address)}</p><div class="row between mt"><b>${rp(o.total)}</b><div class="row">
      ${o.status === 'paid' ? `<button class="btn sm" data-st="processing" data-id="${o.id}">Proses</button><button class="btn sm danger" data-st="cancelled" data-id="${o.id}">Tolak</button>` : ''}
      ${o.status === 'processing' ? `<button class="btn sm" data-ship="${o.id}">Kirim</button>` : ''}</div></div></div>`).join('') : PC.empty('store', 'Tidak ada pesanan', '');
    $$('[data-st]').forEach(b => b.onclick = () => PC.busy(b, async () => { let reason = ''; if (b.dataset.st === 'cancelled') { reason = prompt('Alasan menolak:'); if (reason === null) return; } await api('orders.updateStatus', { id: b.dataset.id, status: b.dataset.st, reason }); location.reload(); }));
    $$('[data-ship]').forEach(b => b.onclick = () => PC.modal('Kirim pesanan', `<form>${PC.fields([{ name: 'courier', label: 'Kurir', type: 'select', options: ['GoSend', 'GrabExpress', 'JNE', 'J&T', 'SiCepat', 'Kurir toko'] }, { name: 'trackingNo', label: 'No. resi / booking' }])}<button class="btn block">Tandai dikirim</button></form>`, m => {
      m.querySelector('form').onsubmit = e => { e.preventDefault(); PC.busy(m.querySelector('.btn'), async () => { const d = await PC.readForm(m.querySelector('form')); d.id = b.dataset.ship; d.status = 'shipped'; await api('orders.updateStatus', d); PC.closeModal(); location.reload(); }); };
    }));
  }, PR);

  /* ------------------------------ Lab ------------------------------ */
  route('/p/labs', async () => {
    PC.render({ title: 'Order lab', back: '#/p/home', nav: 'pmenu', html: `<div class="page" id="ll">${PC.skeleton(3)}</div>` });
    const rows = await api('lab.partnerList');
    $('#ll').innerHTML = rows.length ? rows.map(l => `<div class="card"><div class="row between"><b class="small">${esc(l.petName)} (${esc(l.petSpecies)})</b>${PC.badge(l.status)}</div><p class="tiny muted">${PC.datetime(l.createdAt)} · kode hewan ${esc(l.shareCode)}</p><p class="small mt">${(l.tests || []).map(t => esc(t.name)).join(', ')}</p><button class="btn sm mt" data-res="${l.id}">${l.status === 'released' ? 'Lihat / ubah hasil' : 'Input hasil'}</button></div>`).join('') : PC.empty('flask', 'Belum ada order lab', 'Tambahkan pemeriksaan dengan kategori "Lab" di menu Layanan.');
    $$('[data-res]').forEach(b => b.onclick = () => {
      const l = rows.find(r => r.id === b.dataset.res);
      const res = (l.results && l.results.length ? l.results : (l.tests || []).map(t => ({ name: t.name })));
      PC.modal('Hasil lab ' + l.petName, `<div id="rr">${res.map(r => rowHtml(r)).join('')}</div><button class="btn sm line" id="more">+ Parameter</button>
        ${PC.fields([{ name: 'verifiedBy', label: 'Diverifikasi oleh (nama dokter/analis)', value: l.verifiedBy }, { name: 'resultFile', label: 'Dokumen hasil (PDF/foto, rahasia)', type: 'file', accept: 'application/pdf,image/*', private: true }])}
        <div class="grid2 mt"><button class="btn line" id="draft">Simpan draf</button><button class="btn" id="rel">Rilis ke pemilik</button></div>`, m => {
        function rowHtml(r) { return `<div class="card flat mb lr"><div class="grid2"><input class="input" data-k="name" placeholder="Parameter" value="${esc(r.name || '')}"><input class="input" data-k="value" placeholder="Hasil" value="${esc(r.value || '')}"><input class="input" data-k="unit" placeholder="Satuan" value="${esc(r.unit || '')}"><input class="input" data-k="normal" placeholder="Nilai rujukan" value="${esc(r.normal || '')}"><select class="input" data-k="flag">${['N', 'H', 'L'].map(f => `<option ${r.flag === f ? 'selected' : ''}>${f}</option>`).join('')}</select></div></div>`; }
        $('#more', m).onclick = () => $('#rr', m).insertAdjacentHTML('beforeend', rowHtml({}));
        const save = release => async () => {
          const results = $$('.lr', m).map(row => { const o = {}; $$('[data-k]', row).forEach(i => { o[i.dataset.k] = i.value; }); return o; }).filter(o => o.name);
          let fileId = '';
          const f = m.querySelector('[name=resultFile]');
          if (f.files[0]) fileId = (await PC.upload(f.files[0], true, 'lab', l.id)).id;
          await api('lab.saveResult', { id: l.id, results, verifiedBy: m.querySelector('[name=verifiedBy]').value, resultFileId: fileId, release });
          PC.closeModal(); PC.toast(release ? 'Hasil dirilis ke pemilik' : 'Draf tersimpan', 'ok'); location.reload();
        };
        $('#draft', m).onclick = e => PC.busy(e.target, save(false));
        $('#rel', m).onclick = e => PC.busy(e.target, save(true));
      });
      function rowHtml(r) { return `<div class="card flat mb lr"><div class="grid2"><input class="input" data-k="name" placeholder="Parameter" value="${esc(r.name || '')}"><input class="input" data-k="value" placeholder="Hasil" value="${esc(r.value || '')}"><input class="input" data-k="unit" placeholder="Satuan" value="${esc(r.unit || '')}"><input class="input" data-k="normal" placeholder="Nilai rujukan" value="${esc(r.normal || '')}"><select class="input" data-k="flag">${['N', 'H', 'L'].map(f => `<option ${r.flag === f ? 'selected' : ''}>${f}</option>`).join('')}</select></div></div>`; }
    });
  }, PR);

  /* ------------------------------ Event ------------------------------ */
  route('/p/events', async () => {
    PC.render({ title: 'Event saya', back: '#/p/home', nav: 'pmenu', actions: `<button class="btn sm" id="new">${icon('plus', 16)} Event</button>`, html: `<div class="page" id="el">${PC.skeleton(2)}</div>` });
    const all = await api('events.list', {});
    const rows = all.filter(e => e.partnerId === me().id);
    $('#el').innerHTML = rows.length ? rows.map(e => `<div class="card"><div class="row between"><b>${esc(e.title)}</b><span class="badge">${PC.date(e.date)}</span></div><p class="small muted">${esc(e.location)} · ${Number(e.price) ? rp(e.price) : 'Gratis'} · terisi ${e.booked}/${e.quota}</p><button class="btn sm line mt" data-edit="${e.id}">Ubah</button></div>`).join('') : PC.empty('gift', 'Belum ada event', 'Buat event (vaksin massal, kelas perilaku) untuk menarik pelanggan baru.');
    const form = e => PC.modal(e ? 'Ubah event' : 'Event baru', `<form>${PC.fields([{ name: 'title', label: 'Judul', required: true }, { name: 'description', label: 'Deskripsi', type: 'textarea' }, { name: 'date', label: 'Tanggal', type: 'date', required: true }, { name: 'time', label: 'Jam', type: 'time' }, { name: 'city', label: 'Kota', value: me().city }, { name: 'location', label: 'Lokasi' }, { name: 'price', label: 'Harga tiket (0 = gratis)', type: 'number', value: 0, required: true }, { name: 'quota', label: 'Kuota', type: 'number', required: true }, { name: 'photo', label: 'Poster', type: 'file' }, { name: 'active', label: 'Aktif', type: 'checkbox', value: true }], e || {})}<button class="btn block">Simpan</button></form>`, m => {
      m.querySelector('form').onsubmit = ev => { ev.preventDefault(); PC.busy(m.querySelector('.btn'), async () => { const d = await PC.readForm(m.querySelector('form')); if (e) d.id = e.id; await api('events.save', d); PC.closeModal(); location.reload(); }); };
    });
    $('#new').onclick = () => form(null);
    $$('[data-edit]').forEach(b => b.onclick = () => form(rows.find(r => r.id === b.dataset.edit)));
  }, PR);

  /* ------------------------------ Dompet ------------------------------ */
  route('/p/wallet', async () => {
    PC.render({ title: 'Dompet & pencairan', nav: 'pwallet', html: `<div class="page" id="wl">${PC.skeleton(3)}</div>` });
    const w = await api('wallet.summary');
    const label = { booking: 'Reservasi', consult: 'Chat', order: 'Toko', lab: 'Lab', event: 'Event' };
    $('#wl').innerHTML = `<div class="card" style="background:var(--brand);color:#fff"><p class="small" style="opacity:.85">Saldo tersedia</p><p style="font-size:28px;font-weight:800">${rp(w.available)}</p><p class="tiny" style="opacity:.85">Ditahan ${rp(w.held)} · dalam pencairan ${rp(w.inPayout)} · sudah cair ${rp(w.paidOut)}</p>
      <button class="btn mt" id="po" style="background:#fff;color:var(--brand)" ${w.available >= w.minPayout && w.bankReady ? '' : 'disabled'}>Cairkan saldo</button>${w.bankReady ? '' : '<p class="tiny mt">Lengkapi rekening di Profil.</p>'}</div>
      <p class="tiny muted mt">Dana ditahan hingga layanan selesai (escrow), lalu tersedia untuk dicairkan. Minimal pencairan ${rp(w.minPayout)}. Total komisi platform: ${rp(w.commissionTotal)}.</p>
      <div class="section"><div class="section-head"><h3>Riwayat pencairan</h3></div>${w.payouts.length ? `<div class="card">${w.payouts.map(x => `<div class="list-item"><div class="grow"><b class="small">${rp(x.amount)}</b><p class="tiny muted">${PC.date(x.createdAt)} · ${esc(x.note)}</p></div>${PC.badge(x.status)}</div>`).join('')}</div>` : '<p class="muted small">Belum ada.</p>'}</div>
      <div class="section"><div class="section-head"><h3>Mutasi</h3></div>${w.ledger.length ? `<div class="card tbl-wrap"><table class="tbl"><tr><th>Tanggal</th><th>Jenis</th><th class="num">Bruto</th><th class="num">Komisi</th><th class="num">Bersih</th><th>Status</th></tr>${w.ledger.map(l => `<tr><td>${PC.date(l.createdAt)}</td><td>${esc(label[l.refType] || l.refType)}</td><td class="num">${rp(l.gross)}</td><td class="num">-${rp(l.commission)}</td><td class="num"><b>${rp(l.net)}</b></td><td><span class="badge ${l.status === 'available' ? 'ok' : l.status === 'held' ? 'warn' : 'gray'}">${esc({ held: 'Ditahan', available: 'Tersedia', in_payout: 'Dicairkan', paid_out: 'Cair', cancelled: 'Batal' }[l.status] || l.status)}</span></td></tr>`).join('')}</table></div>` : '<p class="muted small">Belum ada transaksi.</p>'}</div>`;
    $('#po').onclick = e => PC.busy(e.target, async () => { await api('wallet.requestPayout'); PC.toast('Pencairan diajukan', 'ok'); location.reload(); });
  }, PR);

  route('/p/report', async (p, q) => {
    PC.render({ title: 'Laporan', back: '#/p/home', nav: 'pmenu', html: `<div class="page"><div class="filters"><input class="input" type="date" id="from" value="${q.from || PC.today(-30)}"><input class="input" type="date" id="to" value="${q.to || PC.today()}"><button class="btn" id="go">Tampilkan</button></div><div id="rp">${PC.skeleton(3)}</div></div>` });
    $('#go').onclick = () => { location.hash = `#/p/report?from=${$('#from').value}&to=${$('#to').value}`; };
    const r = await api('partner.report', { from: $('#from').value, to: $('#to').value });
    const days = Object.keys(r.daily).sort(); const max = Math.max(1, ...Object.values(r.daily));
    $('#rp').innerHTML = `<div class="grid2"><div class="card stat"><span>Kunjungan</span><b>${r.visits}</b></div><div class="card stat"><span>Walk-in</span><b>${r.walkIns}</b></div><div class="card stat"><span>Pendapatan aplikasi (bersih)</span><b class="small">${rp(r.appRevenueNet)}</b></div><div class="card stat"><span>Pendapatan walk-in</span><b class="small">${rp(r.walkInRevenue)}</b></div><div class="card stat"><span>Konsultasi selesai</span><b>${r.consults}</b></div><div class="card stat"><span>Rating</span><b>${Number(r.rating || 0).toFixed(1)} <span class="tiny muted">(${r.ratingCount})</span></b></div></div>
      <div class="card mt"><h3>Kunjungan per hari</h3>${days.length ? `<div class="bars">${days.map(d => `<div title="${d}: ${r.daily[d]}" style="height:${r.daily[d] / max * 100}%"></div>`).join('')}</div><p class="tiny muted">${PC.date(days[0])} – ${PC.date(days[days.length - 1])}</p>` : '<p class="muted small">Belum ada data.</p>'}</div>
      <div class="card mt"><h3 class="mb">Diagnosis terbanyak</h3>${r.topDiagnoses.length ? r.topDiagnoses.map(d => `<div class="mb"><div class="row between small"><span>${esc(d.name)}</span><b>${d.count}</b></div><div class="hbar"><i style="width:${d.count / r.topDiagnoses[0].count * 100}%"></i></div></div>`).join('') : '<p class="muted small">Belum ada.</p>'}</div>
      <div class="card mt"><h3 class="mb">Per kategori</h3>${Object.entries(r.byCategory).map(([k, v]) => `<div class="row between small"><span>${esc(PC.CAT[k] || k)}</span><b>${v}</b></div>`).join('') || '<p class="muted small">Belum ada.</p>'}</div>`;
  }, PR);

  /* ------------------------------ Profil & menu ------------------------------ */
  route('/p/profile', async () => {
    PC.render({ title: 'Profil mitra', back: '#/p/menu', nav: 'pmenu', html: `<div class="page"><form class="card" id="f">${PC.skeleton(3)}</form></div>` });
    const r = await refreshMe();
    const p = r.partner;
    $('#f').innerHTML = `<h3 class="mb">Info publik</h3>${PC.fields([{ name: 'photo', label: 'Foto / logo', type: 'file' }, { name: 'name', label: 'Nama praktik', required: true }, { name: 'bio', label: 'Deskripsi', type: 'textarea' }, { name: 'city', label: 'Kota' }, { name: 'address', label: 'Alamat', type: 'textarea' }, { name: 'lat', label: 'Latitude (untuk fitur terdekat)', type: 'number', step: 'any' }, { name: 'lng', label: 'Longitude', type: 'number', step: 'any' }, { name: 'phone', label: 'Telepon' }, { name: 'specialties', label: 'Keahlian (pisahkan koma)', placeholder: 'kucing, kulit, bedah' }, { name: 'species', label: 'Spesies dilayani (pisahkan koma)' }, { name: 'open24h', label: 'Buka 24 jam (tampil di menu darurat)', type: 'checkbox' }, { name: 'homeVisit', label: 'Melayani kunjungan ke rumah', type: 'checkbox' }, isMedic() ? { name: 'chatPrice', label: 'Tarif chat dokter (Rp, 0 = tidak menerima chat)', type: 'number' } : null], p)}
      <a class="list-item mt2" href="#/p/onboarding" style="color:inherit"><span style="color:var(--brand)">${icon('shield', 20)}</span><span class="grow"><b class="small">Data legal, izin & rekening</b><span class="tiny muted" style="display:block">SIP DRH, NIB, NPWP, rekening pencairan · diverifikasi admin</span></span>${PC.badge(PC.bool(p.verified) ? 'verified' : p.onboardingStatus || 'draft')}</a>
      <button class="btn block mt">Simpan</button>`;
    $('#f').onsubmit = e => { e.preventDefault(); PC.busy($('#f .btn'), async () => { const d = await PC.readForm($('#f')); await api('partners.update', d); await refreshMe(); PC.toast('Profil tersimpan', 'ok'); }); };
  }, PR);

  route('/p/menu', () => {
    const p = me();
    const item = (href, ic, label) => `<a class="list-item" href="${href}" style="color:inherit"><span style="color:var(--brand)">${icon(ic, 20)}</span><span class="grow">${label}</span><span class="chev">${icon('chev', 16)}</span></a>`;
    PC.render({
      title: 'Menu', nav: 'pmenu', html: `<div class="page"><div class="card">${item('#/p/profile', 'store', 'Profil publik')}${item('#/p/onboarding', 'shield', 'Data legal & verifikasi')}${item('#/p/services', 'cal', 'Layanan & jadwal')}${item('#/p/scan', 'scan', 'Pindai kartu ID hewan')}${isMedic() ? item('#/p/patients', 'doc', 'Pasien & rekam medis') + item('#/p/walkin', 'plus', 'Pasien walk-in') : ''}${PC.hasType(p, ['shop', 'pharmacy', 'clinic', 'vet']) ? item('#/p/products', 'bag', 'Produk & stok') + item('#/p/orders', 'store', 'Pesanan toko') : ''}${PC.hasType(p, ['lab', 'clinic']) ? item('#/p/labs', 'flask', 'Order lab') : ''}${item('#/p/events', 'gift', 'Event')}${item('#/p/report', 'chart', 'Laporan')}${item('#/p/wallet', 'wallet', 'Dompet')}</div>
      <div class="card mt">${item('#/account/profile', 'user', 'Akun saya')}${item('#/account/password', 'lock', 'Ubah password')}${item('#/help', 'chat', 'Bantuan')}<a class="list-item" id="inst" style="color:inherit;cursor:pointer"><span style="color:var(--brand)">${icon('plus', 20)}</span><span class="grow">Pasang aplikasi</span></a></div>
      <button class="btn danger block mt2" id="out">Keluar</button></div>`
    });
    $('#out').onclick = PC.logout; $('#inst').onclick = PC.install;
  }, PR);
})();
