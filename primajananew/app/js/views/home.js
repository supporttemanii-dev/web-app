/** home.js — beranda super app: semua modul, akses aktif, order berjalan. */
import { api, session, fmt } from '/assets/pj/pj.js';
import { h, chip } from '../ui.js';
import { state } from '../state.js';

export const MODULE_LINKS = [
  { id: 'cpns', ico: '🏛️', name: 'Siap CPNS', desc: 'Tryout CAT, latihan harian, materi TWK/TIU/TKP, SKB, Tryout Akbar.', href: '/siapcpns/', scopes: ['cpns.premium', 'cpns.skb'] },
  { id: 'skd', ico: '📘', name: 'SKD Materi Inti', desc: 'Materi interaktif 80/20 + 3 set latihan per materi + simulasi CAT.', href: '#/kelas/skd-materi-inti', scopes: ['cpns.premium'] },
  { id: 'tka', ico: '🎒', name: 'Siap TKA SMA', desc: 'Tryout 21 mata pelajaran TKA, paket 1 gratis, tes minat.', href: '#/kelas?m=tka', scopes: ['tka.all'] },
  { id: 'lpdp', ico: '🎓', name: 'TBS LPDP', desc: 'Verbal, kuantitatif, pemecahan masalah, SJT.', href: '#/kelas/lpdp-tbs', scopes: ['lpdp.tbs'] },
  { id: 'stats', ico: '📊', name: 'Primajana Stats', desc: 'Analisis statistik penelitian kesehatan, seperti SPSS/jamovi.', href: '/stats/', scopes: ['stats.premium'] },
  { id: 'q', ico: '🗂️', name: 'Primajana Q', desc: 'Analisis data kualitatif setara NVivo.', href: '/q/', scopes: ['q.premium'] },
  { id: 'tools', ico: '🧮', name: 'Primajana Tools', desc: '50+ kalkulator uji statistik, besar sampel, dan peta.', href: '/tools/beranda.html', scopes: ['tools.premium'] },
  { id: 'karir', ico: '📈', name: 'Tangga Karier Dosen', desc: 'Simulasi jenjang jabatan akademik & angka kredit.', href: '#/kelas/karir-dosen', scopes: ['karir.premium'] },
  { id: 'mentoring', ico: '💬', name: 'Mentoring', desc: 'Konsultasi chat & video call dengan mentor terverifikasi.', href: '/mentoring/', scopes: [] },
  { id: 'jasa', ico: '🧰', name: 'Layanan Jasa', desc: 'Desain, analisis data, HKI, beasiswa, lomba, tugas akhir.', href: '#/layanan', scopes: [] },
  { id: 'press', ico: '📚', name: 'Primajana Press', desc: 'Penerbitan buku ber-ISBN, buku ajar & referensi.', href: '/press/', scopes: [] }
];

export async function render() {
  const s = session.get();
  const st = state.session;
  const access = (st?.access || []).filter(a => a.active);
  const owned = id => MODULE_LINKS.find(m => m.id === id)?.scopes.some(sc => access.some(a => a.scope === sc));
  const hello = h('div', { class: 'page-head' },
    h('div', null, h('p', { class: 'eyebrow', text: s ? 'Beranda' : 'Selamat datang' }),
      h('h1', { text: s ? 'Halo, ' + String(st?.user?.name || s.user?.name || '').split(' ')[0] + '!' : 'Satu akun untuk belajar, riset, dan karier' }),
      h('p', { text: s ? 'Lanjutkan dari mana saja. Semua langganan Anda ada di satu tempat.' : 'Masuk sekali untuk semua aplikasi Primajana. Pembayaran aman lewat Mayar, akses aktif otomatis.' })),
    s ? h('a', { class: 'btn btn-secondary', href: '#/akses', text: 'Langganan saya' }) : h('a', { class: 'btn btn-primary btn-lg', href: '#/masuk', text: 'Masuk / Daftar gratis' }));

  const tiles = h('div', { class: 'tiles' }, MODULE_LINKS.map(m => h('a', { class: 'tile', href: m.href },
    h('span', { class: 'tile-ico', 'aria-hidden': 'true', text: m.ico }), h('b', { text: m.name }), h('small', { text: m.desc }),
    owned(m.id) ? chip('Aktif', 'ok') : null)));

  const parts = [hello];
  if (access.length) {
    parts.push(h('section', { class: 'stack', style: { marginBottom: 'var(--sp-6)' } }, h('h2', { class: 'section-title', text: 'Akses aktif' }),
      h('div', { class: 'list' }, access.slice(0, 6).map(a => h('a', { class: 'list-item', href: '#/akses' },
        h('div', { class: 'grow' }, h('div', { class: 'title', text: a.label }), h('div', { class: 'sub', text: a.lifetime ? 'Selamanya' : (a.inGrace ? 'Masa tenggang · ' : 'Aktif s.d. ') + fmt.date(a.inGrace ? a.accessUntil : a.periodEnd) })),
        a.inGrace ? chip('Perpanjang', 'warn') : chip(a.lifetime ? 'Selamanya' : a.daysLeft + ' hari', a.daysLeft <= 7 && !a.lifetime ? 'warn' : 'ok'))))));
  }
  parts.push(h('section', { class: 'stack' }, h('h2', { class: 'section-title', text: 'Semua layanan' }), tiles));

  if (s) {
    const orderBox = h('section', { class: 'stack', style: { marginTop: 'var(--sp-6)' } });
    parts.push(orderBox);
    api('myServiceOrders', {}).then(r => {
      const open = r.orders.filter(o => !['selesai', 'dibatalkan'].includes(o.status)).slice(0, 4);
      if (!open.length) return;
      orderBox.append(h('h2', { class: 'section-title', text: 'Order jasa berjalan' }), h('div', { class: 'list' }, open.map(o => h('a', { class: 'list-item', href: '#/order/' + o.orderId },
        h('div', { class: 'grow' }, h('div', { class: 'title', text: o.serviceName }), h('div', { class: 'sub', text: o.orderId + ' · deadline ' + fmt.date(o.deadline) })),
        chip(o.statusLabel, o.status === 'menunggu_pembayaran' || o.status === 'perlu_detail' ? 'warn' : 'primary')))));
    }).catch(() => {});
  } else {
    parts.push(h('section', { class: 'cols-2', style: { marginTop: 'var(--sp-6)' } },
      h('div', { class: 'panel' }, h('h3', { text: 'Bundel hemat' }), h('p', { class: 'muted', text: 'Gabungkan beberapa layanan dengan harga lebih murah: Pejuang ASN, Peneliti Kesehatan, Dosen Produktif, Beasiswa LPDP, dan All Access.' }),
        h('a', { class: 'btn btn-accent', style: { marginTop: '12px' }, href: '#/toko?m=bundle', text: 'Lihat bundel' })),
      h('div', { class: 'panel' }, h('h3', { text: 'Butuh bantuan tim kami?' }), h('p', { class: 'muted', text: 'Pesan desain, analisis data, HKI, pendampingan beasiswa & lomba langsung dari aplikasi. Status order bisa dipantau real-time.' }),
        h('a', { class: 'btn btn-secondary', style: { marginTop: '12px' }, href: '#/layanan', text: 'Lihat layanan' }))));
  }
  return h('div', null, parts);
}
