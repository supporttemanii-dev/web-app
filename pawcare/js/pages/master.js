/* PawCare — command center pusat (master). Akses: #/master */
(function () {
  const { esc, icon, $, $$, rp, route } = PC;
  const OPEN = { auth: false };

  function shell(tab, html) {
    const tabs = [['dash', 'Nasional'], ['cities', 'Kota & server'], ['broadcast', 'Siarkan'], ['dinas', 'Laporan Dinas'], ['log', 'Riwayat']];
    PC.render({
      noNav: true, top: `<header class="topbar"><b style="color:var(--brand);display:flex;gap:6px;align-items:center">${icon('paw')} Command Center</b><span class="grow"></span><button class="linkbtn small" id="mout">Keluar</button></header>
      <div class="tabs" style="top:56px">${tabs.map(t => `<a class="tab ${t[0] === tab ? 'on' : ''}" href="#/master/${t[0]}">${t[1]}</a>`).join('')}</div>`,
      html: `<div class="page">${html}</div>`
    });
    $('#app').className = 'wide nonav';
    $('#app').style.display = 'block';
    $('#mout').onclick = () => { PC.LS.del('mtoken'); location.hash = '#/master'; };
  }
  const guard = () => { if (!PC.multi) { PC.render({ title: 'Command center', noNav: true, html: PC.empty('gear', 'Mode satu server', 'Isi MASTER_URL di js/config.js untuk mode multi-kota.') }); return false; } if (!PC.LS.get('mtoken', '')) { location.hash = '#/master'; return false; } return true; };

  route('/master', () => {
    if (PC.LS.get('mtoken', '')) { location.hash = '#/master/dash'; return; }
    PC.render({ noNav: true, title: 'Command center', html: `<div class="page"><form class="card" id="f"><h2 class="mb">Masuk admin pusat</h2>${PC.fields([{ name: 'email', label: 'Email', type: 'email', required: true }, { name: 'password', label: 'Password', type: 'password', required: true }])}<button class="btn block">Masuk</button></form></div>` });
    $('#f').onsubmit = e => { e.preventDefault(); PC.busy($('#f .btn'), async () => { const r = await PC.mapi('master.login', await PC.readForm($('#f'))); PC.LS.set('mtoken', r.token); location.hash = '#/master/dash'; }); };
  }, OPEN);

  route('/master/dash', async (p, q) => {
    if (!guard()) return;
    const days = Number(q.days || 30);
    shell('dash', PC.skeleton(4));
    const r = await PC.mapi('master.national', { days });
    const t = r.total;
    const take = t.takeCommission + t.takeBookingFees + t.takeMembership;
    const maxG = Math.max(1, ...r.shards.filter(s => s.ok).map(s => s.data.gmvRange));
    $('.page').innerHTML = `<div class="row between mb"><h2>Ringkasan ${days} hari, ${r.shards.length} kota</h2><select class="input" id="days" style="width:auto">${[7, 30, 90, 365].map(d => `<option value="${d}" ${d === days ? 'selected' : ''}>${d} hari</option>`).join('')}</select></div>
      <div class="grid3"><div class="card stat"><span>GMV ${days} hari</span><b>${rp(t.gmvRange)}</b></div><div class="card stat"><span>Pendapatan platform (total)</span><b>${rp(take)}</b></div><div class="card stat"><span>Transaksi</span><b>${t.transactions}</b></div>
      <div class="card stat"><span>Pemilik terdaftar</span><b>${t.owners}</b></div><div class="card stat"><span>Hewan</span><b>${t.pets}</b></div><div class="card stat"><span>Mitra aktif / menunggu</span><b>${t.partnersVerified} / ${t.partnersPending}</b></div></div>
      <div class="card mt tbl-wrap"><h3 class="mb">Per kota</h3><table class="tbl"><tr><th>Kota</th><th>Status</th><th class="num">GMV ${days} hr</th><th></th><th class="num">Transaksi</th><th class="num">Pemilik</th><th class="num">Tamu dari kota lain</th><th class="num">Mitra</th><th class="num">Komplain</th><th class="num">Pencairan</th></tr>
      ${r.shards.map(s => s.ok ? `<tr><td><b>${esc(s.city)}</b> <span class="tiny muted">${esc(s.code)}</span></td><td><span class="badge ok">online</span></td><td class="num">${rp(s.data.gmvRange)}</td><td style="width:120px"><div class="hbar"><i style="width:${s.data.gmvRange / maxG * 100}%"></i></div></td><td class="num">${s.data.transactions}</td><td class="num">${s.data.owners}</td><td class="num">${s.data.guestOwners}</td><td class="num">${s.data.partnersVerified}${s.data.partnersPending ? ` <span class="badge warn">+${s.data.partnersPending}</span>` : ''}</td><td class="num">${s.data.openDisputes}</td><td class="num">${s.data.payoutRequests}</td></tr>` : `<tr><td><b>${esc(s.city)}</b></td><td colspan="9"><span class="badge bad">gagal</span> <span class="tiny">${esc(s.error)}</span></td></tr>`).join('')}</table></div>
      <p class="tiny muted mt">Data diambil langsung dari setiap server kota saat halaman dibuka. Admin tiap kota mengelola verifikasi mitra, refund, dan pencairan di panel kotanya masing-masing.</p>`;
    $('#days').onchange = e => { location.hash = '#/master/dash?days=' + e.target.value; };
  }, OPEN);

  route('/master/cities', async () => {
    if (!guard()) return;
    shell('cities', PC.skeleton(3));
    const [rows, ping] = await Promise.all([PC.mapi('master.shardsAll'), PC.mapi('master.ping')]);
    const st = {}; ping.forEach(x => { st[x.code] = x; });
    $('.page').innerHTML = `<div class="notice info mb">Setiap kota = 1 akun Google + 1 spreadsheet + 1 Web App. Daftarkan di sini sebelum menjalankan setup() di akun kota tersebut.</div>
      <div class="card tbl-wrap"><table class="tbl"><tr><th>Kode</th><th>Kota</th><th>Akun Google</th><th>Web App URL</th><th>Status</th><th></th></tr>${rows.map(s => `<tr><td><b>${esc(s.code)}</b></td><td>${esc(s.city)}</td><td class="tiny">${esc(s.account)}</td><td class="tiny" style="max-width:260px;word-break:break-all">${esc(s.apiUrl)}</td><td>${!PC.bool(s.active) ? '<span class="badge gray">nonaktif</span>' : st[s.code] && st[s.code].ok ? '<span class="badge ok">online</span>' : `<span class="badge bad">tidak merespons</span>`}</td><td><button class="linkbtn small" data-e="${esc(s.code)}">Ubah</button></td></tr>`).join('')}</table></div>
      <button class="btn mt" id="add">${icon('plus', 16)} Tambah kota</button>`;
    const form = s => PC.modal(s ? 'Ubah kota' : 'Tambah kota', `<form>${PC.fields([{ name: 'code', label: 'Kode 3 huruf (tidak bisa diubah setelah ada data)', required: true, placeholder: 'mis. MKS' }, { name: 'city', label: 'Nama kota', required: true, free: true }, { name: 'account', label: 'Akun Google pengelola', type: 'email' }, { name: 'apiUrl', label: 'Web App URL (/exec)', required: true }, { name: 'notes', label: 'Catatan' }, { name: 'active', label: 'Aktif', type: 'checkbox', value: true }], s || {})}<button class="btn block">Simpan</button></form>`, m => {
      m.querySelector('form').onsubmit = e => { e.preventDefault(); PC.busy(m.querySelector('.btn'), async () => { await PC.mapi('master.saveShard', await PC.readForm(m.querySelector('form'))); PC.closeModal(); location.reload(); }); };
    });
    $('#add').onclick = () => form(null);
    $$('[data-e]').forEach(b => b.onclick = () => form(rows.find(r => r.code === b.dataset.e)));
  }, OPEN);

  route('/master/broadcast', () => {
    if (!guard()) return;
    const KEYS = ['commission_chat', 'commission_clinic', 'commission_homevisit', 'commission_grooming', 'commission_hotel', 'commission_vaccine', 'commission_lab', 'commission_shop', 'commission_event', 'booking_fee', 'shipping_flat', 'consult_accept_minutes', 'consult_duration_minutes', 'followup_days', 'referral_bonus_points', 'points_rate', 'min_payout', 'zoonotic_codes', 'support_whatsapp', 'emergency_tips', 'frontendUrl', 'appName'];
    shell('broadcast', `<div class="card"><h3 class="mb">Pengaturan ke semua kota</h3><form id="fs">${PC.fields([{ name: 'key', label: 'Pengaturan', type: 'select', options: KEYS }, { name: 'value', label: 'Nilai baru', required: true, help: 'Komisi ditulis pecahan: 0.2 = 20%' }])}<button class="btn block">Siarkan</button></form><div id="rs" class="mt"></div></div>
      <div class="card mt"><h3 class="mb">Konten nasional</h3><form id="fc">${PC.fields([{ name: 'table', label: 'Jenis', type: 'select', options: [['Vouchers', 'Voucher'], ['Banners', 'Banner'], ['Articles', 'Artikel'], ['MembershipPlans', 'Paket membership']] }])}<div id="cf"></div><button class="btn block">Siarkan ke semua kota</button></form><div id="rc" class="mt"></div></div>`);
    const FIELDS = {
      Vouchers: [{ name: 'code', label: 'Kode', required: true }, { name: 'type', label: 'Jenis', type: 'select', options: [['pct', 'Persen'], ['flat', 'Nominal']] }, { name: 'value', label: 'Nilai', type: 'number' }, { name: 'maxDiscount', label: 'Maks. diskon', type: 'number' }, { name: 'minSpend', label: 'Min. transaksi', type: 'number' }, { name: 'validUntil', label: 'Berlaku sampai', type: 'date' }, { name: 'quota', label: 'Kuota per kota (0 = tak terbatas)', type: 'number', value: 0 }, { name: 'appliesTo', label: 'Berlaku untuk (koma, kosong = semua)' }, { name: 'active', label: 'Aktif', type: 'checkbox', value: true }],
      Banners: [{ name: 'title', label: 'Judul', required: true }, { name: 'subtitle', label: 'Subjudul' }, { name: 'image', label: 'URL gambar' }, { name: 'link', label: 'Tautan' }, { name: 'active', label: 'Aktif', type: 'checkbox', value: true }],
      Articles: [{ name: 'title', label: 'Judul', required: true }, { name: 'species', label: 'Spesies' }, { name: 'category', label: 'Kategori' }, { name: 'body', label: 'Isi', type: 'textarea' }, { name: 'published', label: 'Terbitkan', type: 'checkbox', value: true }],
      MembershipPlans: [{ name: 'name', label: 'Nama', required: true }, { name: 'price', label: 'Harga', type: 'number' }, { name: 'months', label: 'Bulan', type: 'number', value: 1 }, { name: 'chatDiscountPct', label: 'Diskon chat %', type: 'number' }, { name: 'serviceDiscountPct', label: 'Diskon layanan %', type: 'number' }, { name: 'benefits', label: 'Manfaat (per baris)', type: 'textarea' }, { name: 'active', label: 'Aktif', type: 'checkbox', value: true }]
    };
    const drawCf = () => { $('#cf').innerHTML = PC.fields(FIELDS[$('#fc [name=table]').value]); };
    $('#fc [name=table]').onchange = drawCf; drawCf();
    const show = (el, res) => { el.innerHTML = res.map(r => `<div class="row between small"><span>${esc(r.city || r.code)}</span>${r.ok ? '<span class="badge ok">berhasil</span>' : `<span class="badge bad">${esc(r.error)}</span>`}</div>`).join(''); };
    $('#fs').onsubmit = e => { e.preventDefault(); PC.busy($('#fs .btn'), async () => show($('#rs'), await PC.mapi('master.broadcastSetting', await PC.readForm($('#fs'))))); };
    $('#fc').onsubmit = e => { e.preventDefault(); PC.busy($('#fc .btn'), async () => { const d = await PC.readForm($('#fc')); const table = d.table; delete d.table; show($('#rc'), await PC.mapi('master.broadcastContent', { table, row: d })); }); };
  }, OPEN);

  route('/master/dinas', async (p, q) => {
    if (!guard()) return;
    shell('dinas', PC.skeleton(2));
    const from = q.from || PC.today(-30), to = q.to || PC.today();
    const r = await PC.mapi('master.dinas', { from, to });
    $('.page').innerHTML = `<div class="filters"><input class="input" type="date" id="from" value="${from}"><input class="input" type="date" id="to" value="${to}"><button class="btn" id="go">Tampilkan</button></div>
      <div class="card tbl-wrap"><table class="tbl"><tr><th>Kota server</th><th>Kota pemilik</th><th>Spesies</th><th>Kode</th><th class="num">Kasus</th></tr>${r.rows.map(x => `<tr><td>${esc(PC.shardCity(x.shard))}</td><td>${esc(x.city)}</td><td>${esc(x.species)}</td><td>${esc(x.code)}</td><td class="num">${x.cases}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">Tidak ada kasus.</td></tr>'}</table></div>
      <div class="card mt"><h3 class="mb">Vaksinasi rabies tercatat</h3>${Object.entries(r.rabiesVaccinations).map(([k, v]) => `<div class="row between small"><span>${esc(k)}</span><b>${v}</b></div>`).join('') || '<p class="muted small">Belum ada.</p>'}</div>
      ${r.shards.some(s => !s.ok) ? `<div class="notice bad mt">Kota tidak terjangkau: ${r.shards.filter(s => !s.ok).map(s => esc(s.code)).join(', ')}</div>` : ''}
      <button class="btn line block mt" id="csv">${icon('file', 18)} Unduh CSV nasional</button>`;
    $('#go').onclick = () => { location.hash = `#/master/dinas?from=${$('#from').value}&to=${$('#to').value}`; };
    $('#csv').onclick = () => { const a = document.createElement('a'); a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(r.csv); a.download = `laporan-dinas-nasional-${from}-${to}.csv`; a.click(); };
  }, OPEN);

  route('/master/log', async () => {
    if (!guard()) return;
    shell('log', PC.skeleton(2));
    const rows = await PC.mapi('master.broadcasts');
    $('.page').innerHTML = rows.length ? `<div class="card tbl-wrap"><table class="tbl"><tr><th>Waktu</th><th>Jenis</th><th>Isi</th><th>Hasil</th></tr>${rows.map(b => { let res = []; try { res = typeof b.results === 'string' ? JSON.parse(b.results) : b.results; } catch (e) { } return `<tr><td class="tiny">${PC.datetime(b.createdAt)}</td><td>${esc(b.kind)}</td><td class="tiny" style="max-width:320px;word-break:break-all">${esc(typeof b.payload === 'string' ? b.payload : JSON.stringify(b.payload))}</td><td>${(res || []).map(x => `<span class="badge ${x.ok ? 'ok' : 'bad'}">${esc(x.code)}</span>`).join(' ')}</td></tr>`; }).join('')}</table></div>` : PC.empty('doc', 'Belum ada siaran', '');
  }, OPEN);
})();
