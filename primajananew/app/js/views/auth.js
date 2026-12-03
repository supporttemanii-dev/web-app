/** auth.js — halaman Masuk / Daftar / Verifikasi / Lupa sandi. */
import { api, session, PJ_CONFIG } from '/assets/pj/pj.js';
import { h, fill, toast, field, busyButton } from '../ui.js';
import { refreshSession } from '../state.js';

function finish(res, next) {
  session.set(res.session, res.user, res.expiresAt);
  try { localStorage.removeItem('pj.ref'); } catch { /* abaikan */ }
  refreshSession().catch(() => {}).finally(() => {
    toast(res.isNew ? 'Selamat datang di Primajana!' : 'Berhasil masuk.', 'ok');
    const dest = next || '#/';
    if (/^#/.test(dest)) location.hash = dest; else location.href = dest;
  });
}

function ref() { try { return localStorage.getItem('pj.ref') || ''; } catch { return ''; } }

export async function render(name, params, query) {
  const next = query.next || '';
  if (session.get()) { setTimeout(() => { if (/^#/.test(next || '#/')) location.hash = next || '#/'; else location.href = next; }, 0); return h('div'); }
  const body = h('div');
  const tabs = h('div', { class: 'tabs', role: 'tablist' });
  const show = mode => {
    [...tabs.children].forEach(b => b.setAttribute('aria-selected', String(b.dataset.m === mode)));
    fill(body, mode === 'daftar' ? registerForm(next) : mode === 'lupa' ? forgotForm(next) : loginForm(next, show));
  };
  [['masuk', 'Masuk'], ['daftar', 'Daftar dengan email']].forEach(([m, label]) => tabs.appendChild(h('button', { role: 'tab', dataset: { m }, text: label, onclick: () => show(m) })));
  const gbox = h('div', { id: 'gbtn', style: { minHeight: '44px', display: 'flex', justifyContent: 'center' } });
  const card = h('div', { class: 'auth-card stack' },
    h('div', { class: 'stack', style: { gap: '4px', textAlign: 'center' } }, h('h1', { style: { fontSize: 'var(--fs-xl)' }, text: 'Masuk ke Primajana' }),
      h('p', { class: 'muted small', text: 'Satu akun untuk semua layanan: Siap CPNS, TKA, LPDP, Stats, Q, Tools, Mentoring, dan layanan jasa.' })),
    gbox, h('div', { class: 'divider', text: 'atau' }), tabs, body,
    h('p', { class: 'xsmall muted', style: { textAlign: 'center' } }, 'Dengan masuk, Anda menyetujui ', h('a', { href: '/siapcpns/pages/syarat.html', text: 'syarat' }), ' & ', h('a', { href: '/siapcpns/pages/privasi.html', text: 'kebijakan privasi' }), '.'));
  show(query.mode === 'daftar' ? 'daftar' : 'masuk');
  mountGoogle(gbox, next);
  return h('div', { class: 'auth-wrap' }, card);
}

function mountGoogle(box, next) {
  let tries = 0;
  const go = () => {
    if (!window.google?.accounts?.id) { if (tries++ < 40) return setTimeout(go, 150); box.textContent = 'Tombol Google gagal dimuat. Muat ulang halaman.'; return; }
    window.google.accounts.id.initialize({
      client_id: PJ_CONFIG.GOOGLE_CLIENT_ID, auto_select: true, cancel_on_tap_outside: true,
      callback: async resp => {
        try { finish(await api('authGoogle', { idToken: resp.credential, ref: ref() }, { token: null }), next); }
        catch (e) { toast(e.message, 'error'); }
      }
    });
    window.google.accounts.id.renderButton(box, { theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill', width: 320, locale: 'id' });
  };
  go();
}

function loginForm(next, show) {
  const email = h('input', { class: 'input', type: 'email', autocomplete: 'email', required: true });
  const pw = h('input', { class: 'input', type: 'password', autocomplete: 'current-password', required: true });
  const btn = h('button', { class: 'btn btn-primary btn-block', text: 'Masuk' });
  const f = h('form', { class: 'stack' }, field('Email', email), field('Kata sandi', pw), btn,
    h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: 'Lupa kata sandi?', onclick: () => show('lupa') }));
  f.addEventListener('submit', e => { e.preventDefault(); busyButton(btn, async () => {
    try { finish(await api('authPassword', { email: email.value, password: pw.value }, { token: null }), next); }
    catch (err) { if (err.code === 'UNVERIFIED') { f.replaceWith(verifyForm(email.value, next)); return; } throw err; }
  })(); });
  return f;
}

function registerForm(next) {
  const name = h('input', { class: 'input', autocomplete: 'name', required: true });
  const email = h('input', { class: 'input', type: 'email', autocomplete: 'email', required: true });
  const pw = h('input', { class: 'input', type: 'password', autocomplete: 'new-password', minlength: '8', required: true });
  const btn = h('button', { class: 'btn btn-primary btn-block', text: 'Kirim kode verifikasi' });
  const f = h('form', { class: 'stack' }, field('Nama lengkap', name), field('Email', email, 'Gunakan email yang sama dengan email pembayaran di Mayar.'), field('Kata sandi', pw, 'Minimal 8 karakter.'), btn);
  f.addEventListener('submit', e => { e.preventDefault(); busyButton(btn, async () => {
    await api('authRegister', { name: name.value, email: email.value, password: pw.value }, { token: null });
    toast('Kode verifikasi dikirim ke ' + email.value, 'ok');
    f.replaceWith(verifyForm(email.value, next));
  })(); });
  return f;
}

function verifyForm(email, next) {
  const code = h('input', { class: 'input', inputmode: 'numeric', maxlength: '6', autocomplete: 'one-time-code', required: true });
  const btn = h('button', { class: 'btn btn-primary btn-block', text: 'Verifikasi & masuk' });
  const f = h('form', { class: 'stack' }, h('p', { class: 'small', text: 'Masukkan kode 6 digit yang kami kirim ke ' + email + '. Periksa juga folder spam.' }), field('Kode', code), btn);
  f.addEventListener('submit', e => { e.preventDefault(); busyButton(btn, async () => finish(await api('authVerify', { email, code: code.value }, { token: null }), next))(); });
  return f;
}

function forgotForm(next) {
  const email = h('input', { class: 'input', type: 'email', required: true });
  const btn = h('button', { class: 'btn btn-primary btn-block', text: 'Kirim kode' });
  const f = h('form', { class: 'stack' }, h('p', { class: 'small muted', text: 'Kami kirim kode untuk membuat kata sandi baru.' }), field('Email', email), btn);
  f.addEventListener('submit', e => { e.preventDefault(); busyButton(btn, async () => {
    await api('authForgot', { email: email.value }, { token: null });
    const code = h('input', { class: 'input', inputmode: 'numeric', maxlength: '6', required: true });
    const pw = h('input', { class: 'input', type: 'password', minlength: '8', required: true });
    const b2 = h('button', { class: 'btn btn-primary btn-block', text: 'Simpan sandi baru' });
    const f2 = h('form', { class: 'stack' }, h('p', { class: 'small', text: 'Bila email terdaftar, kode sudah dikirim ke ' + email.value + '.' }), field('Kode', code), field('Kata sandi baru', pw), b2);
    f2.addEventListener('submit', ev => { ev.preventDefault(); busyButton(b2, async () => finish(await api('authReset', { email: email.value, code: code.value, password: pw.value }, { token: null }), next))(); });
    f.replaceWith(f2);
  })(); });
  return f;
}
