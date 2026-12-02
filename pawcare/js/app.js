/* PawCare — router, shell, autentikasi, halaman umum. */
(function () {
  const { esc, icon, api, $, $$ } = PC;
  const routes = [];
  let cleanup = [];
  PC.onLeave = fn => cleanup.push(fn);

  PC.route = (pattern, handler, opts) => {
    const keys = [];
    const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '$');
    routes.push({ re, keys, handler, opts: opts || {} });
  };

  PC.homeFor = u => !u ? '#/login' : u.role === 'admin' ? '#/admin' : u.role === 'partner' ? '#/p/home' : '#/home';

  async function dispatch() {
    cleanup.forEach(fn => { try { fn(); } catch (e) { } });
    cleanup = [];
    PC.closeModal();
    const raw = location.hash.slice(1) || '/';
    const [path, qs] = raw.split('?');
    const query = Object.fromEntries(new URLSearchParams(qs || ''));
    if (path === '/' || path === '') { location.replace(PC.homeFor(PC.state.user)); return; }
    for (const r of routes) {
      const m = path.match(r.re);
      if (!m) continue;
      const params = {};
      r.keys.forEach((k, i) => { params[k] = decodeURIComponent(m[i + 1]); });
      if (r.opts.auth !== false && !PC.state.token) { PC.LS.set('afterLogin', location.hash); location.hash = '#/login'; return; }
      if (r.opts.role && PC.state.user && r.opts.role.indexOf(PC.state.user.role) < 0) { location.replace(PC.homeFor(PC.state.user)); return; }
      window.scrollTo(0, 0);
      try { await r.handler(params, query); } catch (e) { console.error(e); if (!$('#app main')) PC.render({ title: 'Terjadi kesalahan', back: true, html: PC.empty('siren', 'Gagal memuat', e.message) }); }
      return;
    }
    PC.render({ title: 'Tidak ditemukan', back: true, html: PC.empty('search', 'Halaman tidak ditemukan', '', `<a class="btn" href="${PC.homeFor(PC.state.user)}">Ke beranda</a>`) });
  }
  window.addEventListener('hashchange', dispatch);

  const NAVS = {
    owner: [['home', '#/home', 'home', 'Beranda'], ['pets', '#/pets', 'paw', 'Hewanku'], ['activity', '#/activity', 'list', 'Aktivitas'], ['notif', '#/notifications', 'bell', 'Notifikasi'], ['account', '#/account', 'user', 'Akun']],
    partner: [['phome', '#/p/home', 'home', 'Beranda'], ['pbookings', '#/p/bookings', 'cal', 'Jadwal'], ['pconsults', '#/p/consults', 'chat', 'Chat'], ['pwallet', '#/p/wallet', 'wallet', 'Dompet'], ['pmenu', '#/p/menu', 'menu', 'Menu']],
    admin: [['adash', '#/admin', 'chart', 'Dashboard'], ['apartners', '#/admin/partners', 'users', 'Mitra'], ['afinance', '#/admin/finance', 'wallet', 'Keuangan'], ['acontent', '#/admin/content', 'doc', 'Konten'], ['amenu', '#/admin/menu', 'menu', 'Lainnya']]
  };

  /**
   * Render halaman. opts: {title, back, nav, html, top (html header custom), wide, noNav, actions}
   */
  PC.render = (opts) => {
    const u = PC.state.user;
    const role = u ? u.role : null;
    const app = $('#app');
    const wide = role === 'partner' || role === 'admin';
    app.className = (wide ? 'wide ' : '') + (opts.noNav || !role ? 'nonav' : '');
    let nav = '';
    if (role && !opts.noNav) {
      const items = NAVS[role].filter(n => !(n[0] === 'pconsults' && u.partner && ['vet', 'clinic'].indexOf(u.partner.type) < 0));
      nav = `<nav class="nav"><div><div class="navlogo">${icon('paw')} ${esc(PC.cfg.APP_NAME)}</div>${items.map(n => `<a href="${n[1]}" class="${opts.nav === n[0] ? 'on' : ''}">${icon(n[2])}<span>${n[3]}</span>${n[0] === 'notif' && PC.state.unread ? `<b class="count">${PC.state.unread}</b>` : ''}</a>`).join('')}</div></nav>`;
    }
    const backHref = typeof opts.back === 'string' ? opts.back : '';
    const top = opts.top !== undefined ? opts.top : `<header class="topbar">${opts.back ? `<button class="back" aria-label="Kembali" onclick="${backHref ? `location.hash='${backHref}'` : 'history.length>1?history.back():location.hash=PC.homeFor(PC.state.user)'}">${icon('back')}</button>` : ''}<h1>${esc(opts.title || '')}</h1>${opts.actions || ''}</header>`;
    app.innerHTML = (wide && nav ? nav : '') + `<main>${top}${opts.html || ''}</main>` + (!wide ? nav : '');
    return app;
  };

  PC.refreshUnread = async () => {
    if (!PC.state.token || !PC.state.user || PC.state.user.role !== 'owner') return;
    try {
      const r = await api('notifications.list', { limit: 1 }, { silent: true });
      PC.state.unread = r.unread;
      const n = $('.nav a[href="#/notifications"]');
      if (n) { const c = n.querySelector('.count'); if (r.unread) { if (c) c.textContent = r.unread; else n.insertAdjacentHTML('beforeend', `<b class="count">${r.unread}</b>`); } else if (c) c.remove(); }
    } catch (e) { }
  };

  async function loadSettings() {
    try { PC.state.settings = await api('public.settings', {}, { silent: true }); PC.LS.set('settings', PC.state.settings); } catch (e) { }
  }

  /* ------------------------------ Auth ------------------------------ */
  function afterAuth(res) {
    PC.setSession(res.token, res.user);
    const next = PC.LS.get('afterLogin', '');
    PC.LS.del('afterLogin');
    location.hash = next && next !== '#/login' ? next : PC.homeFor(res.user);
    PC.refreshUnread();
  }

  PC.route('/login', () => {
    if (PC.state.token) { location.replace(PC.homeFor(PC.state.user)); return; }
    const demo = PC.state.settings.paymentMode === 'mock';
    PC.render({
      noNav: true, top: '', html: `
      <div class="brandbar" style="padding-bottom:70px"><div class="logo">${icon('paw', 26)} ${esc(PC.cfg.APP_NAME)}</div><p style="margin-top:10px;opacity:.9">Satu buku kesehatan digital untuk setiap hewan, terhubung ke dokter, klinik, groomer & toko.</p></div>
      <div class="page pull"><div class="card">
        <h2 class="mb">Masuk</h2>
        <form id="f">${PC.fields([{ name: 'email', label: 'Email', type: 'email', required: true }, { name: 'password', label: 'Password', type: 'password', required: true }])}
        <button class="btn block" type="submit">Masuk</button></form>
        <div class="row between mt"><a href="#/forgot" class="small">Lupa password?</a><a href="#/register" class="small bold">Daftar akun baru</a></div>
      </div>
      ${demo || PC.demo ? `<div class="notice info mt"><div><b>${PC.demo ? 'Mode demo: data tersimpan di browser ini' : 'Mode uji pembayaran aktif'}</b><p class="small mt">Pemilik: <a href="#" data-demo="owner@demo.test">owner@demo.test</a><br>Mitra: <a href="#" data-demo="vet@demo.test">vet@</a> · <a href="#" data-demo="clinic@demo.test">clinic@</a> · <a href="#" data-demo="groomer@demo.test">groomer@</a> · <a href="#" data-demo="shop@demo.test">shop@</a> · <a href="#" data-demo="lab@demo.test">lab@demo.test</a><br>Password: <b>demo12345</b>${PC.demo ? ' · Admin: <a href="#" data-demo="admin@pawcare.test" data-pw="admin12345">admin@pawcare.test</a> / admin12345' : ''}</p></div></div>` : ''}
      <p class="center mt2"><a href="#/register?partner=1" class="small">Daftar sebagai mitra (dokter, klinik, groomer, toko)</a></p></div>` });
    $$('[data-demo]').forEach(a => a.onclick = ev => { ev.preventDefault(); $('[name=email]').value = a.dataset.demo; $('[name=password]').value = a.dataset.pw || 'demo12345'; });
    $('#f').onsubmit = e => {
      e.preventDefault();
      PC.busy(e.submitter || $('#f button'), async () => {
        const d = await PC.readForm($('#f'));
        let shard = '';
        if (PC.multi) { await PC.loadShards(); shard = (await PC.mapi('master.locate', { email: d.email })).shard; }
        afterAuth(await api('auth.login', d, { shard }));
      });
    };
  }, { auth: false });

  PC.route('/register', (p, q) => {
    const partner = q.partner === '1';
    PC.render({
      title: partner ? 'Daftar mitra' : 'Daftar akun', back: '#/login', noNav: true, html: `<div class="page"><div class="card"><form id="f">
      ${partner ? '<div class="notice info mb">Akun mitra akan diverifikasi admin (STR/SIP, izin usaha) sebelum tampil di aplikasi.</div>' : ''}
      ${PC.fields([
        partner ? { name: 'partnerType', label: 'Jenis mitra', type: 'select', options: Object.entries(PC.PTYPE), required: true } : null,
        partner ? { name: 'businessName', label: 'Nama praktik / usaha', required: true, placeholder: 'mis. Klinik Hewan Sehat' } : null,
        { name: 'name', label: partner ? 'Nama penanggung jawab' : 'Nama lengkap', required: true },
        { name: 'email', label: 'Email', type: 'email', required: true },
        { name: 'phone', label: 'No. HP (WhatsApp)', type: 'tel', required: true, placeholder: '08…' },
        PC.multi ? { name: 'shard', label: partner ? 'Kota praktik' : 'Kota tempat tinggal', type: 'select', required: true, options: PC.state.shards.map(s => [s.code, s.city]), value: PC.browseShard() } : { name: 'city', label: 'Kota', value: PC.cfg.DEFAULT_CITY },
        partner ? { name: 'address', label: 'Alamat praktik' } : null,
        partner ? { name: 'licenseNo', label: 'Nomor SIP / izin usaha' } : null,
        { name: 'password', label: 'Password (min. 8 karakter)', type: 'password', required: true },
        !partner ? { name: 'referralCode', label: 'Kode undangan (opsional)' } : null
      ])}
      <label class="check"><input type="checkbox" required><span class="small">Saya menyetujui Syarat & Ketentuan serta Kebijakan Privasi, termasuk pemrosesan data hewan dan pemilik sesuai UU Pelindungan Data Pribadi.</span></label>
      <button class="btn block">Daftar</button></form></div></div>` });
    $('#f').onsubmit = e => {
      e.preventDefault();
      PC.busy($('#f .btn'), async () => {
        const d = await PC.readForm($('#f'));
        if (PC.multi) { d.city = PC.shardCity(d.shard); PC.setBrowseShard(d.shard); }
        afterAuth(await api('auth.register', d, { shard: d.shard }));
      });
    };
  }, { auth: false });

  PC.locateShard = async () => {
    if (!PC.multi) return '';
    await PC.loadShards();
    const email = ($('#f1 [name=email]') || {}).value;
    return (await PC.mapi('master.locate', { email })).shard;
  };

  PC.route('/forgot', () => {
    PC.render({
      title: 'Lupa password', back: '#/login', noNav: true, html: `<div class="page"><div class="card">
      <form id="f1"><p class="muted small mb">Kami akan mengirim kode 6 digit ke email Anda.</p>${PC.fields([{ name: 'email', label: 'Email', type: 'email', required: true }])}<button class="btn block">Kirim kode</button></form>
      <form id="f2" class="hidden mt2">${PC.fields([{ name: 'code', label: 'Kode dari email', required: true, inputmode: 'numeric' }, { name: 'newPassword', label: 'Password baru', type: 'password', required: true }])}<button class="btn block">Simpan password</button></form></div></div>` });
    $('#f1').onsubmit = e => { e.preventDefault(); PC.busy($('#f1 .btn'), async () => { PC.state.resetShard = await PC.locateShard().catch(() => ''); await api('auth.requestReset', await PC.readForm($('#f1')), { shard: PC.state.resetShard }); PC.toast('Jika email terdaftar, kode telah dikirim', 'ok'); $('#f2').classList.remove('hidden'); }); };
    $('#f2').onsubmit = e => { e.preventDefault(); PC.busy($('#f2 .btn'), async () => { const d = await PC.readForm($('#f2')); d.email = $('#f1 [name=email]').value; await api('auth.resetPassword', d, { shard: PC.state.resetShard }); PC.toast('Password diperbarui, silakan masuk', 'ok'); location.hash = '#/login'; }); };
  }, { auth: false });

  PC.logout = async () => {
    if (!(await PC.confirm('Keluar?', 'Anda perlu masuk lagi untuk memakai aplikasi.', 'Keluar'))) return;
    try { await api('auth.logout', {}, { silent: true }); } catch (e) { }
    PC.clearSession();
    location.hash = '#/login';
  };

  /* --------------------------- Pembayaran --------------------------- */
  PC.route('/payment/:id', async (p) => {
    PC.render({ title: 'Status pembayaran', noNav: true, back: PC.homeFor(PC.state.user), html: `<div class="page" id="pay">${PC.skeleton(2)}</div>` });
    let tries = 0, timer = null;
    PC.onLeave(() => clearTimeout(timer));
    async function check() {
      let pay;
      try { pay = await api('payments.check', { id: p.id }, { silent: tries > 0 }); } catch (e) { return; }
      const el = $('#pay'); if (!el) return;
      if (pay.status === 'paid') {
        el.innerHTML = `<div class="card center"><div class="empty" style="padding:10px"><div class="ic" style="background:var(--ok-50);color:var(--ok)">${icon('check', 40)}</div><h2>Pembayaran berhasil</h2><p class="muted mt">${esc(pay.description)}</p><p class="price mt" style="font-size:22px">${PC.rp(pay.amount)}</p></div><a class="btn block" href="${pay.next}">Lanjutkan</a></div>`;
        PC.LS.del('lastPayment');
      } else if (pay.status === 'pending') {
        el.innerHTML = `<div class="card center"><div class="empty" style="padding:10px"><div class="ic" style="background:var(--warn-50);color:var(--warn)">${icon('wallet', 40)}</div><h2>Menunggu pembayaran</h2><p class="muted mt">${esc(pay.description)}</p><p class="price mt" style="font-size:22px">${PC.rp(pay.amount)}</p><p class="tiny muted mt">Status diperbarui otomatis setelah pembayaran diterima Mayar.</p></div>
          <a class="btn block" href="${esc(pay.link)}">Bayar sekarang</a><button class="btn line block mt" id="re">Cek status</button></div>`;
        $('#re').onclick = () => { tries = 0; check(); };
        if (tries++ < 15) timer = setTimeout(check, 4000);
      } else {
        el.innerHTML = `<div class="card center">${PC.empty('siren', 'Pembayaran ' + (pay.status === 'expired' ? 'kedaluwarsa' : pay.status), pay.description)}<a class="btn block" href="${PC.homeFor(PC.state.user)}">Ke beranda</a></div>`;
      }
    }
    check();
  });

  PC.route('/mockpay/:id', async (p) => {
    PC.render({
      title: 'Simulasi pembayaran', noNav: true, back: true, html: `<div class="page"><div class="card">
      <div class="notice mb">Mode uji (MAYAR_MODE=mock). Di produksi halaman ini diganti halaman checkout Mayar (QRIS, VA, e-wallet, kartu).</div>
      <p class="muted">Tagihan</p><h2 id="desc" class="mt">…</h2><p class="price mt" id="amt" style="font-size:24px"></p>
      <button class="btn block mt2" id="ok" disabled>Simulasikan bayar berhasil</button><a class="btn line block mt" href="#/payment/${esc(p.id)}">Bayar nanti</a></div></div>` });
    const pay = await api('payments.check', { id: p.id });
    $('#desc').textContent = pay.description; $('#amt').textContent = PC.rp(pay.amount);
    if (pay.status !== 'pending') { location.replace('#/payment/' + p.id); return; }
    $('#ok').disabled = false;
    $('#ok').onclick = e => PC.busy(e.target, async () => { await api('payments.mockPay', { id: p.id }); location.replace('#/payment/' + p.id); });
  });

  /* --------------------------- Notifikasi --------------------------- */
  PC.route('/notifications', async (p, q) => {
    const tabs = [['', 'Semua'], ['reminder', 'Pengingat'], ['transaction', 'Transaksi'], ['promo', 'Promo'], ['info', 'Info']];
    const cat = q.c || '';
    PC.render({
      title: 'Notifikasi', nav: 'notif', actions: `<button class="linkbtn small" id="all">Tandai dibaca</button>`,
      html: `<div class="tabs">${tabs.map(t => `<a class="tab ${t[0] === cat ? 'on' : ''}" href="#/notifications?c=${t[0]}">${t[1]}</a>`).join('')}</div><div class="page" id="list">${PC.skeleton(4)}</div>`
    });
    const r = await api('notifications.list', { category: cat, limit: 100 });
    $('#list').innerHTML = r.items.length ? `<div class="card">${r.items.map(n => `<a class="list-item" href="${esc(n.link || '#/notifications')}" data-id="${n.id}" style="color:inherit">
      <div class="avatar sq" style="width:40px;height:40px">${icon(n.category === 'reminder' ? 'cal' : n.category === 'transaction' ? 'wallet' : n.category === 'promo' ? 'gift' : 'bell', 20)}</div>
      <div class="grow"><div class="row between"><b class="small ${PC.bool(n.read) ? '' : ''}">${esc(n.title)}</b>${PC.bool(n.read) ? '' : '<span class="dot" style="background:var(--accent)"></span>'}</div><p class="small muted">${esc(n.body)}</p><p class="tiny muted">${PC.datetime(n.createdAt)}</p></div></a>`).join('')}</div>` : PC.empty('bell', 'Belum ada notifikasi', 'Pengingat vaksin, status pesanan, dan promo akan muncul di sini.');
    $$('#list [data-id]').forEach(a => a.addEventListener('click', () => api('notifications.read', { id: a.dataset.id }, { silent: true }).then(PC.refreshUnread)));
    $('#all').onclick = async () => { await api('notifications.read', { all: true }); PC.state.unread = 0; dispatch(); };
  });

  /* ------------------------------ Boot ------------------------------ */
  PC.start = async () => {
    if (PC.demo) {
      try { await PC.startDemo(); } catch (e) { document.getElementById('app').innerHTML = '<div class="page"><div class="card mt2"><h2>Mode demo gagal dimuat</h2><p class="muted mt">' + PC.esc(e.message || e) + '</p></div></div>'; return; }
    } else if (PC.multi) {
      try { await PC.loadShards(); } catch (e) { if (!PC.state.shards.length) { document.getElementById('app').innerHTML = '<div class="page"><div class="card mt2"><h2>Tidak dapat terhubung</h2><p class="muted mt">Server pusat tidak dapat dihubungi. Periksa koneksi lalu muat ulang.</p></div></div>'; return; } }
    } else if (!PC.cfg.API_URL || PC.cfg.API_URL.indexOf('GANTI_DENGAN') >= 0) {
      document.getElementById('app').innerHTML = `<div class="page"><div class="card mt2"><h2>Konfigurasi belum lengkap</h2><p class="muted mt">Isi <b>API_URL</b> di <code>js/config.js</code> dengan URL Web App Google Apps Script Anda. Lihat docs/SETUP.md.</p></div></div>`;
      return;
    }
    loadSettings();
    if (PC.state.token) {
      api('auth.me', {}, { silent: true }).then(u => { PC.state.user = u; PC.LS.set('user', u); }).catch(() => { });
      PC.refreshUnread();
      setInterval(PC.refreshUnread, 60000);
    }
    dispatch();
  };

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
  }
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; PC.canInstall = true; });
  PC.install = async () => {
    if (deferredPrompt) { deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; PC.canInstall = false; }
    else PC.modal('Pasang aplikasi', `<p class="muted">Android/Chrome: menu ⋮ → <b>Tambahkan ke layar utama</b>.<br><br>iPhone/Safari: tombol Bagikan → <b>Tambah ke Layar Utama</b>.</p>`);
  };
})();
