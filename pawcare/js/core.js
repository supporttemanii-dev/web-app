/* PawCare — inti: API client, state, helper UI. */
(function () {
  const PC = (window.PC = {});
  const CFG = window.PAWCARE_CONFIG || {};
  PC.cfg = CFG;

  /* ------------------------- State & storage ------------------------- */
  const LS = {
    get: (k, d) => { try { const v = localStorage.getItem('pc_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem('pc_' + k, JSON.stringify(v)); } catch (e) { } },
    del: k => { try { localStorage.removeItem('pc_' + k); } catch (e) { } }
  };
  PC.LS = LS;
  PC.state = { token: LS.get('token', ''), user: LS.get('user', null), settings: LS.get('settings', {}), cart: LS.get('cart', []) };

  PC.setSession = (token, user) => {
    PC.state.token = token; PC.state.user = user;
    LS.set('token', token); LS.set('user', user);
  };
  PC.clearSession = () => { PC.state.token = ''; PC.state.user = null; LS.del('token'); LS.del('user'); };

  /* ------------------------------ Mode demo ------------------------------ */
  PC.demo = !CFG.MASTER_URL && (!CFG.API_URL || /GANTI_DENGAN/.test(CFG.API_URL));
  const loadScript = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  PC.startDemo = async () => {
    await loadScript('js/demo/gas-browser.js');
    await loadScript('js/demo/backend.js');
    window.PawcareDemo.init();
  };

  /* --------------------------- Multi-kota --------------------------- */
  PC.multi = !!CFG.MASTER_URL;
  PC.state.shards = LS.get('shards', []);
  PC.shardOf = id => { const m = String(id || '').match(/^([A-Z]{3})-/); return m ? m[1] : ''; };
  PC.shardUrl = code => { const s = PC.state.shards.find(x => x.code === code); return s ? s.apiUrl : ''; };
  PC.shardCity = code => { const s = PC.state.shards.find(x => x.code === code); return s ? s.city : code; };
  PC.browseShard = () => LS.get('city', '') || (PC.state.user && PC.state.user.home) || (PC.state.shards[0] || {}).code || '';
  PC.setBrowseShard = code => LS.set('city', code);
  PC.loadShards = async () => {
    if (!PC.multi) return [];
    const r = await fetch(CFG.MASTER_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'public.shards' }) }).then(x => x.json());
    if (r.ok) { PC.state.shards = r.data; LS.set('shards', r.data); }
    return PC.state.shards;
  };
  /** Pilih server kota untuk sebuah aksi. Data pribadi → kota asal; transaksi → kota pemilik ID; jelajah → kota pilihan. */
  const HOME_ACTIONS = /^(auth|pets|records|vaccines|prescriptions|reminders|notifications|membership|insurance|triage|disputes)\./;
  const BROWSE_ACTIONS = ['public.home', 'public.settings', 'partners.search', 'products.search', 'events.list', 'emergency.list', 'lostfound.list', 'adoptions.list', 'articles.list', 'articles.get', 'lostfound.save', 'adoptions.save'];
  PC.routeShard = (action, data) => {
    if (!PC.multi) return '';
    const u = PC.state.user, home = u && u.home;
    if (u && u.role !== 'owner') return home;
    if (HOME_ACTIONS.test(action)) return home || PC.browseShard();
    data = data || {};
    for (const k of ['id', 'partnerId', 'eventId', 'refId', 'paymentId']) { const s = PC.shardOf(data[k]); if (s) return s; }
    if (action === 'orders.checkout' && data.items && data.items[0]) return PC.shardOf(data.items[0].productId);
    if (BROWSE_ACTIONS.indexOf(action) >= 0) return PC.browseShard();
    return home || PC.browseShard();
  };
  /** Jalankan aksi daftar di beberapa kota sekaligus lalu gabungkan (mis. aktivitas, dokter online). */
  PC.apiAll = async (action, data, shards) => {
    if (!PC.multi) return PC.api(action, data);
    const list = shards || Array.from(new Set([PC.state.user.home].concat(PC.state.user.shards || [])));
    const parts = await Promise.all(list.map(code => PC.api(action, data, { shard: code, silent: true }).catch(() => [])));
    return [].concat(...parts.map(p => Array.isArray(p) ? p : (p && p.items) || []));
  };
  PC.mapi = async (action, data) => {
    const r = await fetch(CFG.MASTER_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, data: data || {}, token: LS.get('mtoken', '') }) }).then(x => x.json());
    if (!r.ok) { PC.toast(r.error, 'bad'); if (r.code === 401 && action !== 'master.login') { LS.del('mtoken'); location.hash = '#/master'; } const e = new Error(r.error); e.code = r.code; throw e; }
    return r.data;
  };

  /* ------------------------------ API ------------------------------ */
  PC.api = async function (action, data, opts) {
    opts = opts || {};
    let res;
    if (PC.demo) {
      await new Promise(r => setTimeout(r, 60));
      res = window.PawcareDemo.call(action, PC.state.token, data);
      return PC.handleRes(action, res, opts);
    }
    const shard = PC.multi ? (opts.shard || PC.routeShard(action, data)) : '';
    const url = shard ? PC.shardUrl(shard) : CFG.API_URL;
    if (PC.multi && !url) { if (!opts.silent) PC.toast('Server kota ' + (shard || '?') + ' tidak ditemukan', 'bad'); throw new Error('no shard'); }
    try {
      const r = await fetch(url, {
        method: 'POST',
        // text/plain menghindari preflight CORS di Apps Script
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action, token: PC.state.token, data: data || {} }),
        redirect: 'follow'
      });
      res = await r.json();
    } catch (e) {
      if (!opts.silent) PC.toast('Tidak dapat terhubung ke server. Periksa koneksi.', 'bad');
      throw e;
    }
    return PC.handleRes(action, res, opts);
  };
  PC.handleRes = (action, res, opts) => {
    if (!res.ok) {
      if (res.code === 401 && action !== 'auth.login') {
        PC.clearSession();
        location.hash = '#/login';
      }
      const err = new Error(res.error || 'Gagal');
      err.code = res.code;
      if (!opts.silent) PC.toast(err.message, 'bad');
      throw err;
    }
    return res.data;
  };

  /* ---------------------------- Format ---------------------------- */
  const esc = PC.esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  PC.rp = n => 'Rp' + Math.round(Number(n) || 0).toLocaleString('id-ID');
  const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  PC.BULAN = BULAN; PC.HARI = HARI;
  PC.date = d => {
    if (!d) return '-';
    const s = String(d);
    const x = s.length === 10 ? new Date(s + 'T00:00:00') : new Date(s);
    if (isNaN(x)) return s;
    return x.getDate() + ' ' + BULAN[x.getMonth()] + ' ' + x.getFullYear();
  };
  PC.datetime = d => { const x = new Date(d); return isNaN(x) ? '-' : PC.date(d) + ', ' + String(x.getHours()).padStart(2, '0') + ':' + String(x.getMinutes()).padStart(2, '0'); };
  PC.time = d => { const x = new Date(d); return isNaN(x) ? '' : String(x.getHours()).padStart(2, '0') + ':' + String(x.getMinutes()).padStart(2, '0'); };
  PC.today = (off) => { const d = new Date(); d.setDate(d.getDate() + (off || 0)); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  PC.initials = s => String(s || '?').replace(/^(drh\.|dr\.)\s*/i, '').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  PC.bool = v => v === true || v === 'TRUE' || v === 'true';

  const STATUS = {
    pending_payment: ['Menunggu bayar', 'warn'], pending: ['Menunggu bayar', 'warn'], paid: ['Terkonfirmasi', 'ok'], waiting: ['Menunggu dokter', 'warn'],
    active: ['Berlangsung', 'ok'], checked_in: ['Check-in', 'ok'], processing: ['Diproses', 'warn'], shipped: ['Dikirim', 'ok'],
    delivered: ['Diterima', 'gray'], done: ['Selesai', 'gray'], released: ['Hasil keluar', 'ok'], cancelled: ['Dibatalkan', 'bad'],
    expired: ['Kedaluwarsa', 'bad'], refund_requested: ['Proses refund', 'warn'], refunded: ['Direfund', 'gray'], requested: ['Diajukan', 'warn'],
    rejected: ['Ditolak', 'bad'], open: ['Terbuka', 'warn'], draft: ['Draf', 'gray'], submitted: ['Ditinjau admin', 'warn'], revision: ['Perlu perbaikan', 'bad'], verified: ['Terverifikasi', 'ok'], resolved: ['Selesai', 'gray'], redeemed: ['Sudah ditebus', 'gray'], new: ['Baru', 'warn']
  };
  PC.badge = s => { const x = STATUS[s] || [s, 'gray']; return `<span class="badge ${x[1]}">${esc(x[0])}</span>`; };

  PC.CAT = { clinic: 'Klinik', homevisit: 'Home visit', vaccine: 'Vaksinasi', grooming: 'Grooming', hotel: 'Pet hotel', sitter: 'Pet sitter', lab: 'Lab', consult_chat: 'Chat dokter' };
  PC.PTYPE = { vet: 'Dokter hewan', clinic: 'Klinik / RS hewan', groomer: 'Groomer', hotel: 'Pet hotel', shop: 'Pet shop', pharmacy: 'Obat hewan', lab: 'Lab veteriner' };
  /** Satu mitra bisa punya beberapa jenis (mis. dokter hewan + groomer). */
  PC.ptypes = p => (p && Array.isArray(p.types) && p.types.length ? p.types : p && p.type ? [p.type] : []);
  PC.hasType = (p, t) => [].concat(t).some(x => PC.ptypes(p).indexOf(x) >= 0);
  PC.ptypeLabel = p => PC.ptypes(p).map(t => PC.PTYPE[t] || t).join(' · ');
  /** Nomor ID hewan 14 digit → "5171 1 2612 0001 3". */
  PC.petNo = code => { const m = String(code || '').match(/^(?:([A-Z]{3})-)?(\d{4})(\d)(\d{4})(\d{4})(\d)$/); return m ? (m[1] ? m[1] + ' ' : '') + [m[2], m[3], m[4], m[5], m[6]].join(' ') : String(code || ''); };
  PC.SPECIES = ['kucing', 'anjing', 'kelinci', 'burung', 'hamster', 'reptil', 'ikan', 'lainnya'];

  /* ----------------------------- Ikon ----------------------------- */
  const ICONS = {
    home: 'M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1z',
    paw: 'M12 13c-2.8 0-5 2.6-5 4.6C7 19.5 8.6 21 12 21s5-1.5 5-3.4c0-2-2.2-4.6-5-4.6zM6 8.5a2 2.5 0 1 1-.01 0zM18 8.5a2 2.5 0 1 1-.01 0zM9.2 4a2 2.5 0 1 1-.01 0zM14.8 4a2 2.5 0 1 1-.01 0z',
    list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
    bell: 'M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0',
    user: 'M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10z',
    chat: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
    cal: 'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM16 3v4M8 3v4M3 11h18',
    scissors: 'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12',
    bag: 'M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0',
    bed: 'M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9',
    syringe: 'm18 2 4 4M17 7l3-3M19 9 8.7 19.3a1 1 0 0 1-1.4 0L4.7 16.7a1 1 0 0 1 0-1.4L15 5M9 11l4 4M5 19l-3 3M14 4l6 6',
    flask: 'M9 3h6M10 3v6L4.5 19A1.5 1.5 0 0 0 5.8 21h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3M7 15h10',
    siren: 'M7 18v-6a5 5 0 1 1 10 0v6M5 21a1 1 0 0 1-1-1v-1a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1zM21 12h1M18.5 4.5 18 5M2 12h1M12 2v1M4.9 4.9l.7.7',
    search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
    back: 'M15 18l-6-6 6-6',
    chev: 'M9 18l6-6-6-6',
    plus: 'M12 5v14M5 12h14',
    wallet: 'M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 1-.3M3 7h16a2 2 0 0 1 2 2v3h-5a2 2 0 0 0 0 4h5v3',
    chart: 'M3 3v18h18M7 16v-5M12 16V8M17 16v-8',
    shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
    heart: 'M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z',
    pin: 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    star: 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z',
    video: 'M23 7l-7 5 7 5zM1 5h15v14H1z',
    send: 'M22 2 11 13M22 2l-7 20-4-9-9-4z',
    file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6',
    gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
    menu: 'M3 12h18M3 6h18M3 18h18',
    check: 'M20 6 9 17l-5-5',
    doc: 'M9 12h6M9 16h6M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2z',
    users: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
    gift: 'M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z',
    logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
    lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
    store: 'M3 9l1-5h16l1 5M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM5 13v8h14v-8',
    card: 'M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM7 10a2 2 0 1 0 0 .01M5 15h4M13 10h6M13 14h4',
    scan: 'M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10',
    download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
    share: 'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4',
    bolt: 'M13 2 3 14h9l-1 8 10-12h-9z'
  };
  PC.icon = (name, size) => `<svg width="${size || 22}" height="${size || 22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[name] || ICONS.paw}"/></svg>`;

  /* ---------------------------- Elemen UI ---------------------------- */
  PC.$ = (sel, root) => (root || document).querySelector(sel);
  PC.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  PC.toast = (msg, type) => {
    const old = PC.$('.toast'); if (old) old.remove();
    const t = document.createElement('div');
    t.className = 'toast ' + (type || '');
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3200);
  };

  PC.modal = (title, bodyHtml, onMount) => {
    PC.closeModal();
    const bg = document.createElement('div');
    bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="row between mb"><h2 style="margin:0">${esc(title)}</h2><button class="linkbtn" data-close aria-label="Tutup" style="font-size:22px;color:var(--ink-3)">×</button></div>${bodyHtml}</div>`;
    bg.addEventListener('click', e => { if (e.target === bg || e.target.hasAttribute('data-close')) PC.closeModal(); });
    document.body.appendChild(bg);
    if (onMount) onMount(bg.querySelector('.modal'));
    return bg.querySelector('.modal');
  };
  PC.closeModal = () => { const m = PC.$('.modal-bg'); if (m) m.remove(); };
  PC.confirm = (title, text, okLabel) => new Promise(resolve => {
    PC.modal(title, `<p class="muted">${esc(text)}</p><div class="grid2 mt2"><button class="btn line" data-no>Batal</button><button class="btn" data-yes>${esc(okLabel || 'Ya')}</button></div>`, m => {
      m.querySelector('[data-no]').onclick = () => { PC.closeModal(); resolve(false); };
      m.querySelector('[data-yes]').onclick = () => { PC.closeModal(); resolve(true); };
    });
  });

  PC.skeleton = (n) => Array.from({ length: n || 3 }).map(() => '<div class="skel"></div>').join('');
  PC.empty = (icon, title, text, action) => `<div class="empty"><div class="ic">${PC.icon(icon, 38)}</div><h3>${esc(title)}</h3><p class="muted small">${esc(text || '')}</p>${action ? '<div class="mt2">' + action + '</div>' : ''}</div>`;
  PC.avatar = (name, photo, cls) => photo ? `<img class="avatar ${cls || ''}" src="${esc(photo)}" alt="" loading="lazy">` : `<div class="avatar ${cls || ''}">${esc(PC.initials(name))}</div>`;
  PC.stars = (r, n) => `<span class="star">★</span> <b>${Number(r || 0).toFixed(1)}</b> <span class="muted tiny">(${n || 0})</span>`;

  /**
   * Form builder. fields: [{name,label,type,options,required,placeholder,value,help,step,full}]
   * type: text|email|tel|number|date|time|password|textarea|select|checkbox|file|hidden
   */
  PC.regions = () => (!PC.multi && CFG.REGIONS && CFG.REGIONS.length) ? CFG.REGIONS : null;
  PC.fields = (fields, values) => {
    values = values || {};
    return fields.map(f => {
      if (!f) return '';
      // kolom kota → pilihan kabupaten/kota sesuai wilayah layanan
      if (f.name === 'city' && !f.free && PC.regions() && f.type !== 'hidden') {
        const cur = values.city || f.value || '';
        const opts = PC.regions().slice();
        if (cur && opts.indexOf(cur) < 0) opts.unshift(cur);
        f = Object.assign({}, f, { type: 'select', options: (f.required ? [] : [['', '-']]).concat(opts.map(r => [r, r])) });
      }
      const v = values[f.name] !== undefined && values[f.name] !== null ? values[f.name] : (f.value !== undefined ? f.value : '');
      const req = f.required ? 'required' : '';
      const ph = f.placeholder ? `placeholder="${esc(f.placeholder)}"` : '';
      if (f.type === 'hidden') return `<input type="hidden" name="${f.name}" value="${esc(v)}">`;
      if (f.type === 'checkbox') return `<label class="check"><input type="checkbox" name="${f.name}" ${PC.bool(v) || v === true ? 'checked' : ''}><span>${f.label}</span></label>`;
      let input;
      if (f.type === 'textarea') input = `<textarea class="input" name="${f.name}" ${req} ${ph}>${esc(Array.isArray(v) ? v.join(f.join || ', ') : v)}</textarea>`;
      else if (f.type === 'select') input = `<select class="input" name="${f.name}" ${req}>${(f.options || []).map(o => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(lab)}</option>`; }).join('')}</select>`;
      else if (f.type === 'file') input = `<input class="input" type="file" name="${f.name}" accept="${f.accept || 'image/*'}" data-private="${f.private ? 1 : 0}"><input type="hidden" name="${f.name}__val" value="${esc(v)}">${v && !f.private ? `<img src="${esc(v)}" style="max-height:80px;margin-top:6px;border-radius:8px">` : ''}`;
      else input = `<input class="input" type="${f.type || 'text'}" name="${f.name}" value="${esc(Array.isArray(v) ? v.join(', ') : v)}" ${req} ${ph} ${f.step ? 'step="' + f.step + '"' : ''} ${f.min !== undefined ? 'min="' + f.min + '"' : ''} ${f.max !== undefined ? 'max="' + f.max + '"' : ''} ${f.inputmode ? 'inputmode="' + f.inputmode + '"' : ''}>`;
      return `<label class="field"><span>${esc(f.label)}${f.required ? ' *' : ''}</span>${input}${f.help ? `<small class="muted tiny">${esc(f.help)}</small>` : ''}</label>`;
    }).join('');
  };

  /** Baca form; unggah file terlebih dulu bila ada. */
  PC.readForm = async (form) => {
    const out = {};
    for (const el of Array.from(form.elements)) {
      if (!el.name || el.name.endsWith('__val')) continue;
      if (el.type === 'checkbox') out[el.name] = el.checked;
      else if (el.type === 'file') {
        const prev = form.querySelector(`[name="${el.name}__val"]`);
        out[el.name] = prev ? prev.value : '';
        if (el.files && el.files[0]) {
          const up = await PC.upload(el.files[0], el.dataset.private === '1');
          out[el.name] = el.dataset.private === '1' ? up.id : up.url;
          if (el.dataset.private === '1') out[el.name + 'Id'] = up.id;
        }
      } else if (el.type === 'number') out[el.name] = el.value === '' ? '' : Number(el.value);
      else out[el.name] = el.value;
    }
    return out;
  };

  PC.upload = async (file, isPrivate, refType, refId, shard) => {
    if (file.size > 5 * 1024 * 1024) { PC.toast('File maksimal 5 MB', 'bad'); throw new Error('too big'); }
    const base64 = await PC.compressToBase64(file);
    const up = await PC.api('files.upload', { name: file.name, mime: base64.mime, base64: base64.data, private: !!isPrivate, refType, refId }, { shard });
    if (PC.demo && !isPrivate) up.url = 'data:' + base64.mime + ';base64,' + base64.data; // demo: tanpa Google Drive
    return up;
  };
  /** Perkecil foto sebelum diunggah agar hemat kuota & cepat. */
  PC.compressToBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return resolve({ mime: file.type, data: String(reader.result).split(',')[1] });
      const img = new Image();
      img.onload = () => {
        const max = 1280, scale = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve({ mime: 'image/jpeg', data: c.toDataURL('image/jpeg', 0.82).split(',')[1] });
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  /** Tombol dengan status loading; mencegah klik ganda. */
  PC.busy = async (btn, fn) => {
    if (btn.disabled) return;
    const label = btn.innerHTML;
    btn.disabled = true; btn.innerHTML = 'Memproses…';
    try { return await fn(); } catch (e) { /* toast sudah tampil */ } finally { btn.disabled = false; btn.innerHTML = label; }
  };

  /** Arahkan ke halaman pembayaran Mayar (atau simulasi). */
  PC.goPay = (payment) => {
    if (!payment) return;
    if (payment.status === 'paid' || !payment.link) { location.hash = '#/payment/' + payment.id; return; }
    LS.set('lastPayment', payment.id);
    if (payment.link.indexOf('#/') >= 0 && payment.link.indexOf(location.origin) === 0) location.href = payment.link;
    else location.href = payment.link;
  };

  /** Grafik garis sederhana (SVG) untuk berat badan. */
  PC.lineChart = (points, unit) => {
    if (!points.length) return '<p class="muted small">Belum ada data.</p>';
    const W = 320, H = 140, P = 28;
    const ys = points.map(p => Number(p.y));
    const min = Math.min(...ys) * 0.9, max = Math.max(...ys) * 1.1 || 1;
    const X = i => P + (points.length === 1 ? (W - 2 * P) / 2 : i * (W - 2 * P) / (points.length - 1));
    const Y = v => H - P + 8 - (v - min) / (max - min || 1) * (H - 2 * P);
    const d = points.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.y).toFixed(1)).join(' ');
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Grafik berat badan">
      <path d="${d}" fill="none" stroke="var(--brand)" stroke-width="2.5" stroke-linejoin="round"/>
      ${points.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.y)}" r="3.5" fill="var(--brand)"/><text x="${X(i)}" y="${Y(p.y) - 8}" font-size="10" text-anchor="middle" fill="var(--ink-2)">${p.y}</text><text x="${X(i)}" y="${H - 4}" font-size="9" text-anchor="middle" fill="var(--ink-3)">${esc(p.x)}</text>`).join('')}
    </svg><p class="tiny muted center">${esc(unit || '')}</p>`;
  };

  /** QR dari pustaka qrcode-generator (dimuat saat dibutuhkan). */
  PC.qr = async (el, text) => {
    if (!window.qrcode) {
      await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'js/vendor/qrcode.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); }).catch(() => null);
    }
    if (!window.qrcode) { el.innerHTML = `<p class="code center">${esc(text)}</p>`; return; }
    const q = window.qrcode(0, 'M'); q.addData(text); q.make();
    el.innerHTML = q.createSvgTag({ cellSize: 5, margin: 2, scalable: true });
    const svg = el.querySelector('svg'); if (svg) { svg.setAttribute('class', 'qr'); }
  };

  PC.share = async (title, text) => {
    try { if (navigator.share) { await navigator.share({ title, text, url: location.origin + location.pathname }); return; } } catch (e) { return; }
    try { await navigator.clipboard.writeText(text); PC.toast('Disalin ke clipboard', 'ok'); } catch (e) { PC.toast(text); }
  };
})();
