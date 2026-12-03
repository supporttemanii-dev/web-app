#!/usr/bin/env node
/** Gabungkan backend/*.gs (urut nama) menjadi dist/PawCare-Backend.gs untuk dipasang sebagai satu file di Apps Script. */
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'backend');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.gs')).sort();
const ver = (fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8').match(/pawcare-v([\d.]+)/) || [])[1] || '';
let out = `/**\n * PawCare backend v${ver} — SATU FILE (gabungan otomatis dari backend/*.gs, jangan edit di sini).\n * Tempel seluruh isi file ini ke Code.gs di proyek Apps Script. Lihat docs/SETUP.md.\n * Dibuat: node tools/bundle-backend.js\n */\n`;
files.forEach(f => { out += `\n\n/* ===================== ${f} ===================== */\n\n` + fs.readFileSync(path.join(dir, f), 'utf8'); });
fs.mkdirSync(path.join(__dirname, '..', 'dist'), { recursive: true });
const dest = path.join(__dirname, '..', 'dist', 'PawCare-Backend.gs');
if (process.argv.includes('--check')) {
  if (!fs.existsSync(dest) || fs.readFileSync(dest, 'utf8') !== out) { console.error('dist/PawCare-Backend.gs usang: jalankan node tools/bundle-backend.js'); process.exit(1); }
  console.log('dist/PawCare-Backend.gs terbaru'); process.exit(0);
}
fs.writeFileSync(dest, out);
console.log(`dist/PawCare-Backend.gs: ${files.length} file, ${out.split('\n').length} baris`);
