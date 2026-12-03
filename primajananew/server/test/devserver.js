// Server pengembangan lokal: menyajikan situs + server Apps Script tiruan (harness) di satu port.
//   node server/test/devserver.js   → buka http://localhost:8787/app/
// Login Google tidak tersedia di mode ini; buka http://localhost:8787/__login?email=owner@primajana.com untuk sesi uji.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { create } = require('./harness');
const ROOT = path.join(__dirname, '..', '..');
const PORT = Number(process.env.PORT || 8787);
const T = create();
T.g.setupSheets();
// Data contoh agar dashboard tidak kosong
const owner = T.googleLogin('owner@primajana.com', 'Pemilik Primajana');
const user = T.googleLogin('budi@gmail.com', 'Budi Santoso');
['STATS-3M', 'BND-ASN', 'Q-6M'].forEach(code => { const p = T.call('checkoutProduct', { code }, user.session); const pr = Object.values(T.mayar.payments).pop(); pr.status = 'paid'; T.call('getPaymentStatus', { trxId: p.trxId }, user.session); });
T.call('createServiceOrder', { serviceCode: 'KON-ANALISIS', details: 'Analisis regresi logistik 300 responden', deadline: new Date(Date.now() + 9 * 864e5).toISOString().slice(0, 10), whatsapp: '081234567890' }, user.session);
const o = T.call('createServiceOrder', { serviceCode: 'KON-POSTER', details: 'Poster ilmiah A1 untuk konferensi', deadline: new Date(Date.now() + 5 * 864e5).toISOString().slice(0, 10), whatsapp: '081234567890' }, user.session);
const pr = Object.values(T.mayar.payments).pop(); pr.status = 'paid'; T.call('getPaymentStatus', { trxId: o.payment.trxId }, user.session);
T.call('adminSaveEntry', { type: 'expense', category: 'Iklan & Pemasaran', amount: 120000, note: 'Iklan Instagram' }, owner.session);
const zip = path.join(ROOT, 'private', 'konten-premium.zip');
if (fs.existsSync(zip)) { T.drive.files.ZIP = { bytes: Array.from(fs.readFileSync(zip)) }; T.props.KONTEN_ZIP_ID = 'ZIP'; T.g.importKontenAwal(); }
T.call('adminSaveCourse', { course: { courseId: 'contoh-kuis', module: 'umum', title: 'Contoh kelas kuis', scope: 'stats.premium', sections: ['Dasar'], status: 'live' } }, owner.session);
const ls = T.call('adminSaveLesson', { lesson: { courseId: 'contoh-kuis', title: 'Kuis statistik dasar', kind: 'quiz', access: 'free', section: 'Dasar', status: 'live' } }, owner.session);
T.call('adminSaveLessonBody', { lessonId: ls.lessonId, body: JSON.stringify({ questions: [{ text: 'Uji untuk membandingkan rerata dua kelompok independen berdistribusi normal adalah…', options: ['Uji t independen', 'Chi-square', 'Wilcoxon', 'Korelasi Pearson', 'ANOVA dua arah'], answer: 0, explanation: 'Uji t independen membandingkan rerata dua kelompok tidak berpasangan.' }] }) }, owner.session);

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/__api' && req.method === 'POST') {
    let body = ''; req.on('data', c => { body += c; });
    req.on('end', () => { try { const r = T.post(body, Object.fromEntries(u.searchParams)); res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(r)); } catch (e) { res.writeHead(500); res.end(String(e.stack)); } });
    return;
  }
  if (u.pathname === '/__login') {
    const s = T.googleLogin(u.searchParams.get('email') || 'owner@primajana.com');
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end('<script>localStorage.setItem("pj.session",' + JSON.stringify(JSON.stringify({ token: s.session, user: s.user, expiresAt: s.expiresAt })) + ');location.href="/app/' + (u.searchParams.get('to') || '') + '"</script>');
    return;
  }
  let p = path.join(ROOT, decodeURIComponent(u.pathname));
  if (!p.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  if (!fs.existsSync(p)) { res.writeHead(404); return res.end('404'); }
  let data = fs.readFileSync(p);
  if (p.endsWith(path.join('assets', 'pj', 'pj.js'))) data = Buffer.from(data.toString().replace(/API_URL: '[^']*'/, "API_URL: '/__api'"));
  if (p.endsWith(path.join('siapcpns', 'assets', 'js', 'core', 'config.js'))) data = Buffer.from(data.toString().replace(/APPS_SCRIPT_URL: "[^"]*"/, 'APPS_SCRIPT_URL: "/__api"'));
  if (p.endsWith(path.join('mentoring', 'js', 'config.js'))) data = Buffer.from(data.toString().replace(/API_URL: '[^']*'/, "API_URL: '/__api'"));
  if (/(stats|q)[\\/]config\.js$/.test(p)) data = Buffer.from(data.toString().replace(/serverUrl: '[^']*\?app=(\w+)'/, "serverUrl: '/__api?app=$1'"));
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  res.end(data);
}).listen(PORT, () => console.log('Dev server: http://localhost:' + PORT + '/__login?email=owner@primajana.com'));
