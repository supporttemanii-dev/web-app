/**
 * Server pengembangan lokal: menyajikan frontend + menjalankan backend Apps Script lewat emulator.
 * Tidak perlu akun Google. Data hanya di memori (hilang saat server dimatikan).
 *   node tools/dev-server.js            → satu server (http://localhost:8080)
 *   MULTI=1 node tools/dev-server.js    → master + 2 kota (Denpasar DPS, Makassar MKS)
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { createEmulator } = require('./gas-emulator');

const PORT = Number(process.env.PORT || 8080);
const BASE = `http://localhost:${PORT}`;
const ROOT = path.join(__dirname, '..', 'frontend');
const MULTI = process.env.MULTI === '1';
const endpoints = {}; // path → emulator
let configJs;

if (!MULTI) {
  const emu = createEmulator({ props: { ADMIN_EMAIL: 'admin@pawcare.test', ADMIN_PASSWORD: 'admin12345', MAYAR_MODE: 'mock' } });
  emu.run('setup'); emu.run('seedDemo');
  emu.ctx.dbUpdate('Settings', 'frontendUrl', { value: BASE + '/' });
  endpoints['/api'] = emu;
  configJs = fs.readFileSync(path.join(ROOT, 'js', 'config.js'), 'utf8') + "\nwindow.PAWCARE_CONFIG.MASTER_URL = ''; window.PAWCARE_CONFIG.API_URL = '/api';";
} else {
  const net = { routes: {}, mayar: { invoices: {}, calls: [] } };
  const master = createEmulator({ dir: 'backend-master', net, props: { MASTER_ADMIN_EMAIL: 'pusat@pawcare.test', MASTER_ADMIN_PASSWORD: 'pusat12345' } }).listen(BASE + '/api/master');
  master.run('setupMaster');
  const secret = master.state.props.SHARED_SECRET;
  const tok = master.ctx.mhandle({ action: 'master.login', data: { email: 'pusat@pawcare.test', password: 'pusat12345' } }).data.token;
  endpoints['/api/master'] = master;
  [['DPS', 'Denpasar'], ['MKS', 'Makassar']].forEach(([code, city]) => {
    const url = BASE + '/api/' + code.toLowerCase();
    master.ctx.mhandle({ action: 'master.saveShard', token: tok, data: { code, city, apiUrl: url, account: code.toLowerCase() + '@gmail.com' } });
    const e = createEmulator({ net, props: { SHARD_CODE: code, CITY_NAME: city, MASTER_URL: BASE + '/api/master', SHARED_SECRET: secret, ADMIN_EMAIL: 'admin.' + code.toLowerCase() + '@pawcare.test', ADMIN_PASSWORD: 'admin12345', MAYAR_MODE: 'mock' } }).listen(url);
    e.run('setup'); e.run('seedDemo');
    e.ctx.dbUpdate('Settings', 'frontendUrl', { value: BASE + '/' });
    endpoints['/api/' + code.toLowerCase()] = e;
  });
  configJs = fs.readFileSync(path.join(ROOT, 'js', 'config.js'), 'utf8') + `\nwindow.PAWCARE_CONFIG.MASTER_URL = '${BASE}/api/master';`;
}

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };

http.createServer((req, res) => {
  const p0 = req.url.split('?')[0];
  if (req.method === 'POST' && endpoints[p0]) {
    let body = '';
    req.on('data', c => { body += c; });
    req.on('end', () => {
      let out;
      try {
        const emu = endpoints[p0];
        const q = Object.fromEntries(new URL(req.url, BASE).searchParams);
        out = emu.post(JSON.parse(body), q);
      } catch (e) { out = { ok: false, error: String(e.message) }; }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(out));
    });
    return;
  }
  let p = decodeURIComponent(p0);
  if (p === '/js/config.js') { res.writeHead(200, { 'Content-Type': 'text/javascript' }); return res.end(configJs); }
  if (p === '/') p = '/index.html';
  const file = path.join(ROOT, path.normalize(p));
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(MULTI
  ? `PawCare dev MULTI-KOTA: ${BASE}  · owner.dps@demo.test / demo12345 · clinic.mks@demo.test · admin pusat ${BASE}/#/master (pusat@pawcare.test / pusat12345)`
  : `PawCare dev: ${BASE}  (owner@demo.test / demo12345, admin@pawcare.test / admin12345)`));
