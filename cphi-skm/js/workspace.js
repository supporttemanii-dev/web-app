/* workspace.js — beranda paket layanan (publik), workspace proyek ala Trello/Asana, tugas tim, anggota & undangan */
const KONTAK = () => (App.pubSettings && App.pubSettings.kontak_url) || 'https://yayasan-pikat.org/';
const tahap = id => Core.TAHAP.find(t => t.id === id) || Core.TAHAP[0];
const peranChip = p => `<span class="chip ${p === 'pemilik' ? '' : p === 'pengamat' ? 'gray' : 'info'}">${esc(Core.PROJ_ROLES[p] || p || '-')}</span>`;
const inisial = s => esc(String(s || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase());

const WS = {
  /* =============== BERANDA PUBLIK: paket layanan =============== */
  async landing() {
    const s = App.pubSettings || {};
    App.view(`<div class="landing-hero lh2"><div class="wrap">
        <div class="lh-top">${UI.logo(s)}<div class="grow"></div><a class="btn sm glass" href="#/login">${I('lock')} Masuk</a></div>
        ${UI.appName(s)}
        <p class="lh-sub">Platform Survei Kepuasan Masyarakat untuk Puskesmas, klinik &amp; rumah sakit — form builder dengan skip logic, pengumpulan data offline, dashboard IKM, dan laporan lengkap otomatis.</p>
        <div class="lh-cta"><a class="btn lg white" href="#/paket/uji_coba">${I('gift')} Coba gratis 30 hari</a><a class="btn lg glass" href="#lp-paket" id="lp-lihat">Lihat paket</a></div>
        <div class="lh-stats"><div><b>9</b><span>unsur PermenPAN-RB 14/2017</span></div><div><b>Bab I–V</b><span>laporan otomatis</span></div><div><b>Offline</b><span>untuk enumerator</span></div></div>
      </div></div>
      <div class="wrap">
        <div class="landing-cards lc2">
          <button class="lc" id="l-isi"><div class="t-ico c1">${I('clip')}</div><div><h3>Isi Survei</h3><p>Beri penilaian layanan yang Anda terima</p></div></button>
          <button class="lc" id="l-dash"><div class="t-ico c3">${I('pie')}</div><div><h3>Hasil Survei</h3><p>Indeks Kepuasan Masyarakat terbuka</p></div></button>
        </div>
        <div class="sec-title" id="lp-paket"><h3>Paket layanan</h3><span class="small muted">ketuk untuk detail &amp; use case</span></div>
        <div class="pk-grid">${PAKET_URUT.map(k => WS.kartuPaket(k)).join('')}</div>
        <div class="sec-title"><h3>Semua paket sudah termasuk</h3></div>
        <div class="feat-grid">${[
          ['star', 'Template SKM standar', '9 unsur, skala 1–4, rumus IKM & mutu otomatis'],
          ['branch', 'Skip logic lengkap', 'Tampil/lompat bersyarat, piping, kolom hitung, penyaringan'],
          ['kanban', 'Workspace proyek', 'Papan tahap, tugas tim, PIC & tenggat'],
          ['doc', 'Laporan lengkap', 'Narasi analitis + literatur ilmiah, PDF/Word/Excel'],
          ['qr', 'Link, QR & kiosk', 'Responden mengisi tanpa login'],
          ['shield', 'Sesuai UU PDP', 'Persetujuan, data pribadi disamarkan di publik']
        ].map(f => `<div class="feat">${I(f[0])}<div><b>${f[1]}</b><span>${f[2]}</span></div></div>`).join('')}</div>
        <div id="lp-pub"></div>
        <div class="card mt2 kontak-card"><div class="grow"><b>Butuh penawaran khusus?</b><div class="small muted">Tim PUI-PT CPHI siap membantu menyesuaikan paket dengan kebutuhan instansi Anda.</div></div><a class="btn" target="_blank" rel="noopener" href="${esc(KONTAK())}">${I('phone')} Hubungi kami</a></div>
        ${s.logo_mitra ? `<p class="center small muted mt2" style="margin-bottom:8px">Didukung oleh</p>${UI.mitra(s)}` : ''}
        <p class="center small muted mt2">Data responden dilindungi sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.</p></div>`, false);
    $('#lp-lihat').onclick = e => { e.preventDefault(); $('#lp-paket').scrollIntoView({ behavior: 'smooth' }); };
    $$('[data-pk]').forEach(c => c.onclick = () => location.hash = '#/paket/' + c.dataset.pk);
    let pub = [];
    try { pub = await API.call('publicProjects'); } catch (e) { }
    if (pub.length) $('#lp-pub').innerHTML = `<div class="sec-title"><h3>Survei terbuka untuk umum</h3></div><div class="list">${pub.map(p => `<div class="li" style="cursor:default"><div class="li-ico" style="background:${esc(p.warna)}22;color:${esc(p.warna)}">${I('folder')}</div><div class="grow"><div class="li-t">${esc(p.nama)}</div><div class="row wrap mt" style="gap:6px">${p.isi.map(f => `<a class="chip" href="#/f/${f.id}">${I('clip')} Isi survei${p.isi.length > 1 ? ': ' + esc(f.judul) : ''}</a>`).join('')}${p.dashboard.map(f => `<a class="chip ok" href="#/pd/${f.id}">${I('pie')} Hasil</a>`).join('')}</div></div></div>`).join('')}</div>`;
    const pick = kind => {
      const list = [];
      pub.forEach(p => (kind === 'isi' ? p.isi : p.dashboard).forEach(f => list.push(Object.assign({ proyek: p.nama }, f))));
      if (!list.length) { UI.toast(kind === 'isi' ? 'Belum ada survei yang dibuka untuk umum' : 'Belum ada dashboard publik'); return; }
      const go = id => location.hash = (kind === 'isi' ? '#/f/' : '#/pd/') + id;
      if (list.length === 1) return go(list[0].id);
      const sh = UI.sheet(`<div class="list">${list.map(f => `<div class="li" data-id="${f.id}"><div class="li-ico c1">${I(kind === 'isi' ? 'clip' : 'pie')}</div><div class="grow"><div class="li-t">${esc(f.judul)}</div><div class="li-s">${esc(f.proyek)}</div></div>${I('chev', 'chev')}</div>`).join('')}</div>`, { title: 'Pilih survei' });
      $$('[data-id]', sh).forEach(x => x.onclick = () => { sh.remove(); go(x.dataset.id); });
    };
    $('#l-isi').onclick = () => pick('isi');
    $('#l-dash').onclick = () => pick('dash');
  },

  kartuPaket(k, kecil) {
    const p = Core.PAKET[k], inf = PAKET_INFO[k];
    return `<div class="pk-card ${k === 'mandiri' ? 'hot' : ''}" data-pk="${k}">
      <div class="pk-head" style="background:linear-gradient(135deg,${inf.warna[0]},${inf.warna[1]})">${I(inf.ico, 'pk-bg')}<span class="pk-badge">${esc(inf.label)}</span><h4>${esc(p.nama)}</h4>
        <div class="pk-price">${hargaPaket(p)}${p.harga ? `<small>/${esc(p.satuan)}</small>` : p.harga === 0 ? `<small>${esc(p.satuan)}</small>` : ''}</div></div>
      <div class="pk-body"><p>${esc(inf.tagline)}</p>${kecil ? '' : `<ul>${inf.fitur.slice(0, 4).map(f => `<li>${I('check')}${esc(f)}</li>`).join('')}</ul>`}<span class="pk-more">Detail &amp; use case ${I('chev')}</span></div></div>`;
  },

  /* =============== DETAIL PAKET =============== */
  paket(parts) {
    const k = parts[1], p = Core.PAKET[k], inf = PAKET_INFO[k];
    if (!p) { location.hash = '#/'; return; }
    const lim = v => v ? fmt.n(v) : 'Tanpa batas';
    const s = App.pubSettings || {};
    App.view(`<div class="pk-hero" style="background:linear-gradient(140deg,${inf.warna[0]},${inf.warna[1]})"><div class="wrap narrow">
        <div class="row"><button class="ibtn" style="color:#fff" onclick="App.back()">${I('back')}</button><div class="grow"></div>${Session.user ? '' : `<a class="btn sm glass" href="#/login">Masuk</a>`}</div>
        ${I(inf.ico, 'pk-hero-ico')}<span class="pk-badge">${esc(inf.label)}</span><h1>${esc(p.nama)}</h1><p>${esc(inf.tagline)}</p>
        <div class="pk-price big">${hargaPaket(p)}${p.harga ? `<small> / ${esc(p.satuan)}</small>` : p.harga === 0 ? `<small> · ${esc(p.satuan)}</small>` : ''}</div></div></div>
      <div class="wrap narrow">
        <div class="card pk-cta">${k === 'uji_coba' ? `<a class="btn lg block" href="#/daftar?paket=uji_coba">${I('rocket')} Mulai uji coba gratis</a>` : `<button class="btn lg block" id="pk-pesan">${I('cart')} Pesan paket ini</button>`}
          <a class="btn line block mt" target="_blank" rel="noopener" href="${esc(KONTAK())}">${I('phone')} Hubungi kami</a></div>
        <div class="card"><h3 class="h3">Cocok untuk</h3><p class="muted" style="margin:6px 0 0">${esc(inf.untuk)}</p></div>
        <div class="card"><h3 class="h3">Yang Anda dapatkan</h3><ul class="pk-list">${inf.fitur.map(f => `<li>${I('check')}${esc(f)}</li>`).join('')}${inf.tidak.map(f => `<li class="no">${I('x')}${esc(f)}</li>`).join('')}</ul></div>
        <div class="card"><h3 class="h3">Batas paket</h3><table class="tbl mt"><tr><td>Proyek survei</td><td><b>${lim(p.proyek)}</b>${p.proyek ? ' per periode paket' : ''}</td></tr><tr><td>Fasilitas per proyek</td><td><b>${lim(p.fasilitas)}</b></td></tr><tr><td>Respons</td><td><b>${lim(p.respons)}</b></td></tr>
          <tr><td>Mode pengisian</td><td>${p.mode.map(m => ({ responden: 'Link/QR', kiosk: 'Kiosk', enumerator: 'Enumerator offline' })[m]).join(', ')}</td></tr>
          <tr><td>Enumerator CPHI</td><td>${p.enumerator_cphi ? '✔ Termasuk' : '—'}</td></tr><tr><td>Dashboard publik & embed</td><td>${p.dashboard_publik ? '✔' : '—'}</td></tr><tr><td>Impor data platform lain</td><td>${p.impor ? '✔' : '—'}</td></tr><tr><td>Laporan lengkap Bab I–V</td><td>✔</td></tr><tr><td>Anggota tim proyek</td><td>Tanpa batas</td></tr></table></div>
        <div class="sec-title"><h3>Use case</h3></div>
        ${inf.kasus.map((c, i) => `<div class="card uc"><div class="uc-n" style="background:${inf.warna[0]}">${i + 1}</div><div><b>${esc(c.judul)}</b><p>${esc(c.isi)}</p></div></div>`).join('')}
        <div class="sec-title"><h3>Alur kerja</h3></div>
        <div class="card"><ol class="steps">${inf.alur.map(a => `<li>${esc(a)}</li>`).join('')}</ol></div>
        ${inf.faq.length ? `<div class="sec-title"><h3>Pertanyaan umum</h3></div><div class="card">${inf.faq.map(f => `<details class="faq"><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('')}</div>` : ''}
        <div class="sec-title"><h3>Paket lain</h3></div>
        <div class="pk-scroll">${PAKET_URUT.filter(x => x !== k).map(x => WS.kartuPaket(x, true)).join('')}</div>
        <p class="center small muted mt2">${esc(UI.appShort(s))} · PUI-PT CPHI Universitas Udayana</p></div>`, false);
    $$('[data-pk]').forEach(c => c.onclick = () => location.hash = '#/paket/' + c.dataset.pk);
    const b = $('#pk-pesan'); if (b) b.onclick = () => WS.pesan(k);
  },

  pesan(k) {
    const u = Session.user || {};
    const s = UI.sheet(`<form id="o-f"><p class="small muted" style="margin-top:0">Paket <b>${esc(Core.PAKET[k].nama)}</b>. Tim kami akan menghubungi Anda untuk penawaran & aktivasi.</p>
      <div class="field"><label>Nama *</label><input class="inp" id="o-n" required value="${esc(u.nama || '')}"></div>
      <div class="field"><label>Instansi / fasilitas *</label><input class="inp" id="o-i" required value="${esc(u.instansi || '')}" placeholder="mis. Puskesmas Kota Maju"></div>
      <div class="row" style="gap:8px"><div class="field grow"><label>Email</label><input class="inp" type="email" id="o-e" value="${esc(u.email || '')}"></div><div class="field grow"><label>HP / WhatsApp *</label><input class="inp" type="tel" id="o-t" required></div></div>
      <div class="field"><label>Kebutuhan</label><textarea class="inp" id="o-p" rows="3" placeholder="Jumlah fasilitas/unit, perkiraan jadwal survei, kebutuhan enumerator…"></textarea></div>
      <input type="text" id="o-web" tabindex="-1" autocomplete="off" aria-hidden="true" class="hp">
      <div class="err hidden" id="o-err"></div><button class="btn lg block" type="submit">${I('cart')} Kirim pesanan</button></form>`, { title: 'Pesan paket' });
    $('#o-f', s).onsubmit = async ev => {
      ev.preventDefault();
      try {
        await API.call('order', { paket: k, nama: $('#o-n', s).value, instansi: $('#o-i', s).value, email: $('#o-e', s).value, telepon: $('#o-t', s).value, pesan: $('#o-p', s).value, website: $('#o-web', s).value });
        $('.sheet-body', s).innerHTML = `<div class="thanks" style="padding:16px 4px"><div class="big">${I('check')}</div><h2>Pesanan terkirim</h2><p class="muted">Terima kasih. Tim PUI-PT CPHI akan menghubungi Anda dalam 1–2 hari kerja.</p><a class="btn line block mt" target="_blank" rel="noopener" href="${esc(KONTAK())}">Hubungi kami sekarang</a></div>`;
      } catch (e) { const er = $('#o-err', s); er.textContent = e.message; er.classList.remove('hidden'); }
    };
  },

  /* =============== UNDANGAN =============== */
  async undangan(parts) {
    const tok = parts[1];
    App.view(UI.loader('Memeriksa undangan…'), false);
    let inv;
    try { inv = await API.call('inviteInfo', { token: tok }); }
    catch (e) { App.view(`<div class="wrap narrow mt2"><div class="card">${UI.empty(e.message, 'x')}<a class="btn block" href="#/">Ke beranda</a></div></div>`, false); return; }
    const s = inv.settings || {};
    if (Session.user) {
      App.view(`<div class="wrap narrow mt2"><div class="card center">${UI.logo(s)}<h2 class="mt">Bergabung ke proyek</h2><p><b>${esc(inv.project.nama)}</b><br><span class="muted">sebagai</span> ${peranChip(inv.peran)}</p><p class="small muted">Diundang oleh ${esc(inv.pengundang)}</p>
        <button class="btn lg block" id="iv-ok">${I('check')} Terima undangan</button><a class="btn line block mt" href="#/">Nanti saja</a></div></div>`, false);
      $('#iv-ok').onclick = async () => {
        try { const r = await API.call('inviteAccept', { token: tok }); UI.toast('Anda bergabung ke proyek', 'ok'); location.hash = '#/p/' + r.project_id; }
        catch (e) { UI.toast(e.message, 'bad'); }
      };
      return;
    }
    App.view(`<div class="landing-hero" style="padding-bottom:70px"><div class="wrap">${UI.logo(s)}<h1>Undangan Proyek</h1><p>${esc(inv.pengundang)} mengundang Anda</p></div></div>
      <div class="wrap narrow"><div class="card center" style="margin-top:-46px"><h3>${esc(inv.project.nama)}</h3>${inv.project.deskripsi ? `<p class="small muted">${esc(inv.project.deskripsi)}</p>` : ''}<p>Peran: ${peranChip(inv.peran)}</p>
        <a class="btn lg block" href="#/daftar?inv=${encodeURIComponent(tok)}${inv.email ? '&email=' + encodeURIComponent(inv.email) : ''}">${I('user')} Daftar & bergabung</a>
        <a class="btn line block mt" href="#/login?inv=${encodeURIComponent(tok)}">Sudah punya akun? Masuk</a>
        <p class="help">Akun yang didaftarkan melalui undangan langsung aktif tanpa menunggu persetujuan.</p></div></div>`, false);
  },

  /* =============== WORKSPACE: daftar proyek =============== */
  view: localStorage.getItem('skm_wsview') || 'kartu',
  async home() {
    const u = Session.user;
    const sa = u.role === 'superadmin', ko = u.role === 'koordinator' || sa;
    App.view(`<div class="hero"><div class="wrap"><div class="hero-top">${UI.logo(App.pubSettings)}<div class="grow"><div class="hello">Workspace</div><div class="name">${esc(u.nama || u.email)}</div></div>
      <a href="#/profil" class="avatar">${inisial(u.nama || u.email)}</a></div></div></div>
      <div class="wrap"><div class="wallet" id="w-sum">${UI.loader()}</div>
      ${sa ? `<div class="tiles mt" style="grid-template-columns:repeat(4,1fr)">
        <a class="tile" href="#/pengguna"><div class="t-ico c5">${I('users')}</div><div class="t-lbl">Akun Pengguna</div><span class="badge hidden" data-pend></span></a>
        <a class="tile" href="#/pesanan"><div class="t-ico c3">${I('cart')}</div><div class="t-lbl">Pesanan Paket</div><span class="badge hidden" data-ord></span></a>
        <a class="tile" href="#/pengaturan"><div class="t-ico c9">${I('gear')}</div><div class="t-lbl">Pengaturan</div></a>
        <a class="tile" href="#/paket/mandiri"><div class="t-ico c7">${I('gift')}</div><div class="t-lbl">Paket Layanan</div></a></div>` : ''}
      <div class="sec-title"><h3>${sa ? 'Semua proyek' : 'Proyek saya'}</h3><div class="seg sm" id="w-v"><button data-v="kartu" class="${this.view === 'kartu' ? 'on' : ''}">${I('build')}</button><button data-v="papan" class="${this.view === 'papan' ? 'on' : ''}">${I('kanban')}</button></div></div>
      <div id="w-body">${UI.loader()}</div>
      ${ko ? '' : `<div class="card small mt" style="background:var(--pri-soft);box-shadow:none">Ingin membuat proyek survei sendiri? Akun Anda adalah <b>Anggota Tim</b>. <a href="#/paket/uji_coba"><b>Lihat paket</b></a> untuk menjadi Project Koordinator.</div>`}
      <div style="height:14px"></div></div>${ko ? `<button class="fab-new" id="w-new">${I('plus')} Proyek baru</button>` : ''}`);
    $$('#w-v button').forEach(b => b.onclick = () => { this.view = b.dataset.v; localStorage.setItem('skm_wsview', this.view); WS.home(); });
    const nb = $('#w-new'); if (nb) nb.onclick = () => WS.editProyek();
    let d;
    try { d = await API.call('myProjects'); } catch (e) { $('#w-body').innerHTML = `<div class="card">${UI.empty(e.message, 'x')}</div>`; return; }
    const list = d.projects.filter(p => !p.arsip), arsip = d.projects.filter(p => p.arsip);
    const k = d.kuota, tugasSaya = list.reduce((a, p) => a + p.tugas_saya, 0);
    $('#w-sum').innerHTML = `<div class="w-item"><div class="w-val">${list.length}</div><div class="w-lbl">Proyek aktif</div></div>
      <div class="w-item"><div class="w-val">${fmt.n(list.reduce((a, p) => a + p.respons, 0))}</div><div class="w-lbl">Respons</div></div>
      <div class="w-item"><div class="w-val">${tugasSaya}</div><div class="w-lbl">Tugas saya</div></div>
      ${u.role === 'koordinator' ? `<div class="w-full"><span class="chip">${esc(k.nama)}</span><div class="grow small">Kuota proyek: <b>${d.dimiliki}/${k.proyek || '∞'}</b>${k.berakhir ? ' · berlaku s.d. ' + fmt.date(k.berakhir) : ''}</div><a href="#/paket/${k.paket === 'uji_coba' ? 'mandiri' : k.paket}" class="btn sm ghost">Paket</a></div>` : ''}`;
    if (sa) {
      API.call('users').then(us => { const n = us.filter(x => x.status === 'menunggu').length; $$('[data-pend]').forEach(b => { b.textContent = n; b.classList.toggle('hidden', !n); }); }).catch(() => { });
      API.call('orders').then(os => { const n = os.filter(x => x.status === 'baru').length; $$('[data-ord]').forEach(b => { b.textContent = n; b.classList.toggle('hidden', !n); }); }).catch(() => { });
    }
    const body = $('#w-body');
    if (!list.length) {
      body.innerHTML = `<div class="card">${UI.empty(ko ? 'Belum ada proyek. Buat proyek pertama Anda untuk mulai menyusun survei.' : 'Anda belum tergabung di proyek mana pun. Minta Koordinator mengirim tautan undangan.', 'folder')}${ko ? `<button class="btn block" onclick="WS.editProyek()">${I('plus')} Buat proyek</button>` : ''}</div>`;
    } else if (this.view === 'papan') {
      body.innerHTML = `<div class="kanban">${Core.TAHAP.map(t => { const ps = list.filter(p => (p.tahap || 'persiapan') === t.id); return `<div class="kb-col" data-col="${t.id}"><div class="kb-h"><span class="dotc" style="background:${t.warna}"></span>${esc(t.nama)}<span class="kb-n">${ps.length}</span></div><div class="kb-list">${ps.map(p => WS.kartuProyek(p, true)).join('') || '<div class="kb-empty">—</div>'}</div></div>`; }).join('')}</div>
        <p class="help center">Seret kartu ke kolom lain (desktop) atau ketuk ⋯ untuk memindahkan tahap.</p>`;
      WS.dnd(body, '.pj-card', '.kb-col', async (id, col) => { await API.call('projectSave', { row: { id, tahap: col } }); WS.home(); }, el => Core.bisa(el.dataset.peran, 'tugas'));
    } else {
      body.innerHTML = `<div class="pj-grid">${list.map(p => WS.kartuProyek(p)).join('')}</div>`;
    }
    if (arsip.length) body.insertAdjacentHTML('beforeend', `<details class="mt"><summary class="small muted" style="cursor:pointer">Arsip (${arsip.length})</summary><div class="pj-grid mt">${arsip.map(p => WS.kartuProyek(p)).join('')}</div></details>`);
    $$('.pj-card', body).forEach(c => c.onclick = e => { if (e.target.closest('[data-menu]')) return; location.hash = '#/p/' + c.dataset.id; });
    $$('[data-menu]', body).forEach(b => b.onclick = () => {
      const p = d.projects.find(x => x.id === b.dataset.menu);
      const s = UI.sheet(`<div class="list">${Core.TAHAP.map(t => `<div class="li" data-t="${t.id}"><span class="dotc" style="background:${t.warna}"></span><div class="grow li-t">${esc(t.nama)}</div>${p.tahap === t.id ? I('check') : ''}</div>`).join('')}</div>`, { title: 'Pindahkan tahap' });
      $$('[data-t]', s).forEach(x => x.onclick = async () => { s.remove(); await API.call('projectSave', { row: { id: p.id, tahap: x.dataset.t } }); WS.home(); });
    });
  },

  kartuProyek(p, mini) {
    const t = tahap(p.tahap), pr = p.tugas ? Math.round(p.tugas_selesai / p.tugas * 100) : 0;
    return `<div class="pj-card" data-id="${p.id}" data-peran="${p.peran || ''}" ${Core.bisa(p.peran, 'tugas') ? 'draggable="true"' : ''} style="--pc:${esc(p.warna || '#0572b5')}">
      <div class="pj-top"><span class="pj-dot"></span><div class="grow pj-name">${esc(p.nama)}</div>${Core.bisa(p.peran, 'tugas') ? `<button class="ibtn sm" data-menu="${p.id}" title="Pindah tahap">${I('dots')}</button>` : ''}</div>
      ${mini ? '' : `<div class="pj-desc">${esc(p.deskripsi || '')}</div>`}
      <div class="pj-meta">${mini ? '' : `<span class="chip" style="background:${t.warna}1a;color:${t.warna}">${esc(t.nama)}</span>`}${peranChip(p.peran)}${p.isi_publik ? `<span class="chip ok" title="Pengisian publik">${I('globe')}</span>` : `<span class="chip gray" title="Hanya anggota">${I('lock')}</span>`}${p.dashboard_publik ? `<span class="chip ok" title="Dashboard publik">${I('pie')}</span>` : ''}</div>
      <div class="pj-stats"><span>${I('clip')} ${p.forms_aktif}/${p.forms} form</span><span>${I('users')} ${p.anggota}</span><span>${I('chart')} ${fmt.n(p.respons)}</span>${p.tugas_saya ? `<span class="warnc">${I('task')} ${p.tugas_saya} tugas saya</span>` : ''}</div>
      ${p.tugas ? `<div class="pbar"><i style="width:${pr}%"></i></div><div class="small muted">${p.tugas_selesai}/${p.tugas} tugas selesai</div>` : ''}</div>`;
  },

  /* Drag & drop sederhana (HTML5) untuk desktop */
  dnd(root, itemSel, colSel, onDrop, canDrag) {
    let drag = null;
    $$(itemSel, root).forEach(el => {
      if (canDrag && !canDrag(el)) { el.removeAttribute('draggable'); return; }
      el.addEventListener('dragstart', e => { drag = el; el.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', el.dataset.id); });
      el.addEventListener('dragend', () => { el.classList.remove('dragging'); $$(colSel, root).forEach(c => c.classList.remove('over')); });
    });
    $$(colSel, root).forEach(col => {
      col.addEventListener('dragover', e => { if (!drag) return; e.preventDefault(); col.classList.add('over'); });
      col.addEventListener('dragleave', () => col.classList.remove('over'));
      col.addEventListener('drop', e => { e.preventDefault(); col.classList.remove('over'); if (drag && drag.closest(colSel) !== col) onDrop(drag.dataset.id, col.dataset.col); drag = null; });
    });
  },

  editProyek(p) {
    const baru = !p; p = p || { warna: '#0572b5', isi_publik: true, dashboard_publik: false, tahap: 'persiapan' };
    const pk = baru ? Core.paket((Session.user.kuota || {}).paket) : (Master.data.paket || Core.paket(p.paket));
    const WARNA = ['#0572b5', '#0891b2', '#059669', '#65a30d', '#d97706', '#dc2626', '#be185d', '#7c3aed', '#475569'];
    const s = UI.sheet(`<div class="field"><label>Nama proyek *</label><input class="inp" id="pj-n" value="${esc(p.nama || '')}" placeholder="mis. SKM Puskesmas Semester I 2027"></div>
      <div class="field"><label>Deskripsi</label><textarea class="inp" id="pj-d" rows="2">${esc(p.deskripsi || '')}</textarea></div>
      <div class="field"><label>Warna</label><div class="row wrap" id="pj-w" style="gap:8px">${WARNA.map(w => `<button type="button" class="swatch ${p.warna === w ? 'on' : ''}" data-w="${w}" style="background:${w}"></button>`).join('')}</div></div>
      <div class="field"><label>Tahap</label><select class="inp" id="pj-t">${UI.opts(Core.TAHAP, p.tahap)}</select></div>
      <div class="sec-title" style="margin:14px 0 6px"><h3 style="font-size:14px">Visibilitas</h3></div>
      <label class="switch"><span><b>Pengisian publik</b><br><span class="small muted">Siapa pun dengan link/QR dapat mengisi survei aktif. Matikan bila hanya petugas proyek yang mengisi.</span></span><input type="checkbox" id="pj-ip" ${p.isi_publik ? 'checked' : ''}></label>
      <label class="switch"><span><b>Dashboard publik</b><br><span class="small muted">${pk.dashboard_publik ? 'Hasil agregat tampil di beranda publik & dapat di-embed.' : 'Tidak tersedia pada paket ' + esc(pk.nama) + '.'}</span></span><input type="checkbox" id="pj-dp" ${p.dashboard_publik ? 'checked' : ''} ${pk.dashboard_publik || Session.is('superadmin') ? '' : 'disabled'}></label>
      <p class="help">Data proyek (form, respons, laporan) hanya dapat dibuka oleh anggota yang Anda tambahkan.</p>
      <details class="mt"><summary class="small" style="cursor:pointer;font-weight:700">Kop & penandatangan laporan</summary><div class="help">Kosongkan untuk memakai pengaturan umum aplikasi.</div>
        ${[['instansi', 'Nama instansi (baris kop)'], ['alamat', 'Alamat'], ['kota', 'Kabupaten/Kota'], ['telepon', 'Telepon'], ['email', 'Email'], ['website', 'Website'], ['kepala_dinas', 'Nama penandatangan (Kepala)'], ['nip_kepala_dinas', 'NIP penandatangan']].map(f => `<div class="field"><label>${f[1]}</label><input class="inp" data-kop="${f[0]}" value="${esc((p.kop || {})[f[0]] || '')}"></div>`).join('')}</details>
      ${baru ? '' : `<label class="switch"><span><b>Arsipkan</b><br><span class="small muted">Proyek disembunyikan dari daftar & tidak menerima respons publik; kuota proyek dikembalikan.</span></span><input type="checkbox" id="pj-ar" ${p.arsip ? 'checked' : ''}></label>`}
      <div class="row mt">${baru ? '' : `<button class="btn danger" id="pj-del">${I('trash')}</button>`}<button class="btn grow" id="pj-ok">${baru ? 'Buat proyek' : 'Simpan'}</button></div>`, { title: baru ? 'Proyek baru' : 'Pengaturan proyek' });
    let warna = p.warna;
    $$('[data-w]', s).forEach(b => b.onclick = () => { warna = b.dataset.w; $$('[data-w]', s).forEach(x => x.classList.toggle('on', x === b)); });
    $('#pj-ok', s).onclick = async () => {
      const row = { id: p.id, nama: $('#pj-n', s).value.trim(), deskripsi: $('#pj-d', s).value, warna, tahap: $('#pj-t', s).value, isi_publik: $('#pj-ip', s).checked, dashboard_publik: $('#pj-dp', s).checked };
      if (!baru) row.arsip = $('#pj-ar', s).checked;
      row.kop = {}; $$('[data-kop]', s).forEach(x => { if (x.value.trim()) row.kop[x.dataset.kop] = x.value.trim(); });
      if (!row.nama) { UI.toast('Nama proyek wajib diisi', 'bad'); return; }
      try {
        const r = await API.call('projectSave', { row });
        s.remove();
        if (baru) { UI.toast('Proyek dibuat', 'ok'); location.hash = '#/p/' + r.id; }
        else { UI.toast('Tersimpan', 'ok'); await Master.load(true); App.route(); }
      } catch (e) { UI.toast(e.message, 'bad'); }
    };
    const dl = $('#pj-del', s); if (dl) dl.onclick = async () => {
      if (!(await UI.confirm('Hapus proyek "' + p.nama + '" beserta form, tugas dan anggotanya? Tindakan ini tidak bisa dibatalkan.', 'Hapus', true))) return;
      try { await API.call('projectRemove', { id: p.id }); }
      catch (e) {
        if (!/respons/.test(e.message)) { UI.toast(e.message, 'bad'); return; }
        if (!(await UI.confirm(e.message.replace('centang hapus permanen', 'hapus permanen') + ' Hapus permanen sekarang?', 'Hapus permanen', true))) return;
        await API.call('projectRemove', { id: p.id, paksa: true });
      }
      s.remove(); Session.setProj(''); UI.toast('Proyek dihapus'); location.hash = '#/';
    };
  },

  /* =============== BERANDA PROYEK =============== */
  async proyek(parts) {
    if (parts[1] && parts[1] !== Session.proj) Session.setProj(parts[1]);
    const M = await Master.load();
    const p = M.project, t = tahap(p.tahap), pk = M.paket || {};
    const tiles = TILES.filter(x => Session.bisa(x.perm) && (!x.paket || pk[x.paket]));
    App.view(`<div class="hero pj-hero" style="--pc:${esc(p.warna)}"><div class="wrap"><div class="hero-top"><a class="ibtn" style="color:#fff" href="#/">${I('back')}</a><div class="grow"><div class="hello">${esc(t.nama)} · ${esc(Core.PROJ_ROLES[M.myRole])}</div><div class="name">${esc(p.nama)}</div></div>
      ${Session.bisa('kelola') ? `<button class="ibtn" style="color:#fff" id="pj-set" title="Pengaturan proyek">${I('gear')}</button>` : ''}</div></div></div>
      <div class="wrap"><div class="wallet" id="h-wallet">${UI.loader()}</div>
      <div class="tahap-bar">${Core.TAHAP.map((x, i) => `<div class="tb ${Core.TAHAP.findIndex(y => y.id === p.tahap) >= i ? 'on' : ''}" style="--tc:${x.warna}"><i></i><span>${esc(x.nama.split(' ')[0])}</span></div>`).join('')}</div>
      <div class="sec-title"><h3>Menu proyek</h3>${p.isi_publik ? '<span class="chip ok">' + I('globe') + ' Publik</span>' : '<span class="chip gray">' + I('lock') + ' Terbatas</span>'}</div>
      <div class="tiles">${tiles.map(x => `<a class="tile" href="${x.href}"><div class="t-ico ${x.c}">${I(x.ico)}</div><div class="t-lbl">${x.label}</div>${x.badge ? '<span class="badge hidden" data-qbadge></span>' : ''}${x.id === 'tugas' && p.tugas_saya ? `<span class="badge">${p.tugas_saya}</span>` : ''}</a>`).join('')}</div>
      <div class="sec-title"><h3>Tugas berjalan</h3><a class="small" href="#/tugas">Semua</a></div><div id="pj-tasks"></div>
      <div style="height:14px"></div></div>`);
    const st = $('#pj-set'); if (st) st.onclick = () => WS.editProyek(p);
    const mine = (M.tasks || []).filter(x => x.status !== 'selesai').sort((a, b) => (a.tenggat || '9') < (b.tenggat || '9') ? -1 : 1).slice(0, 4);
    $('#pj-tasks').innerHTML = mine.length ? `<div class="list">${mine.map(WS.baris).join('')}</div>` : `<div class="card small muted">Tidak ada tugas berjalan.</div>`;
    $$('#pj-tasks [data-task]').forEach(li => li.onclick = () => WS.editTugas(M.tasks.find(x => x.id === li.dataset.task), () => App.route()));
    const aktif = M.forms.filter(f => f.status === 'aktif');
    const q = await Sync.badge();
    let ikm = '';
    if (Session.bisa('agregat') && aktif[0]) {
      try {
        const agg = await API.call('aggregate', { form_id: aktif[0].id, filter: {} });
        const um = Core.unsurQuestions(aktif[0]);
        if (um.length) { const r = Core.ikm(aktif[0], agg.all); ikm = `<div class="w-full">${UI.mutu(r.mutu)}<div class="grow"><b>IKM ${fmt.n(r.konversi, 2)}</b> · ${esc(r.kinerja)}<div class="small muted">${esc(aktif[0].judul)} · ${fmt.n(agg.total)} responden</div></div><a href="#/dashboard?form=${aktif[0].id}" class="btn sm ghost">Detail</a></div>`; }
        else ikm = `<div class="w-full"><div class="grow"><b>${fmt.n(agg.total)} respons</b><div class="small muted">${esc(aktif[0].judul)}</div></div><a href="#/dashboard?form=${aktif[0].id}" class="btn sm ghost">Dashboard</a></div>`;
      } catch (e) { }
    }
    const lim = pk.respons ? `<div class="w-full small"><span class="chip warn">${esc(pk.nama)}</span><div class="grow">Batas ${fmt.n(pk.respons)} respons per form${pk.kedaluwarsa ? ' · <b style="color:var(--bad)">masa paket berakhir</b>' : ''}</div><a class="btn sm ghost" href="#/paket/mandiri">Upgrade</a></div>` : pk.kedaluwarsa ? `<div class="w-full small" style="color:var(--bad)"><b>Masa berlaku paket berakhir.</b> Survei tidak menerima respons baru.</div>` : '';
    $('#h-wallet').innerHTML = `<div class="w-item"><div class="w-val">${aktif.length}</div><div class="w-lbl">Survei aktif</div></div>
      <div class="w-item"><div class="w-val">${M.members.length}</div><div class="w-lbl">Anggota</div></div>
      <div class="w-item"><div class="w-val">${q}</div><div class="w-lbl">Antrean</div></div>${ikm}${lim}`;
  },

  /* =============== TUGAS TIM (Kanban) =============== */
  tugasFilter: 'semua',
  baris(t) {
    const tl = t.tenggat && t.status !== 'selesai' && t.tenggat < fmt.today();
    const m = (Master.data.members || []).find(x => x.email === t.pic);
    return `<div class="li" data-task="${t.id}"><div class="avatar sm">${inisial(m ? m.nama : t.pic)}</div><div class="grow"><div class="li-t">${esc(t.judul)}</div><div class="li-s">${esc(m ? m.nama : t.pic || 'Belum ada PIC')}${t.tenggat ? ' · <span style="' + (tl ? 'color:var(--bad);font-weight:700' : '') + '">' + fmt.date(t.tenggat) + '</span>' : ''}${t.target ? ' · ' + (t.capaian || 0) + '/' + t.target : ''}</div></div><span class="chip ${t.status === 'selesai' ? 'ok' : t.status === 'proses' ? 'info' : 'gray'}">${esc((Core.STATUS_TUGAS.find(s => s.id === t.status) || {}).nama || t.status)}</span></div>`;
  },
  async tugas() {
    const M = await Master.load(true);
    const me = Session.user.email, f = this.tugasFilter;
    let list = M.tasks.slice();
    if (f === 'saya') list = list.filter(t => t.pic === me);
    const kartu = t => {
      const tl = t.tenggat && t.status !== 'selesai' && t.tenggat < fmt.today();
      const m = M.members.find(x => x.email === t.pic);
      const pr = t.target ? Math.min(100, Math.round((+t.capaian || 0) / t.target * 100)) : null;
      const bisa = Session.bisa('tugas') || t.pic === me;
      return `<div class="tk-card prio-${t.prioritas || 'sedang'}" data-id="${t.id}" ${bisa ? 'draggable="true"' : ''} data-bisa="${bisa ? 1 : ''}"><div class="tk-t">${esc(t.judul)}</div>${t.deskripsi ? `<div class="tk-d">${esc(t.deskripsi)}</div>` : ''}
        ${pr !== null ? `<div class="pbar"><i style="width:${pr}%"></i></div><div class="small muted">${t.capaian || 0} / ${t.target}</div>` : ''}
        <div class="tk-f"><div class="avatar xs" title="${esc(m ? m.nama : t.pic)}">${inisial(m ? m.nama : t.pic)}</div><span class="grow small ${tl ? 'late' : 'muted'}">${t.tenggat ? (tl ? 'Terlambat · ' : '') + fmt.date(t.tenggat) : ''}</span>${t.prioritas === 'tinggi' ? '<span class="chip bad">Tinggi</span>' : ''}</div></div>`;
    };
    App.view(UI.topbar('Tugas Tim', { right: Session.bisa('tugas') ? `<button class="ibtn" id="tk-add" title="Tambah tugas">${I('plus')}</button>` : '' }) + `<div class="wrap mt">
      <div class="row"><div class="seg grow" id="tk-f"><button data-f="semua" class="${f === 'semua' ? 'on' : ''}">Semua (${M.tasks.length})</button><button data-f="saya" class="${f === 'saya' ? 'on' : ''}">Tugas saya (${M.tasks.filter(t => t.pic === me).length})</button></div></div>
      <div class="kanban mt">${Core.STATUS_TUGAS.map(s => { const ts = list.filter(t => (t.status || 'belum') === s.id); return `<div class="kb-col" data-col="${s.id}"><div class="kb-h">${esc(s.nama)}<span class="kb-n">${ts.length}</span></div><div class="kb-list">${ts.map(kartu).join('') || '<div class="kb-empty">—</div>'}</div>${s.id === 'belum' && Session.bisa('tugas') ? `<button class="kb-add" data-add>${I('plus')} Tambah tugas</button>` : ''}</div>`; }).join('')}</div>
      <p class="help center">Ketuk kartu untuk mengubah status/capaian. Di desktop, seret kartu antar kolom.</p></div>`);
    $$('#tk-f button').forEach(b => b.onclick = () => { this.tugasFilter = b.dataset.f; WS.tugas(); });
    const add = () => WS.editTugas(null, () => WS.tugas());
    const a = $('#tk-add'); if (a) a.onclick = add;
    $$('[data-add]').forEach(b => b.onclick = add);
    $$('.tk-card').forEach(c => c.onclick = () => WS.editTugas(M.tasks.find(t => t.id === c.dataset.id), () => WS.tugas()));
    WS.dnd($('#app'), '.tk-card', '.kb-col', async (id, col) => { try { await API.call('save', { table: 'tasks', row: { id, status: col } }); } catch (e) { UI.toast(e.message, 'bad'); } WS.tugas(); }, el => !!el.dataset.bisa);
  },
  editTugas(t, done) {
    const M = Master.data, baru = !t, full = Session.bisa('tugas');
    t = t || { status: 'belum', prioritas: 'sedang', pic: '' };
    if (!full && t.pic !== Session.user.email) { UI.sheet(`<div class="small">${WS.baris(t)}</div>${t.deskripsi ? `<p>${esc(t.deskripsi)}</p>` : ''}`, { title: 'Detail tugas' }); return; }
    const ro = full ? '' : 'disabled';
    const s = UI.sheet(`<div class="field"><label>Judul tugas</label><input class="inp" id="tk-j" value="${esc(t.judul || '')}" ${ro}></div>
      <div class="field"><label>Deskripsi</label><textarea class="inp" id="tk-d" rows="2" ${ro}>${esc(t.deskripsi || '')}</textarea></div>
      <div class="row" style="gap:8px"><div class="field grow"><label>PIC</label><select class="inp" id="tk-p" ${ro}>${UI.opts(M.members, t.pic, 'email', 'nama', '— pilih —')}</select></div><div class="field grow"><label>Tenggat</label><input class="inp" type="date" id="tk-tg" value="${esc(String(t.tenggat || '').slice(0, 10))}" ${ro}></div></div>
      <div class="row" style="gap:8px"><div class="field grow"><label>Status</label><select class="inp" id="tk-s">${UI.opts(Core.STATUS_TUGAS, t.status)}</select></div><div class="field grow"><label>Prioritas</label><select class="inp" id="tk-pr" ${ro}>${UI.opts([{ id: 'rendah', nama: 'Rendah' }, { id: 'sedang', nama: 'Sedang' }, { id: 'tinggi', nama: 'Tinggi' }], t.prioritas)}</select></div></div>
      <div class="row" style="gap:8px"><div class="field grow"><label>Target (angka, opsional)</label><input class="inp" type="number" id="tk-tr" value="${esc(t.target || '')}" placeholder="mis. 60 responden" ${ro}></div><div class="field grow"><label>Capaian</label><input class="inp" type="number" id="tk-c" value="${esc(t.capaian || '')}"></div></div>
      <div class="row mt">${!baru && full ? `<button class="btn danger" id="tk-del">${I('trash')}</button>` : ''}<button class="btn grow" id="tk-ok">Simpan</button></div>`, { title: baru ? 'Tugas baru' : 'Edit tugas' });
    $('#tk-ok', s).onclick = async () => {
      const row = { id: t.id, status: $('#tk-s', s).value, capaian: $('#tk-c', s).value };
      if (full) Object.assign(row, { judul: $('#tk-j', s).value.trim(), deskripsi: $('#tk-d', s).value, pic: $('#tk-p', s).value, tenggat: $('#tk-tg', s).value, prioritas: $('#tk-pr', s).value, target: $('#tk-tr', s).value });
      if (full && !row.judul) { UI.toast('Judul wajib diisi', 'bad'); return; }
      if (row.target && row.capaian !== '' && +row.capaian >= +row.target && row.status !== 'selesai' && await UI.confirm('Capaian sudah memenuhi target. Tandai tugas selesai?', 'Tandai selesai')) row.status = 'selesai';
      try { await API.call('save', { table: 'tasks', row }); s.remove(); UI.toast('Tugas tersimpan', 'ok'); done && done(); } catch (e) { UI.toast(e.message, 'bad'); }
    };
    const d = $('#tk-del', s); if (d) d.onclick = async () => { if (await UI.confirm('Hapus tugas ini?', 'Hapus', true)) { await API.call('remove', { table: 'tasks', id: t.id }); s.remove(); done && done(); } };
  },

  /* =============== ANGGOTA & UNDANGAN =============== */
  async anggota() {
    const M = await Master.load(true);
    const kelola = Session.bisa('kelola');
    const link = inv => App.base + '#/undangan/' + inv.token;
    App.view(UI.topbar('Anggota Proyek', { right: kelola ? `<button class="ibtn" id="ag-add" title="Tambah anggota">${I('plus')}</button>` : '' }) + `<div class="wrap narrow mt">
      <div class="card small" style="background:var(--pri-soft);box-shadow:none"><b>${esc(M.project.nama)}</b> — ${M.project.isi_publik ? 'survei aktif dapat diisi publik lewat link/QR,' : 'survei hanya diisi petugas proyek,'} sedangkan data, dashboard internal & laporan hanya untuk anggota di bawah ini.</div>
      <div class="list mt">${M.members.map(m => `<div class="li" data-m="${esc(m.email)}"><div class="avatar sm">${inisial(m.nama)}</div><div class="grow"><div class="li-t">${esc(m.nama)}${m.email === Session.user.email ? ' <span class="small muted">(Anda)</span>' : ''}</div><div class="li-s">${esc(m.email)}</div></div>${peranChip(m.peran)}</div>`).join('')}</div>
      ${kelola ? `<div class="sec-title"><h3>Tautan undangan aktif</h3><button class="btn sm ghost" id="ag-inv">${I('link')} Buat tautan</button></div>
        <div class="list">${M.invites.length ? M.invites.map(v => `<div class="li" style="cursor:default"><div class="li-ico c9">${I('link')}</div><div class="grow"><div class="li-t">${esc(Core.PROJ_ROLES[v.peran])}${v.email ? ' · ' + esc(v.email) : ' · siapa saja'}</div><div class="li-s">Berlaku s.d. ${fmt.date(v.kedaluwarsa)}${v.email ? '' : ' · bisa dipakai berulang'}</div></div><button class="ibtn" data-cp="${v.token}" title="Salin">${I('copy')}</button><button class="ibtn" data-rv="${v.token}" title="Cabut">${I('trash')}</button></div>`).join('') : `<div class="card small muted">Belum ada tautan undangan.</div>`}</div>` : ''}
      <div class="sec-title"><h3>Hak akses peran</h3></div><div class="card small"><table class="tbl"><tr><th>Peran</th><th>Akses</th></tr>
        <tr><td><b>Koordinator Proyek</b></td><td>Semua menu: form, fasilitas, periode, anggota, visibilitas, data, laporan</td></tr>
        <tr><td><b>Data Manager</b></td><td>Validasi & edit data, impor, dashboard, laporan, kelola tugas, mengisi survei</td></tr>
        <tr><td><b>Enumerator</b></td><td>Mengisi survei (offline), melihat & memperbarui tugasnya sendiri</td></tr>
        <tr><td><b>Pengamat</b></td><td>Dashboard & laporan agregat saja (mis. Kepala Dinas/Puskesmas)</td></tr></table></div></div>`);
    if (!kelola) return;
    const peranSel = (id, v) => `<select class="inp" id="${id}">${Object.keys(Core.PROJ_ROLES).filter(r => r !== 'pemilik').map(r => `<option value="${r}" ${v === r ? 'selected' : ''}>${Core.PROJ_ROLES[r]}</option>`).join('')}</select>`;
    const share = inv => {
      const url = link(inv), txt = `Anda diundang bergabung ke proyek "${M.project.nama}" sebagai ${Core.PROJ_ROLES[inv.peran]} di Survey Master. Buka: ${url}`;
      const s = UI.sheet(`<p class="small muted" style="margin-top:0">Kirim tautan ini. Penerima yang belum punya akun dapat mendaftar dan langsung bergabung tanpa menunggu persetujuan.</p><input class="inp" readonly value="${esc(url)}"><div class="row mt"><button class="btn line grow" id="sh-cp">${I('copy')} Salin</button><a class="btn grow" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">${I('wa')} WhatsApp</a></div>`, { title: 'Tautan undangan' });
      $('#sh-cp', s).onclick = () => UI.copy(url);
    };
    $('#ag-inv').onclick = () => {
      const s = UI.sheet(`<div class="field"><label>Peran</label>${peranSel('iv-p', 'enumerator')}</div><div class="field"><label>Khusus email (opsional)</label><input class="inp" type="email" id="iv-e" placeholder="kosongkan = siapa saja yang menerima tautan"></div><div class="field"><label>Masa berlaku</label><select class="inp" id="iv-h"><option value="3">3 hari</option><option value="7">7 hari</option><option value="14" selected>14 hari</option><option value="30">30 hari</option></select></div><button class="btn block" id="iv-ok">${I('link')} Buat tautan</button>`, { title: 'Undang anggota' });
      $('#iv-ok', s).onclick = async () => { const inv = await API.call('inviteCreate', { peran: $('#iv-p', s).value, email: $('#iv-e', s).value.trim(), hari: $('#iv-h', s).value }); s.remove(); await Master.load(true); WS.anggota(); share(inv); };
    };
    $$('[data-cp]').forEach(b => b.onclick = () => share(M.invites.find(v => v.token === b.dataset.cp)));
    $$('[data-rv]').forEach(b => b.onclick = async () => { if (await UI.confirm('Cabut tautan undangan ini?', 'Cabut', true)) { await API.call('inviteRevoke', { token: b.dataset.rv }); WS.anggota(); } });
    $('#ag-add').onclick = () => {
      const s = UI.sheet(`<div class="field"><label>Email akun</label><input class="inp" type="email" id="ag-e" placeholder="nama@instansi.go.id"></div><div class="field"><label>Peran di proyek</label>${peranSel('ag-p', 'enumerator')}</div>
        ${M.faskes.length > 1 ? `<div class="field"><label>Batasi ke fasilitas (opsional)</label>${M.faskes.map(f => `<label class="opt multi" data-f="${f.id}"><span class="dot"></span><span>${esc(f.nama)}</span></label>`).join('')}</div>` : ''}
        <div class="err hidden" id="ag-err"></div><button class="btn block" id="ag-ok">Tambahkan</button><p class="help">Belum punya akun? Gunakan <b>Buat tautan</b> undangan.</p>`, { title: 'Tambah anggota' });
      const sel = new Set(); $$('[data-f]', s).forEach(o => o.onclick = e => { e.preventDefault(); sel.has(o.dataset.f) ? sel.delete(o.dataset.f) : sel.add(o.dataset.f); o.classList.toggle('on'); });
      $('#ag-ok', s).onclick = async () => {
        try { await API.call('memberSave', { email: $('#ag-e', s).value, peran: $('#ag-p', s).value, faskes_ids: sel.size ? Array.from(sel) : undefined }); s.remove(); UI.toast('Anggota ditambahkan', 'ok'); WS.anggota(); }
        catch (e) {
          if (!/belum terdaftar/.test(e.message)) { const er = $('#ag-err', s); er.textContent = e.message; er.classList.remove('hidden'); return; }
          const em = $('#ag-e', s).value.trim(), pr = $('#ag-p', s).value; s.remove();
          if (await UI.confirm(e.message.split('.')[0] + '. Buat tautan undangan khusus untuk ' + em + '?', 'Buat undangan')) { const inv = await API.call('inviteCreate', { peran: pr, email: em, hari: 14 }); await Master.load(true); WS.anggota(); share(inv); }
        }
      };
    };
    $$('[data-m]').forEach(li => li.onclick = () => {
      const m = M.members.find(x => x.email === li.dataset.m);
      if (m.pemilik) return;
      const s = UI.sheet(`<div class="li" style="cursor:default;padding:0"><div class="avatar sm">${inisial(m.nama)}</div><div class="grow"><b>${esc(m.nama)}</b><div class="small muted">${esc(m.email)}</div></div></div><div class="field mt"><label>Peran</label>${peranSel('mb-p', m.peran)}</div>
        <div class="row"><button class="btn danger" id="mb-del">${I('trash')} Keluarkan</button><button class="btn grow" id="mb-ok">Simpan</button></div>`, { title: 'Anggota' });
      $('#mb-ok', s).onclick = async () => { await API.call('memberSave', { email: m.email, peran: $('#mb-p', s).value }); s.remove(); WS.anggota(); };
      $('#mb-del', s).onclick = async () => { if (await UI.confirm('Keluarkan ' + m.nama + ' dari proyek?', 'Keluarkan', true)) { await API.call('memberRemove', { id: m.id }); s.remove(); WS.anggota(); } };
    });
  }
};
