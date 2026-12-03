/** main.js — shell aplikasi utama: router hash, header, tab bawah, sesi, notifikasi. */
import { api, session, PJ_CONFIG } from '/assets/pj/pj.js';
import { h, $, toast, loading, errorBox } from './ui.js';
import { state, refreshSession } from './state.js';
import { enablePush } from './push.js';

const ICON = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
  shop: '<path d="M4 7h16l-1.5 11a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
  brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21a2 2 0 0 0 4 0"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'
};
const svg = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const ROUTES = [
  [/^$/, () => import('./views/home.js'), 'home'],
  [/^masuk$/, () => import('./views/auth.js'), 'masuk'],
  [/^kelas$/, () => import('./views/classes.js'), 'kelas'],
  [/^kelas\/([\w-]+)$/, () => import('./views/classes.js'), 'course'],
  [/^pelajaran\/([\w-]+)$/, () => import('./views/classes.js'), 'lesson'],
  [/^toko$/, () => import('./views/shop.js'), 'toko'],
  [/^beli\/([\w-]+)$/, () => import('./views/shop.js'), 'beli'],
  [/^status\/([\w-]+)$/, () => import('./views/shop.js'), 'status'],
  [/^akses$/, () => import('./views/access.js'), 'akses'],
  [/^layanan$/, () => import('./views/services.js'), 'layanan'],
  [/^layanan\/([\w-]+)$/, () => import('./views/services.js'), 'pesan'],
  [/^order$/, () => import('./views/services.js'), 'orders'],
  [/^order\/([\w-]+)$/, () => import('./views/services.js'), 'order'],
  [/^akun$/, () => import('./views/account.js'), 'akun'],
  [/^notifikasi$/, () => import('./views/account.js'), 'inbox'],
  [/^admin(?:\/([\w-]+))?(?:\/([\w-]+))?$/, () => import('./admin/shell.js'), 'admin']
];
const NEED_LOGIN = new Set(['akses', 'orders', 'order', 'akun', 'inbox', 'admin', 'status']);

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, qs] = raw.split('?');
  return { path: path.replace(/\/+$/, ''), query: Object.fromEntries(new URLSearchParams(qs || '')) };
}

let renderSeq = 0;
async function render() {
  const seq = ++renderSeq;
  const { path, query } = parseHash();
  const view = $('#view');
  const match = ROUTES.map(([re, load, name]) => ({ m: path.match(re), load, name })).find(x => x.m);
  drawChrome(match ? match.name : '');
  if (!match) { view.replaceChildren(h('div', { class: 'pj-empty' }, h('h2', { text: 'Halaman tidak ditemukan' }), h('a', { href: '#/', class: 'btn btn-primary', text: 'Ke beranda' }))); return; }
  if (NEED_LOGIN.has(match.name) && !session.get()) { location.replace('#/masuk?next=' + encodeURIComponent('#/' + path)); return; }
  view.replaceChildren(loading());
  try {
    const mod = await match.load();
    if (seq !== renderSeq) return;
    const node = await mod.render(match.name, match.m.slice(1), query);
    if (seq !== renderSeq) return;
    view.replaceChildren(node);
    window.scrollTo(0, 0);
    view.focus({ preventScroll: true });
  } catch (e) {
    if (seq !== renderSeq) return;
    if (e.code === 'UNAUTHENTICATED') { location.replace('#/masuk?next=' + encodeURIComponent('#/' + path)); return; }
    view.replaceChildren(errorBox(e, render));
  }
}

function drawChrome(active) {
  const s = session.get();
  const u = state.session?.user || s?.user;
  const items = [['#/', 'Beranda', 'home', ['home']], ['#/kelas', 'Kelas', 'book', ['kelas', 'course', 'lesson']], ['#/toko', 'Toko', 'shop', ['toko', 'beli', 'status']],
    ['#/layanan', 'Layanan', 'brief', ['layanan', 'pesan', 'orders', 'order']]];
  if (state.session?.staff) items.push(['#/admin', 'Dashboard', 'chart', ['admin']]);
  $('#nav').replaceChildren(...items.map(([href, label, , names]) => h('a', { href, class: names.includes(active) ? 'active' : '', text: label })));
  const tabs = items.slice(0, 4).concat([[s ? '#/akun' : '#/masuk', s ? 'Akun' : 'Masuk', 'user', ['akun', 'masuk', 'akses', 'inbox']]]);
  if (state.session?.staff) tabs[3] = ['#/admin', 'Dashboard', 'chart', ['admin']];
  $('#tabbar').replaceChildren(...tabs.map(([href, label, ico, names]) => h('a', { href, class: names.includes(active) ? 'active' : '', html: svg(ico) + '<span>' + label + '</span>' })));
  const right = $('#hdr-right');
  if (!s) { right.replaceChildren(h('a', { class: 'btn btn-accent btn-sm', href: '#/masuk', text: 'Masuk' })); return; }
  const unread = state.session?.unread || 0;
  const bell = h('a', { class: 'icon-btn', href: '#/notifikasi', 'aria-label': 'Notifikasi' + (unread ? ' (' + unread + ' baru)' : ''), html: svg('bell') });
  if (unread) bell.appendChild(h('span', { class: 'badge-dot', text: unread > 9 ? '9+' : unread }));
  const av = h('span', { class: 'avatar' }, u?.picture ? h('img', { src: u.picture, alt: '', referrerpolicy: 'no-referrer' }) : (u?.name || u?.email || '?').charAt(0).toUpperCase());
  const pop = h('div', { class: 'menu-pop', hidden: true },
    h('div', { class: 'who' }, h('b', { text: u?.name || 'Akun' }), h('div', { class: 'small muted', text: u?.email || '' })),
    h('a', { href: '#/akses', text: 'Langganan & akses saya' }), h('a', { href: '#/order', text: 'Order jasa saya' }), h('a', { href: '#/akun', text: 'Pengaturan akun' }),
    state.session?.staff ? h('a', { href: '#/admin', text: 'Dashboard admin' }) : null,
    h('button', { text: 'Keluar', onclick: logout }));
  const btn = h('button', { class: 'icon-btn', 'aria-label': 'Menu akun', 'aria-expanded': 'false', onclick: e => { e.stopPropagation(); pop.hidden = !pop.hidden; btn.setAttribute('aria-expanded', String(!pop.hidden)); } }, av);
  document.addEventListener('click', () => { pop.hidden = true; }, { once: true });
  right.replaceChildren(bell, h('div', { class: 'menu' }, btn, pop));
  const ann = $('#announce');
  ann.replaceChildren(state.session?.announcement ? h('div', { class: 'notice-bar' }, h('div', { class: 'container' }, h('strong', { text: 'Info:' }), h('span', { text: state.session.announcement }))) : '');
}

export async function logout() {
  try { await api('logout', {}); } catch { /* abaikan */ }
  session.clear(); state.session = null;
  try { window.google?.accounts?.id?.disableAutoSelect(); } catch { /* abaikan */ }
  toast('Anda sudah keluar.');
  location.hash = '#/';
  render();
}

window.addEventListener('hashchange', render);
window.addEventListener('pj:session', () => drawChrome(parseHash().path.split('/')[0] || 'home'));

(async function start() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/app/sw.js').catch(() => {});
  // Kode ajakan ?ref= dari tautan afiliasi disimpan untuk dipakai saat login
  const ref = new URLSearchParams(location.search).get('ref');
  if (ref) try { localStorage.setItem('pj.ref', ref); } catch { /* abaikan */ }
  if (session.get()) {
    try { await refreshSession(); if (Notification?.permission === 'granted') enablePush(true); } catch (e) { if (e.code === 'UNAUTHENTICATED') session.clear(); }
  }
  render();
})();

export { render, PJ_CONFIG };
