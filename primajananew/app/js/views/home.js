/** home.js: beranda super app. Kartu akun, menu layanan berbentuk grid ikon, pintasan Pusat Tes, bundel, akses aktif, pesanan berjalan. */
import { api, session, fmt } from '/assets/pj/pj.js';
import { h, chip, icon } from '../ui.js';
import { state } from '../state.js';

/** Menu utama beranda. Urutan = urutan tampil di grid. */
export const MENU = [
  { id: 'jasa', icon: 'briefcase', tone: 't-blue', name: 'Layanan Jasa', short: 'Layanan Jasa', href: '#/layanan', desc: 'Desain, analisis data, beasiswa, lomba, tugas akhir' },
  { id: 'mentoring', icon: 'message', tone: 't-teal', name: 'Mentoring', short: 'Mentoring', href: '/mentoring/', desc: 'Sesi chat dan video call dengan mentor' },
  { id: 'tes', icon: 'clipboard', tone: 't-indigo', name: 'Pusat Tes', short: 'Pusat Tes', href: '#/pusat-tes', desc: 'Persiapan LPDP, TKA, dan CPNS' },
  { id: 'press', icon: 'book', tone: 't-amber', name: 'Primajana Press', short: 'Press', href: '#/press', desc: 'Penerbitan buku ber-ISBN' },
  { id: 'stats', icon: 'chart', tone: 't-green', name: 'Primajana Stats', short: 'Stats', href: '/stats/', desc: 'Analisis statistik penelitian', scopes: ['stats.premium'] },
  { id: 'q', icon: 'layers', tone: 't-rose', name: 'Primajana Q', short: 'Q', href: '/q/', desc: 'Analisis data kualitatif', scopes: ['q.premium'] },
  { id: 'bundle', icon: 'gift', tone: 't-slate', name: 'Bundel Hemat', short: 'Bundel', href: '#/toko?m=bundle', desc: 'Paket gabungan lebih murah' },
  { id: 'akses', icon: 'shield', tone: 't-slate', name: 'Langganan Saya', short: 'Langganan', href: '#/akses', desc: 'Masa aktif dan riwayat pembayaran' }
];

/** Pintasan Pusat Tes (juga dipakai halaman Pusat Tes). */
export const TESTS = [
  { id: 'cpns', icon: 'landmark', name: 'CPNS', title: 'Persiapan CPNS', desc: 'Tryout CAT SKD, latihan harian, kelas materi inti, dan SKB.', href: '#/pusat-tes#cpns' },
  { id: 'tka', icon: 'pencil', name: 'TKA', title: 'TKA SMA', desc: 'Tryout 21 mata pelajaran, paket pertama gratis, dan tes minat.', href: '#/kelas?m=tka' },
  { id: 'lpdp', icon: 'cap', name: 'LPDP', title: 'TBS LPDP', desc: 'Verbal, kuantitatif, pemecahan masalah, dan SJT.', href: '#/kelas/lpdp-tbs' }
];

function menuGrid(activeIds) {
  return h('nav', { class: 'menu-grid', 'aria-label': 'Layanan Primajana' }, MENU.map(m => h('a', { class: 'menu-item', href: m.href },
    h('span', { class: 'menu-ico ' + m.tone }, icon(m.icon, 26), activeIds.has(m.id) ? h('span', { class: 'menu-dot', title: 'Langganan aktif' }) : null),
    h('span', { class: 'menu-label', text: m.name }))));
}

function sectionHead(title, href, label) {
  return h('div', { class: 'sec-head' }, h('h2', { text: title }), href ? h('a', { href }, label || 'Lihat semua', icon('right', 16)) : null);
}

export async function render() {
  const s = session.get();
  const st = state.session;
  const access = (st?.access || []).filter(a => a.active);
  const scopes = new Set(access.map(a => a.scope));
  const activeIds = new Set(MENU.filter(m => (m.scopes || []).some(sc => scopes.has(sc))).map(m => m.id));
  const first = String(st?.user?.name || s?.user?.name || '').split(' ')[0];

  // Kartu akun (ala saldo Gojek/Shopee)
  const summary = s
    ? h('section', { class: 'hero-card' },
        h('div', { class: 'hero-top' },
          h('div', null, h('p', { class: 'hero-eyebrow', text: 'Selamat datang kembali' }), h('h1', { text: first ? 'Halo, ' + first : 'Halo' })),
          h('a', { class: 'hero-link', href: '#/akun' }, 'Akun', icon('right', 16))),
        h('div', { class: 'hero-stats' },
          h('a', { href: '#/akses' }, h('b', { text: String(access.length) }), h('span', { text: 'Langganan aktif' })),
          h('a', { href: '#/order', id: 'stat-orders' }, h('b', { text: '0' }), h('span', { text: 'Pesanan berjalan' })),
          h('a', { href: '#/notifikasi' }, h('b', { text: String(st?.unread || 0) }), h('span', { text: 'Notifikasi baru' }))))
    : h('section', { class: 'hero-card guest' },
        h('div', null, h('p', { class: 'hero-eyebrow', text: 'Primajana' }), h('h1', { text: 'Satu akun untuk tes, riset, dan layanan akademik' }),
          h('p', { class: 'hero-sub', text: 'Masuk sekali untuk semua layanan. Pembayaran lewat Mayar, akses aktif otomatis.' })),
        h('div', { class: 'hero-actions' }, h('a', { class: 'btn btn-accent', href: '#/masuk', text: 'Masuk atau daftar' }), h('a', { class: 'btn btn-ghost-light', href: '#/toko', text: 'Lihat harga' })));

  const parts = [summary, menuGrid(activeIds)];

  // Pusat Tes
  parts.push(h('section', { class: 'home-sec' }, sectionHead('Pusat Tes', '#/pusat-tes'),
    h('div', { class: 'test-row' }, TESTS.map(t => h('a', { class: 'test-card', href: t.href },
      h('span', { class: 'test-ico' }, icon(t.icon, 22)),
      h('div', null, h('b', { text: t.title }), h('p', { text: t.desc })))))));

  // Akses aktif
  if (access.length) {
    parts.push(h('section', { class: 'home-sec' }, sectionHead('Langganan aktif', '#/akses', 'Kelola'),
      h('div', { class: 'list' }, access.slice(0, 5).map(a => h('a', { class: 'list-item', href: '#/akses' },
        h('span', { class: 'li-ico' }, icon('shield', 18)),
        h('div', { class: 'grow' }, h('div', { class: 'title', text: a.label }),
          h('div', { class: 'sub', text: a.lifetime ? 'Akses selamanya' : a.inGrace ? 'Masa tenggang sampai ' + fmt.date(a.accessUntil) : 'Aktif sampai ' + fmt.date(a.periodEnd) })),
        a.inGrace ? chip('Perpanjang', 'warn') : chip(a.lifetime ? 'Selamanya' : a.daysLeft + ' hari', a.daysLeft <= 7 && !a.lifetime ? 'warn' : 'ok'))))));
  }

  // Pesanan berjalan
  const orderBox = h('section', { class: 'home-sec', hidden: true });
  parts.push(orderBox);

  // Bundel (banner geser)
  const promo = h('section', { class: 'home-sec', hidden: true });
  parts.push(promo);

  if (s) {
    api('myServiceOrders', {}).then(r => {
      const open = r.orders.filter(o => !['selesai', 'dibatalkan'].includes(o.status));
      const stat = document.querySelector('#stat-orders b'); if (stat) stat.textContent = String(open.length);
      if (!open.length) return;
      orderBox.hidden = false;
      orderBox.append(sectionHead('Pesanan berjalan', '#/order'), h('div', { class: 'list' }, open.slice(0, 4).map(o => h('a', { class: 'list-item', href: '#/order/' + o.orderId },
        h('span', { class: 'li-ico' }, icon('receipt', 18)),
        h('div', { class: 'grow' }, h('div', { class: 'title', text: o.serviceName }), h('div', { class: 'sub', text: o.orderId + (o.deadline ? ', tenggat ' + fmt.date(o.deadline) : '') })),
        chip(o.statusLabel, o.status === 'menunggu_pembayaran' || o.status === 'perlu_detail' ? 'warn' : 'primary')))));
    }).catch(() => {});
  }
  api('getCatalog', { module: 'bundle' }).then(r => {
    const list = r.products.filter(p => p.module === 'bundle').slice(0, 6);
    if (!list.length) return;
    promo.hidden = false;
    promo.append(sectionHead('Bundel hemat', '#/toko?m=bundle'), h('div', { class: 'promo-row' }, list.map((p, i) => h('a', { class: 'promo-card p' + (i % 3), href: '#/beli/' + p.code },
      p.badge ? h('span', { class: 'promo-badge', text: p.badge }) : null,
      h('b', { text: p.name }), h('p', { text: p.description || '' }),
      h('div', { class: 'promo-price' }, h('span', { text: fmt.rp(p.price) }), p.priceBefore ? h('s', { text: fmt.rp(p.priceBefore) }) : null)))));
  }).catch(() => {});

  return h('div', { class: 'home' }, parts);
}
