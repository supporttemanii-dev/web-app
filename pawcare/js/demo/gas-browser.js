/**
 * MODE DEMO — menjalankan backend Apps Script (folder backend/) langsung di browser.
 * Aktif otomatis bila API_URL & MASTER_URL di js/config.js belum diisi.
 * Data disimpan di localStorage perangkat ini; pembayaran disimulasikan (MAYAR_MODE=mock).
 * File ini meniru layanan Google: SpreadsheetApp, PropertiesService, Utilities, DriveApp, dll.
 */
(function () {
  const KEY = 'pc_demo_';
  const store = {
    get: (k, d) => { try { const v = localStorage.getItem(KEY + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { console.warn('Penyimpanan demo penuh', e); } },
    del: k => localStorage.removeItem(KEY + k)
  };

  /* ------------------------- SHA-256 & HMAC (sinkron) ------------------------- */
  const K = new Uint32Array([0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2]);
  function sha256(bytes) {
    const l = bytes.length, bitLen = l * 8;
    const n = ((l + 9 + 63) >> 6) << 6;
    const m = new Uint8Array(n); m.set(bytes); m[l] = 0x80;
    const dv = new DataView(m.buffer);
    dv.setUint32(n - 4, bitLen >>> 0); dv.setUint32(n - 8, Math.floor(bitLen / 4294967296));
    const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
    const W = new Uint32Array(64);
    const rotr = (x, r) => (x >>> r) | (x << (32 - r));
    for (let off = 0; off < n; off += 64) {
      for (let i = 0; i < 16; i++) W[i] = dv.getUint32(off + i * 4);
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
        const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25), ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22), maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
    }
    const out = new Uint8Array(32); const ov = new DataView(out.buffer);
    for (let i = 0; i < 8; i++) ov.setUint32(i * 4, H[i]);
    return out;
  }
  const enc = s => new TextEncoder().encode(String(s));
  const signed = u8 => Array.from(u8, b => (b > 127 ? b - 256 : b));
  function hmac(keyBytes, msgBytes) {
    if (keyBytes.length > 64) keyBytes = sha256(keyBytes);
    const k = new Uint8Array(64); k.set(keyBytes);
    const ip = new Uint8Array(64 + msgBytes.length), op = new Uint8Array(64 + 32);
    for (let i = 0; i < 64; i++) { ip[i] = k[i] ^ 0x36; op[i] = k[i] ^ 0x5c; }
    ip.set(msgBytes, 64); op.set(sha256(ip), 64);
    return sha256(op);
  }
  const b64 = u8 => { let s = ''; u8.forEach(b => { s += String.fromCharCode(b & 0xff); }); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

  /* ------------------------------ Spreadsheet ------------------------------ */
  let sheets = store.get('sheets', {});
  let saveTimer = null;
  const persist = () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => store.set('sheets', sheets), 50); };
  const cell = v => (typeof v === 'string' && v.charAt(0) === "'") ? v.slice(1) : v;
  class Range {
    constructor(sh, r, c, nr, nc) { Object.assign(this, { sh, r, c, nr, nc }); }
    getValues() { const d = sheets[this.sh.name]; const out = []; for (let i = 0; i < this.nr; i++) { const row = []; for (let j = 0; j < this.nc; j++) { const v = (d[this.r - 1 + i] || [])[this.c - 1 + j]; row.push(v === undefined || v === null ? '' : String(v)); } out.push(row); } return out; }
    setValues(vals) { const d = sheets[this.sh.name]; vals.forEach((row, i) => { while (d.length < this.r + i) d.push([]); row.forEach((v, j) => { d[this.r - 1 + i][this.c - 1 + j] = cell(v); }); }); persist(); return this; }
    setFontWeight() { return this; } setBackground() { return this; } setNumberFormat() { return this; }
  }
  class Sheet {
    constructor(name) { this.name = name; if (!sheets[name]) sheets[name] = []; }
    getName() { return this.name; }
    getLastRow() { return sheets[this.name].length; }
    getLastColumn() { return sheets[this.name].reduce((m, r) => Math.max(m, r.length), 0); }
    getMaxRows() { return Math.max(1000, this.getLastRow()); }
    getMaxColumns() { return Math.max(60, this.getLastColumn()); }
    insertColumnsAfter() { }
    getDataRange() { return new Range(this, 1, 1, this.getLastRow(), this.getLastColumn()); }
    getRange(r, c, nr, nc) { return new Range(this, r, c, nr || 1, nc || 1); }
    appendRow(row) { sheets[this.name].push(row.map(cell)); persist(); return this; }
    deleteRow(r) { sheets[this.name].splice(r - 1, 1); persist(); }
    setFrozenRows() { }
  }
  const ss = {
    getId: () => 'DEMO', getUrl: () => location.href,
    getSheetByName: n => (sheets[n] ? new Sheet(n) : null),
    insertSheet: n => new Sheet(n),
    getSheets: () => Object.keys(sheets).map(n => new Sheet(n)),
    deleteSheet: s => { delete sheets[s.name]; persist(); }
  };

  /* -------------------------------- Layanan -------------------------------- */
  const props = store.get('props', {});
  const cache = {};
  const TZ = 'Asia/Makassar';
  window.SpreadsheetApp = { getActiveSpreadsheet: () => ss, openById: () => ss, create: () => ss, getUi: () => { throw new Error('no ui'); } };
  window.LockService = { getScriptLock: () => ({ waitLock() { }, tryLock() { return true; }, releaseLock() { } }) };
  window.CacheService = { getScriptCache: () => ({ get: k => cache[k] || null, put: (k, v) => { cache[k] = v; }, remove: k => { delete cache[k]; } }) };
  window.PropertiesService = { getScriptProperties: () => ({ getProperty: k => (props[k] === undefined ? null : props[k]), setProperty: (k, v) => { props[k] = String(v); store.set('props', props); }, deleteProperty: k => { delete props[k]; store.set('props', props); } }) };
  window.Session = { getScriptTimeZone: () => TZ };
  window.Utilities = {
    getUuid: () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16); })),
    DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
    computeDigest: (alg, text) => signed(sha256(enc(text))),
    computeHmacSha256Signature: (value, key) => signed(hmac(enc(key), enc(value))),
    formatDate: (d, tz, fmt) => {
      const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz || TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(d);
      const g = t => p.find(x => x.type === t).value;
      return fmt.replace('yyyy', g('year')).replace('MM', g('month')).replace('dd', g('day')).replace('HH', g('hour') === '24' ? '00' : g('hour')).replace('mm', g('minute'));
    },
    base64Decode: s => signed(unb64(s)),
    base64Encode: bytes => b64(Uint8Array.from(bytes, b => b & 0xff)),
    base64EncodeWebSafe: s => b64(typeof s === 'string' ? enc(s) : Uint8Array.from(s, b => b & 0xff)).replace(/\+/g, '-').replace(/\//g, '_'),
    base64DecodeWebSafe: s => signed(unb64(String(s).replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '') + '==='.slice((String(s).replace(/=+$/, '').length + 3) % 4))),
    newBlob: (bytes, mime, name) => ({ bytes, mime, name, getBytes: () => bytes, getDataAsString: () => new TextDecoder().decode(Uint8Array.from(bytes, b => b & 0xff)) })
  };
  window.ContentService = { MimeType: { JSON: 'json' }, createTextOutput: s => ({ content: s, setMimeType() { return this; }, getContent() { return this.content; } }) };
  window.MailApp = { sendEmail: m => console.info('[demo] email ke', m.to, '—', m.subject) };
  const folder = { getId: () => 'DEMOFOLDER', createFile: blob => { const id = 'DEMO_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); store.set('file_' + id, { mime: blob.mime, data: b64(Uint8Array.from(blob.bytes, b => b & 0xff)) }); return { getId: () => id, setSharing() { } }; } };
  window.DriveApp = {
    Access: { ANYONE_WITH_LINK: 1 }, Permission: { VIEW: 1 },
    createFolder: () => folder, getFolderById: () => folder, getRootFolder: () => folder,
    getFileById: id => { const f = store.get('file_' + id, null); if (!f) throw new Error('File demo tidak ditemukan'); return { getBlob: () => ({ getBytes: () => signed(unb64(f.data)) }) }; }
  };
  window.UrlFetchApp = { fetch: () => { throw new Error('Mode demo tidak memanggil layanan luar'); } };
  const chain = () => new Proxy({}, { get: () => chain });
  window.ScriptApp = { getProjectTriggers: () => [], deleteTrigger() { }, newTrigger: () => chain() };
  window.Logger = { log: m => console.info('[demo]', m) };

  /* -------------------------------- Jembatan -------------------------------- */
  window.PawcareDemo = {
    ready: false,
    init() {
      if (!store.get('seeded', false)) {
        props.ADMIN_EMAIL = 'admin@pawcare.test'; props.ADMIN_PASSWORD = 'admin12345'; props.MAYAR_MODE = 'mock';
        store.set('props', props);
        window._DB = {}; window._SETTINGS = null;
        window.setup();
        window._DB = {}; window._SETTINGS = null;
        window.seedDemo();
        window._DB = {}; window._SETTINGS = null;
        window.dbUpdate('Settings', 'frontendUrl', { value: location.origin + location.pathname });
        store.set('sheets', sheets);
        store.set('seeded', true);
        store.set('schema', window.SCHEMA_VERSION);
      } else if (store.get('schema', '') !== window.SCHEMA_VERSION) {
        // data demo dari versi lama di perangkat ini: tambah sheet/kolom baru & migrasi data
        try { window._DB = {}; window._SETTINGS = null; window.setup(); store.set('sheets', sheets); store.set('schema', window.SCHEMA_VERSION); }
        catch (e) { console.warn('Migrasi demo gagal, data demo direset', e); this.reset(); return; }
      }
      // jalankan pekerjaan harian sekali per hari (pengingat, auto-selesai pesanan)
      const today = new Date().toISOString().slice(0, 10);
      if (store.get('lastDaily', '') !== today) { try { window._DB = {}; window.dailyJobs(); } catch (e) { console.warn(e); } store.set('lastDaily', today); }
      this.ready = true;
    },
    call(action, token, data) {
      window._DB = {}; window._SETTINGS = null;
      const out = window.handle_({ action, token, data: JSON.parse(JSON.stringify(data || {})) });
      store.set('sheets', sheets);
      return JSON.parse(JSON.stringify(out));
    },
    fileUrl(id) { const f = store.get('file_' + id, null); return f ? 'data:' + f.mime + ';base64,' + f.data : ''; },
    reset() { Object.keys(localStorage).filter(k => k.indexOf(KEY) === 0 || k.indexOf('pc_') === 0).forEach(k => localStorage.removeItem(k)); location.reload(); }
  };
})();
