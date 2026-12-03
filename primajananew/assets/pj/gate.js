/**
 * gate.js — gerbang akses untuk halaman statis berbayar (Primajana Tools, dll.).
 * Pasang:  <script src="/assets/pj/gate.js" data-scopes="tools.premium" data-product="TOOLS-1M" data-name="Primajana Tools"></script>
 *
 * Catatan: kalkulator berjalan di browser, jadi gerbang ini bersifat "lunak". Konten yang benar-benar perlu
 * dilindungi (soal & materi premium) disimpan di server dan hanya dikirim lewat Kelas di aplikasi utama.
 */
(function () {
  var me = document.currentScript;
  var scopes = String(me.getAttribute('data-scopes') || 'tools.premium').split(',');
  var product = me.getAttribute('data-product') || 'TOOLS-1M';
  var name = me.getAttribute('data-name') || 'Primajana Tools';
  var CK = 'pj.gate:' + scopes.join(',');
  var style = document.createElement('style');
  style.textContent = '.pj-gate-lock>*:not(.pj-gate){filter:blur(5px);pointer-events:none;user-select:none}' +
    '.pj-gate{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(15,45,85,.35);font-family:"Plus Jakarta Sans",system-ui,sans-serif}' +
    '.pj-gate-box{background:#fff;color:#111c2e;max-width:420px;width:92%;padding:32px 28px;border-radius:14px;text-align:center;box-shadow:0 20px 40px rgba(0,0,0,.18)}' +
    '.pj-gate-box h2{margin:0 0 8px;font-size:22px}.pj-gate-box p{color:#56627a;margin:0 0 20px;line-height:1.55}' +
    '.pj-gate-box a{display:block;margin-top:10px;padding:12px 16px;border-radius:8px;font-weight:700;text-decoration:none}' +
    '.pj-gate-box .p{background:#c8891a;color:#1a1204}.pj-gate-box .s{background:#e3ebf7;color:#163e72}';
  document.head.appendChild(style);

  function overlay(html) {
    var o = document.querySelector('.pj-gate');
    if (!o) { o = document.createElement('div'); o.className = 'pj-gate'; document.body.appendChild(o); }
    o.innerHTML = '<div class="pj-gate-box" role="dialog" aria-modal="true">' + html + '</div>';
    document.body.classList.add('pj-gate-lock');
  }
  function unlock() { var o = document.querySelector('.pj-gate'); if (o) o.remove(); document.body.classList.remove('pj-gate-lock'); }

  function token() {
    try { var s = JSON.parse(localStorage.getItem('pj.session') || 'null'); return s && s.token && (!s.expiresAt || Date.parse(s.expiresAt) > Date.now()) ? s.token : null; } catch (e) { return null; }
  }
  var back = encodeURIComponent(location.pathname + location.search);

  function start() {
    try { var c = JSON.parse(sessionStorage.getItem(CK) || 'null'); if (c && c.ok && c.t === token() && c.at > Date.now() - 600000) return; } catch (e) { /* abaikan */ }
    overlay('<h2>Memeriksa akses…</h2><p>Sebentar ya.</p>');
    if (!token()) return locked(false);
    import('/assets/pj/pj.js').then(function (m) {
      return m.api('checkAccess', { scopes: scopes });
    }).then(function (r) {
      if (r.allowed) { try { sessionStorage.setItem(CK, JSON.stringify({ ok: true, t: token(), at: Date.now() })); } catch (e) { /* abaikan */ } unlock(); }
      else locked(r.loggedIn);
    }).catch(function () { locked(Boolean(token())); });
  }

  function locked(loggedIn) {
    overlay('<h2>🔒 Fitur premium</h2><p>' + name + ' khusus pelanggan. ' + (loggedIn ? 'Aktifkan langganan untuk membuka semua fitur.' : 'Masuk dengan akun Primajana Anda untuk melanjutkan.') + '</p>' +
      (loggedIn ? '' : '<a class="s" href="/app/#/masuk?next=' + back + '">Masuk / Daftar</a>') +
      '<a class="p" href="/app/#/beli/' + encodeURIComponent(product) + '">Berlangganan</a>' +
      '<a class="s" href="/app/#/toko?m=bundle">Lihat bundel hemat</a>' +
      '<a class="s" href="./beranda.html" style="background:none">Kembali</a>');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
