/* PawCare — panel admin. */
(function () {
  const { esc, icon, api, $, $$, rp, route } = PC;
  const AD = { role: ['admin'] };

  route('/admin', async (p, q) => {
    const days = Number(q.days || 30);
    PC.render({ title: 'Dashboard', nav: 'adash', actions: `<select class="input" id="days" style="width:auto;min-height:36px;padding:6px 10px">${[7, 30, 90, 365].map(d => `<option value="${d}" ${d === days ? 'selected' : ''}>${d} hari</option>`).join('')}</select>`, html: `<div class="page" id="db">${PC.skeleton(4)}</div>` });
    $('#days').onchange = e => { location.hash = '#/admin?days=' + e.target.value; };
    const d = await api('admin.dashboard', { days });
    const daysArr = Object.keys(d.daily).sort(); const max = Math.max(1, ...Object.values(d.daily));
    const take = d.takeCommission + d.takeBookingFees + d.takeMembership;
    const label = { booking: 'Reservasi', consult: 'Chat dokter', order: 'Toko', lab: 'Lab', event: 'Event', membership: 'Membership' };
    $('#db').innerHTML = `
      <div class="grid3"><div class="card stat"><span>GMV ${days} hari</span><b>${rp(d.gmvRange)}</b></div><div class="card stat"><span>Pendapatan platform (total)</span><b>${rp(take)}</b></div><div class="card stat"><span>Transaksi ${days} hari</span><b>${d.transactions}</b></div>
      <div class="card stat"><span>Pemilik hewan</span><b>${d.owners}</b></div><div class="card stat"><span>Hewan terdaftar</span><b>${d.pets}</b></div><div class="card stat"><span>Hewan aktif (ada catatan ${days} hr)</span><b>${d.activePets}</b></div>
      <div class="card stat"><span>Mitra terverifikasi</span><b>${d.partnersVerified}</b></div><a class="card stat click" href="#/admin/partners?s=pending" style="color:inherit"><span>Mitra menunggu</span><b style="color:${d.partnersPending ? 'var(--warn)' : 'inherit'}">${d.partnersPending}</b></a><a class="card stat click" href="#/admin/finance?t=disputes" style="color:inherit"><span>Komplain terbuka</span><b style="color:${d.openDisputes ? 'var(--bad)' : 'inherit'}">${d.openDisputes}</b></a></div>
      <div class="card mt"><h3>GMV harian</h3>${daysArr.length ? `<div class="bars">${daysArr.map(k => `<div title="${k}: ${rp(d.daily[k])}" style="height:${d.daily[k] / max * 100}%"></div>`).join('')}</div><p class="tiny muted">${PC.date(daysArr[0])} – ${PC.date(daysArr[daysArr.length - 1])}</p>` : '<p class="muted small">Belum ada transaksi.</p>'}</div>
      <div class="grid2 mt"><div class="card"><h3 class="mb">GMV per layanan</h3>${Object.entries(d.byType).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div class="mb"><div class="row between small"><span>${esc(label[k] || k)}</span><b>${rp(v)}</b></div><div class="hbar"><i style="width:${v / Math.max(...Object.values(d.byType)) * 100}%"></i></div></div>`).join('') || '<p class="muted small">-</p>'}</div>
      <div class="card"><h3 class="mb">Komposisi pendapatan</h3><div class="row between small"><span>Komisi mitra</span><b>${rp(d.takeCommission)}</b></div><div class="row between small mt"><span>Biaya layanan booking</span><b>${rp(d.takeBookingFees)}</b></div><div class="row between small mt"><span>Membership</span><b>${rp(d.takeMembership)}</b></div><div class="row between mt"><b>Take rate</b><b>${d.gmvTotal ? (take / d.gmvTotal * 100).toFixed(1) : 0}%</b></div></div></div>
      ${d.payoutRequests ? `<a class="notice mt" href="#/admin/finance?t=payouts" style="display:flex">${icon('wallet', 18)} ${d.payoutRequests} permintaan pencairan menunggu diproses</a>` : ''}`;
  }, AD);

  route('/admin/partners', async (p, q) => {
    const s = q.s || 'pending';
    PC.render({ title: 'Mitra', nav: 'apartners', html: `<div class="tabs">${[['pending', 'Menunggu verifikasi'], ['verified', 'Terverifikasi'], ['', 'Semua']].map(x => `<a class="tab ${x[0] === s ? 'on' : ''}" href="#/admin/partners?s=${x[0]}">${x[1]}</a>`).join('')}</div><div class="page" id="pl">${PC.skeleton(3)}</div>` });
    const rows = await api('admin.partners', { status: s });
    $('#pl').innerHTML = rows.length ? `<div class="card tbl-wrap"><table class="tbl"><tr><th>Mitra</th><th>Jenis</th><th>Izin</th><th>Rekening</th><th>Komisi</th><th></th></tr>${rows.map(x => `<tr><td><b>${esc(x.name)}</b><br><span class="tiny muted">${esc(x.ownerName)} · ${esc(x.email)} · ${esc(x.city)}</span></td><td>${esc(PC.PTYPE[x.type])}</td><td>${esc(x.licenseNo || '-')}${x.licenseFileId ? `<br><button class="linkbtn tiny" data-file="${x.licenseFileId}">lihat dokumen</button>` : '<br><span class="tiny" style="color:var(--bad)">belum unggah</span>'}</td><td class="tiny">${esc([x.bankName, x.bankAccount, x.bankHolder].filter(Boolean).join(' · ') || '-')}</td><td>${x.commissionRate !== '' && x.commissionRate !== null && x.commissionRate !== undefined ? (Number(x.commissionRate) * 100) + '%' : '<span class="tiny muted">default</span>'}</td>
      <td>${PC.bool(x.verified) ? `<button class="btn sm danger" data-v="${x.id}" data-to="0">Cabut</button>` : `<button class="btn sm" data-v="${x.id}" data-to="1">Verifikasi</button>`}</td></tr>`).join('')}</table></div>` : PC.empty('users', 'Tidak ada data', '');
    $$('[data-file]').forEach(b => b.onclick = () => PC.openFile(b.dataset.file));
    $$('[data-v]').forEach(b => b.onclick = () => PC.modal(b.dataset.to === '1' ? 'Verifikasi mitra' : 'Cabut verifikasi', `<form>${PC.fields([b.dataset.to === '1' ? { name: 'commissionRate', label: 'Komisi khusus (0-1, kosong = default kategori)', type: 'number', step: '0.01' } : null, { name: 'note', label: b.dataset.to === '1' ? 'Catatan' : 'Alasan (dikirim ke mitra)', type: 'textarea' }])}<p class="tiny muted mb">Pastikan SIP/STR atau izin usaha sudah dicek keasliannya.</p><button class="btn block">${b.dataset.to === '1' ? 'Verifikasi' : 'Cabut'}</button></form>`, m => {
      m.querySelector('form').onsubmit = e => { e.preventDefault(); PC.busy(m.querySelector('.btn'), async () => { const d = await PC.readForm(m.querySelector('form')); d.id = b.dataset.v; d.verified = b.dataset.to === '1'; await api('admin.verifyPartner', d); PC.closeModal(); location.reload(); }); };
    }));
  }, AD);

  route('/admin/finance', async (p, q) => {
    const t = q.t || 'payments';
    PC.render({ title: 'Keuangan', nav: 'afinance', html: `<div class="tabs">${[['payments', 'Pembayaran'], ['payouts', 'Pencairan'], ['disputes', 'Komplain & refund']].map(x => `<a class="tab ${x[0] === t ? 'on' : ''}" href="#/admin/finance?t=${x[0]}">${x[1]}</a>`).join('')}</div><div class="page" id="fn">${PC.skeleton(3)}</div>` });
    if (t === 'payments') {
      const r = await api('admin.payments', { status: q.s || '', limit: 200 });
      $('#fn').innerHTML = `<div class="chips mb">${[['', 'Semua'], ['paid', 'Lunas'], ['pending', 'Menunggu'], ['refunded', 'Refund'], ['expired', 'Kedaluwarsa']].map(x => `<a class="chip ${x[0] === (q.s || '') ? 'on' : ''}" href="#/admin/finance?t=payments&s=${x[0]}">${x[1]}</a>`).join('')}</div>
        <div class="card tbl-wrap"><table class="tbl"><tr><th>Tanggal</th><th>Pengguna</th><th>Deskripsi</th><th class="num">Jumlah</th><th>Status</th><th>Mayar ID</th></tr>${r.items.map(x => `<tr><td>${PC.datetime(x.createdAt)}</td><td>${esc(x.userName)}</td><td class="small">${esc(x.description)}</td><td class="num">${rp(x.amount)}</td><td>${PC.badge(x.status)}</td><td class="tiny muted">${esc(x.mayarId || '-')}</td></tr>`).join('')}</table></div><p class="tiny muted mt">${r.total} transaksi. Status diverifikasi ke API Mayar (webhook + cek berkala tiap 10 menit).</p>`;
    } else if (t === 'payouts') {
      const rows = await api('admin.payouts', {});
      $('#fn').innerHTML = rows.length ? `<div class="card tbl-wrap"><table class="tbl"><tr><th>Tanggal</th><th>Mitra</th><th>Rekening</th><th class="num">Jumlah</th><th>Status</th><th></th></tr>${rows.map(x => `<tr><td>${PC.date(x.createdAt)}</td><td>${esc(x.partnerName)}</td><td class="small">${esc(x.note)}</td><td class="num"><b>${rp(x.amount)}</b></td><td>${PC.badge(x.status)}</td><td>${x.status === 'requested' ? `<button class="btn sm" data-pay="${x.id}">Sudah ditransfer</button> <button class="btn sm danger" data-rej="${x.id}">Tolak</button>` : ''}</td></tr>`).join('')}</table></div><p class="tiny muted mt">Transfer manual ke rekening mitra (atau pakai fitur disbursement Mayar), lalu tandai di sini.</p>` : PC.empty('wallet', 'Belum ada pencairan', '');
      $$('[data-pay]').forEach(b => b.onclick = async () => { const note = prompt('No. referensi transfer:'); if (note === null) return; await api('admin.processPayout', { id: b.dataset.pay, status: 'paid', note }); location.reload(); });
      $$('[data-rej]').forEach(b => b.onclick = async () => { const note = prompt('Alasan menolak:'); if (note === null) return; await api('admin.processPayout', { id: b.dataset.rej, status: 'rejected', note }); location.reload(); });
    } else {
      const rows = await api('admin.disputes', {});
      $('#fn').innerHTML = rows.length ? rows.map(x => `<div class="card"><div class="row between"><b class="small">${esc(x.userName)} · ${esc(x.refType)}</b>${PC.badge(x.status)}</div><p class="small mt">${esc(x.reason)}</p><p class="tiny muted">${PC.datetime(x.createdAt)} · ref ${esc(x.refId)}${x.amount ? ' · ' + rp(x.amount) : ''}</p>${x.resolution ? `<p class="small mt"><b>Penyelesaian:</b> ${esc(x.resolution)}</p>` : ''}
        ${x.status === 'open' ? `<div class="row wrap mt">${x.paymentId ? `<button class="btn sm" data-ref="${x.paymentId}">Tandai sudah direfund</button>` : ''}<button class="btn sm line" data-res="${x.id}">Selesaikan tanpa refund</button></div><p class="tiny muted mt">Refund dilakukan di dashboard Mayar, lalu tandai di sini.</p>` : ''}</div>`).join('') : PC.empty('chat', 'Tidak ada komplain', '');
      $$('[data-ref]').forEach(b => b.onclick = async () => { const note = prompt('Catatan refund:'); if (note === null) return; await api('admin.markRefunded', { paymentId: b.dataset.ref, note }); location.reload(); });
      $$('[data-res]').forEach(b => b.onclick = async () => { const r = prompt('Penyelesaian (dikirim ke pengguna):'); if (!r) return; await api('admin.resolveDispute', { id: b.dataset.res, resolution: r }); location.reload(); });
    }
  }, AD);

  const CONTENT = {
    Banners: { label: 'Banner', fields: [{ name: 'title', label: 'Judul', required: true }, { name: 'subtitle', label: 'Subjudul' }, { name: 'image', label: 'Gambar', type: 'file' }, { name: 'link', label: 'Tautan (mis. #/consult/new)' }, { name: 'active', label: 'Aktif', type: 'checkbox', value: true }], cols: ['title', 'link', 'active'] },
    Articles: { label: 'Artikel', fields: [{ name: 'title', label: 'Judul', required: true }, { name: 'species', label: 'Spesies (kosong = semua)' }, { name: 'category', label: 'Kategori' }, { name: 'cover', label: 'Cover', type: 'file' }, { name: 'body', label: 'Isi', type: 'textarea' }, { name: 'published', label: 'Terbitkan', type: 'checkbox', value: true }], cols: ['title', 'species', 'published'] },
    Events: { label: 'Event', fields: [{ name: 'title', label: 'Judul', required: true }, { name: 'description', label: 'Deskripsi', type: 'textarea' }, { name: 'date', label: 'Tanggal', type: 'date' }, { name: 'time', label: 'Jam', type: 'time' }, { name: 'city', label: 'Kota' }, { name: 'location', label: 'Lokasi' }, { name: 'price', label: 'Harga', type: 'number', value: 0 }, { name: 'quota', label: 'Kuota', type: 'number' }, { name: 'photo', label: 'Poster', type: 'file' }, { name: 'active', label: 'Aktif', type: 'checkbox', value: true }], cols: ['title', 'date', 'price', 'active'] },
    MembershipPlans: { label: 'Paket membership', fields: [{ name: 'name', label: 'Nama', required: true }, { name: 'price', label: 'Harga', type: 'number' }, { name: 'months', label: 'Durasi (bulan)', type: 'number', value: 1 }, { name: 'chatDiscountPct', label: 'Diskon chat (%)', type: 'number' }, { name: 'serviceDiscountPct', label: 'Diskon layanan (%)', type: 'number' }, { name: 'benefits', label: 'Manfaat (satu per baris)', type: 'textarea', join: '\n' }, { name: 'active', label: 'Aktif', type: 'checkbox', value: true }], cols: ['name', 'price', 'months', 'active'] },
    Vouchers: { label: 'Voucher', fields: [{ name: 'code', label: 'Kode', required: true }, { name: 'type', label: 'Jenis', type: 'select', options: [['pct', 'Persen'], ['flat', 'Nominal']] }, { name: 'value', label: 'Nilai', type: 'number' }, { name: 'maxDiscount', label: 'Maks. diskon (Rp)', type: 'number' }, { name: 'minSpend', label: 'Min. transaksi (Rp)', type: 'number' }, { name: 'validUntil', label: 'Berlaku sampai', type: 'date' }, { name: 'quota', label: 'Kuota pemakaian (0 = tak terbatas)', type: 'number' }, { name: 'appliesTo', label: 'Berlaku untuk (koma: consult_chat, clinic, grooming, shop…; kosong = semua)' }, { name: 'active', label: 'Aktif', type: 'checkbox', value: true }], cols: ['code', 'value', 'used', 'active'] }
  };

  route('/admin/content', async (p, q) => {
    const t = q.t || 'Banners';
    const cfg = CONTENT[t];
    PC.render({ title: 'Konten', nav: 'acontent', actions: `<button class="btn sm" id="new">${icon('plus', 16)} ${esc(cfg.label)}</button>`, html: `<div class="tabs">${Object.keys(CONTENT).map(k => `<a class="tab ${k === t ? 'on' : ''}" href="#/admin/content?t=${k}">${CONTENT[k].label}</a>`).join('')}</div><div class="page" id="ct">${PC.skeleton(3)}</div>` });
    const rows = await api('admin.listContent', { table: t });
    $('#ct').innerHTML = rows.length ? `<div class="card tbl-wrap"><table class="tbl"><tr>${cfg.cols.map(c => `<th>${esc(c)}</th>`).join('')}<th></th></tr>${rows.map(r => `<tr>${cfg.cols.map(c => `<td>${typeof r[c] === 'boolean' || r[c] === 'TRUE' || r[c] === 'FALSE' ? (PC.bool(r[c]) ? '✓' : '–') : esc(Array.isArray(r[c]) ? r[c].join(', ') : r[c])}</td>`).join('')}<td><button class="linkbtn small" data-e="${r.id}">Ubah</button> <button class="linkbtn small" style="color:var(--bad)" data-d="${r.id}">Hapus</button></td></tr>`).join('')}</table></div>` : PC.empty('doc', 'Belum ada ' + cfg.label.toLowerCase(), '');
    const form = row => PC.modal((row ? 'Ubah ' : 'Tambah ') + cfg.label.toLowerCase(), `<form>${PC.fields(cfg.fields, row ? Object.assign({}, row, { appliesTo: (row.appliesTo || []).join ? (row.appliesTo || []).join(', ') : row.appliesTo }) : {})}<button class="btn block">Simpan</button></form>`, m => {
      m.querySelector('form').onsubmit = e => { e.preventDefault(); PC.busy(m.querySelector('.btn'), async () => { const d = await PC.readForm(m.querySelector('form')); if (row) d.id = row.id; await api('admin.saveContent', { table: t, row: d }); PC.closeModal(); location.reload(); }); };
    });
    $('#new').onclick = () => form(null);
    $$('[data-e]').forEach(b => b.onclick = () => form(rows.find(r => r.id === b.dataset.e)));
    $$('[data-d]').forEach(b => b.onclick = async () => { if (await PC.confirm('Hapus?', 'Data akan dihapus permanen.', 'Hapus')) { await api('admin.deleteContent', { table: t, id: b.dataset.d }); location.reload(); } });
  }, AD);

  route('/admin/menu', () => {
    const item = (href, ic, label) => `<a class="list-item" href="${href}" style="color:inherit"><span style="color:var(--brand)">${icon(ic, 20)}</span><span class="grow">${label}</span><span class="chev">${icon('chev', 16)}</span></a>`;
    PC.render({ title: 'Lainnya', nav: 'amenu', html: `<div class="page"><div class="card">${item('#/admin/users', 'users', 'Pengguna')}${item('#/admin/settings', 'gear', 'Pengaturan & komisi')}${item('#/admin/dinas', 'shield', 'Laporan Dinas (zoonosis)')}${item('#/admin/insurance', 'heart', 'Minat asuransi')}${item('#/admin/audit', 'lock', 'Log audit')}</div><div class="card mt">${item('#/account/password', 'lock', 'Ubah password')}</div><button class="btn danger block mt2" id="out">Keluar</button></div>` });
    $('#out').onclick = PC.logout;
  }, AD);

  route('/admin/users', async (p, q) => {
    PC.render({ title: 'Pengguna', back: '#/admin/menu', nav: 'amenu', html: `<div class="page"><input class="input mb" id="qq" placeholder="Cari nama, email, HP" value="${esc(q.q || '')}"><div id="ul">${PC.skeleton(3)}</div></div>` });
    const load = async () => {
      const r = await api('admin.users', { q: $('#qq').value, limit: 200 });
      $('#ul').innerHTML = `<div class="card tbl-wrap"><table class="tbl"><tr><th>Nama</th><th>Email / HP</th><th>Peran</th><th>Status</th><th>Bergabung</th><th></th></tr>${r.items.map(u => `<tr><td>${esc(u.name)}</td><td class="small">${esc(u.email)}<br>${esc(u.phone || '')}</td><td>${esc(u.role)}</td><td>${u.status === 'active' ? '<span class="badge ok">aktif</span>' : `<span class="badge ${u.status === 'suspended' ? 'bad' : 'gray'}">${esc(u.status)}</span>`}</td><td>${PC.date(u.createdAt)}</td><td>${u.id !== PC.state.user.id ? `<button class="linkbtn small" data-s="${u.id}" data-to="${u.status === 'suspended' ? 'active' : 'suspended'}">${u.status === 'suspended' ? 'Aktifkan' : 'Nonaktifkan'}</button>${u.role !== 'admin' ? ` · <button class="linkbtn small" data-admin="${u.id}">Jadikan admin</button>` : ''}` : ''}</td></tr>`).join('')}</table></div><p class="tiny muted mt">${r.total} pengguna</p>`;
      $$('[data-s]').forEach(b => b.onclick = async () => { await api('admin.setUserStatus', { id: b.dataset.s, status: b.dataset.to }); load(); });
      $$('[data-admin]').forEach(b => b.onclick = async () => { if (await PC.confirm('Jadikan admin?', 'Admin dapat melihat semua data dan keuangan.', 'Ya')) { await api('admin.setUserStatus', { id: b.dataset.admin, role: 'admin' }); load(); } });
    };
    let t; $('#qq').oninput = () => { clearTimeout(t); t = setTimeout(load, 400); };
    load();
  }, AD);

  route('/admin/settings', async () => {
    PC.render({ title: 'Pengaturan', back: '#/admin/menu', nav: 'amenu', html: `<div class="page" id="st">${PC.skeleton(4)}</div>` });
    const rows = await api('admin.settings');
    $('#st').innerHTML = `<div class="notice info mb">Komisi ditulis sebagai pecahan: 0.25 = 25%. Komisi khusus per mitra diatur saat verifikasi.</div><div class="card">${rows.map(s => `<div class="list-item" style="display:block"><label class="field" style="margin:0"><span>${esc(s.description)} <code class="tiny muted">${esc(s.key)}</code></span>${s.readonly ? `<p class="bold">${esc(s.value)}</p>` : `<div class="row"><input class="input" data-k="${esc(s.key)}" value="${esc(s.value)}"><button class="btn sm" data-save="${esc(s.key)}">Simpan</button></div>`}</label></div>`).join('')}</div>`;
    $$('[data-save]').forEach(b => b.onclick = () => PC.busy(b, async () => { await api('admin.saveSetting', { key: b.dataset.save, value: $(`[data-k="${b.dataset.save}"]`).value }); PC.toast('Tersimpan', 'ok'); }));
  }, AD);

  route('/admin/dinas', async (p, q) => {
    PC.render({ title: 'Laporan Dinas', back: '#/admin/menu', nav: 'amenu', html: `<div class="page"><div class="notice info mb">Laporan agregat penyakit zoonosis/menular tanpa identitas pemilik, untuk Dinas Peternakan & Kesehatan Hewan setempat. Kode yang dilaporkan diatur di Pengaturan (zoonotic_codes).</div><div class="filters"><input class="input" type="date" id="from" value="${q.from || PC.today(-30)}"><input class="input" type="date" id="to" value="${q.to || PC.today()}"><button class="btn" id="go">Tampilkan</button></div><div id="dn">${PC.skeleton(2)}</div></div>` });
    $('#go').onclick = () => { location.hash = `#/admin/dinas?from=${$('#from').value}&to=${$('#to').value}`; };
    const r = await api('admin.dinasReport', { from: $('#from').value, to: $('#to').value });
    $('#dn').innerHTML = `<div class="card tbl-wrap"><table class="tbl"><tr><th>Kota</th><th>Spesies</th><th>Kode</th><th class="num">Kasus</th></tr>${r.rows.map(x => `<tr><td>${esc(x.city)}</td><td>${esc(x.species)}</td><td>${esc(x.code)}</td><td class="num">${x.cases}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">Tidak ada kasus pada periode ini.</td></tr>'}</table></div>
      <div class="card mt"><h3 class="mb">Vaksinasi rabies tercatat</h3>${Object.entries(r.rabiesVaccinations).map(([k, v]) => `<div class="row between small"><span>${esc(k)}</span><b>${v}</b></div>`).join('') || '<p class="muted small">Belum ada.</p>'}</div>
      <button class="btn line block mt" id="csv">${icon('file', 18)} Unduh CSV</button>`;
    $('#csv').onclick = () => { const a = document.createElement('a'); a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(r.csv); a.download = `laporan-dinas-${r.from}-${r.to}.csv`; a.click(); };
  }, AD);

  route('/admin/insurance', async () => {
    PC.render({ title: 'Minat asuransi', back: '#/admin/menu', nav: 'amenu', html: `<div class="page" id="in">${PC.skeleton(2)}</div>` });
    const rows = await api('admin.insuranceLeads');
    $('#in').innerHTML = rows.length ? `<div class="card tbl-wrap"><table class="tbl"><tr><th>Tanggal</th><th>Pemilik</th><th>Hewan</th><th>Paket</th><th>HP</th></tr>${rows.map(l => `<tr><td>${PC.date(l.createdAt)}</td><td>${esc(l.userName)}</td><td>${esc(l.petName)} (${esc(l.species)})</td><td>${esc(l.plan)}</td><td>${esc(l.phone)}</td></tr>`).join('')}</table></div><p class="tiny muted mt">Teruskan ke mitra asuransi berizin OJK sesuai perjanjian kerja sama.</p>` : PC.empty('heart', 'Belum ada minat', '');
  }, AD);

  route('/admin/audit', async () => {
    PC.render({ title: 'Log audit', back: '#/admin/menu', nav: 'amenu', html: `<div class="page" id="au">${PC.skeleton(3)}</div>` });
    const r = await api('admin.audit', { limit: 200 });
    $('#au').innerHTML = `<div class="card tbl-wrap"><table class="tbl"><tr><th>Waktu</th><th>Aksi</th><th>Entitas</th><th>Detail</th></tr>${r.items.map(a => `<tr><td class="tiny">${PC.datetime(a.createdAt)}</td><td>${esc(a.action)}</td><td class="tiny">${esc(a.entity)} ${esc(a.entityId)}</td><td class="tiny">${esc(a.detail)}</td></tr>`).join('')}</table></div>`;
  }, AD);
})();
