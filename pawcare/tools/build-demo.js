/**
 * Membuat js/demo/backend.js = gabungan semua file backend/*.gs, agar backend bisa berjalan di browser (mode demo).
 * Jalankan setiap kali backend diubah: node tools/build-demo.js  (CI memeriksa file ini selalu terbaru)
 */
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'backend');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.gs')).sort();
const out = '/* FILE DIBUAT OTOMATIS oleh tools/build-demo.js dari folder backend/. Jangan diedit langsung. */\n' +
  files.map(f => `/* ---- ${f} ---- */\n` + fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const target = path.join(__dirname, '..', 'js', 'demo', 'backend.js');
if (process.argv.includes('--check')) {
  const cur = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : '';
  if (cur !== out) { console.error('js/demo/backend.js tidak sesuai backend/. Jalankan: node tools/build-demo.js'); process.exit(1); }
  console.log('js/demo/backend.js terbaru'); process.exit(0);
}
fs.writeFileSync(target, out);
console.log(`js/demo/backend.js dibuat dari ${files.length} file (${(out.length / 1024).toFixed(0)} KB)`);
