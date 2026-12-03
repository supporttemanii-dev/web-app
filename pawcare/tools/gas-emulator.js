/**
 * Emulator minimal layanan Google Apps Script untuk menguji backend secara lokal (Node.js).
 * Meniru: SpreadsheetApp, LockService, CacheService, PropertiesService, Utilities, Session,
 * ContentService, MailApp, DriveApp, UrlFetchApp (termasuk server Mayar palsu), ScriptApp, Logger.
 * Semua sel dibaca kembali sebagai string, meniru sheet berformat teks.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

function createEmulator(opts = {}) {
  const net = opts.net || { routes: {}, mayar: { invoices: {}, calls: [] } };
  const state = {
    props: Object.assign({}, opts.props || {}),
    outbox: [], logs: [], files: {}, cache: {},
    mayar: net.mayar,
  };

  // ---------------- Spreadsheet ----------------
  class Range {
    constructor(sheet, r, c, nr, nc) { Object.assign(this, { sheet, r, c, nr, nc }); }
    getValues() {
      const out = [];
      for (let i = 0; i < this.nr; i++) {
        const row = [];
        for (let j = 0; j < this.nc; j++) {
          const v = (this.sheet.data[this.r - 1 + i] || [])[this.c - 1 + j];
          row.push(v === undefined || v === null ? '' : String(v));
        }
        out.push(row);
      }
      return out;
    }
    setValues(vals) {
      for (let i = 0; i < vals.length; i++) {
        while (this.sheet.data.length < this.r + i) this.sheet.data.push([]);
        const row = this.sheet.data[this.r - 1 + i];
        for (let j = 0; j < vals[i].length; j++) row[this.c - 1 + j] = store(vals[i][j]);
      }
      return this;
    }
    setFontWeight() { return this; } setBackground() { return this; } setNumberFormat() { return this; }
  }
  function store(v) {
    if (typeof v === 'string' && v.startsWith("'")) return v.slice(1);
    if (typeof v === 'string' && v.startsWith('=')) throw new Error('Formula tertulis ke sel: ' + v);
    return v;
  }
  class Sheet {
    constructor(name) { this.name = name; this.data = []; this.cols = 26; }
    getName() { return this.name; }
    getLastRow() { return this.data.length; }
    getLastColumn() { return this.data.reduce((m, r) => Math.max(m, r.length), 0); }
    getMaxRows() { return Math.max(1000, this.data.length); }
    getMaxColumns() { return this.cols; }
    insertColumnsAfter(a, n) { this.cols += n; }
    getDataRange() { return new Range(this, 1, 1, this.getLastRow(), this.getLastColumn()); }
    getRange(r, c, nr, nc) { return new Range(this, r, c, nr || 1, nc || 1); }
    appendRow(row) { this.data.push(row.map(store)); return this; }
    deleteRow(r) { this.data.splice(r - 1, 1); }
    setFrozenRows() { }
  }
  class Spreadsheet {
    constructor(id) { this.id = id; this.sheets = []; }
    getId() { return this.id; }
    getUrl() { return 'https://docs.google.com/spreadsheets/d/' + this.id; }
    getSheetByName(n) { return this.sheets.find(s => s.name === n) || null; }
    insertSheet(n) { const s = new Sheet(n); this.sheets.push(s); return s; }
    getSheets() { return this.sheets.slice(); }
    deleteSheet(s) { this.sheets = this.sheets.filter(x => x !== s); }
  }
  const ss = new Spreadsheet('SS_TEST');
  const SpreadsheetApp = {
    getActiveSpreadsheet: () => ss, openById: () => ss, create: () => ss,
    getUi: () => { throw new Error('no ui'); },
  };

  // ---------------- Services ----------------
  const LockService = { getScriptLock: () => ({ waitLock() { }, tryLock() { return true; }, releaseLock() { } }) };
  const CacheService = { getScriptCache: () => ({ get: k => state.cache[k] || null, put: (k, v) => { state.cache[k] = v; }, remove: k => { delete state.cache[k]; } }) };
  const PropertiesService = {
    getScriptProperties: () => ({
      getProperty: k => (state.props[k] === undefined ? null : state.props[k]),
      setProperty: (k, v) => { state.props[k] = String(v); },
      deleteProperty: k => { delete state.props[k]; },
    }),
  };
  const TZ = 'Asia/Makassar';
  function fmtDate(d, tz, fmt) {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: tz || TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(d);
    const g = t => parts.find(p => p.type === t).value;
    return fmt.replace('yyyy', g('year')).replace('MM', g('month')).replace('dd', g('day')).replace('HH', g('hour') === '24' ? '00' : g('hour')).replace('mm', g('minute'));
  }
  const Utilities = {
    getUuid: () => crypto.randomUUID(),
    DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
    computeDigest: (alg, text) => Array.from(crypto.createHash('sha256').update(String(text), 'utf8').digest()).map(b => (b > 127 ? b - 256 : b)),
    formatDate: fmtDate,
    base64Decode: s => Array.from(Buffer.from(s, 'base64')),
    base64Encode: bytes => Buffer.from(bytes.map(b => b & 0xff)).toString('base64'),
    newBlob: (bytes, mime, name) => ({ bytes, mime, name, getBytes: () => bytes, getDataAsString: () => Buffer.from(bytes.map(b => b & 0xff)).toString('utf8') }),
    computeHmacSha256Signature: (value, key) => Array.from(crypto.createHmac('sha256', String(key)).update(String(value), 'utf8').digest()).map(b => (b > 127 ? b - 256 : b)),
    base64EncodeWebSafe: s => Buffer.from(String(s), 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_'),
    base64DecodeWebSafe: s => Array.from(Buffer.from(String(s).replace(/-/g, '+').replace(/_/g, '/'), 'base64')),
  };
  const Session = { getScriptTimeZone: () => TZ };
  const ContentService = {
    MimeType: { JSON: 'json' },
    createTextOutput: s => ({ content: s, setMimeType() { return this; }, getContent() { return this.content; } }),
  };
  const MailApp = { sendEmail: m => state.outbox.push(m) };
  let fileSeq = 0;
  const mkFolder = id => ({
    getId: () => id,
    createFile: blob => {
      const fid = 'F' + (++fileSeq);
      state.files[fid] = blob;
      return { getId: () => fid, setSharing() { } };
    },
  });
  const DriveApp = {
    Access: { ANYONE_WITH_LINK: 1 }, Permission: { VIEW: 1 },
    createFolder: () => mkFolder('FOLDER1'), getFolderById: id => mkFolder(id), getRootFolder: () => mkFolder('ROOT'),
    getFileById: id => ({ getBlob: () => state.files[id] }),
  };
  // Server Mayar palsu
  const UrlFetchApp = {
    fetch: (url, o) => {
      const route = Object.keys(net.routes).find(r => url.split('?')[0] === r);
      if (route) {
        const out = net.routes[route](o.payload, url);
        return { getResponseCode: () => 200, getContentText: () => JSON.stringify(out) };
      }
      state.mayar.calls.push({ url, method: o.method, payload: o.payload, auth: o.headers.Authorization });
      let code = 200, body;
      if (/\/invoice\/create$/.test(url)) {
        const p = JSON.parse(o.payload);
        for (const f of ['name', 'email', 'mobile', 'redirectUrl', 'description', 'expiredAt', 'items']) if (!p[f]) { code = 400; body = { statusCode: 400, messages: f + ' required' }; }
        if (!body) {
          const id = crypto.randomUUID(), tx = crypto.randomUUID();
          state.mayar.invoices[id] = { id, transactionId: tx, status: 'unpaid', amount: p.items.reduce((a, i) => a + i.rate * i.quantity, 0), email: p.email };
          body = { statusCode: 200, messages: 'success', data: { id, transactionId: tx, link: 'https://demo.myr.id/invoices/' + id.slice(0, 8), expiredAt: Date.now() + 864e5 } };
        }
      } else {
        const m = url.match(/\/invoice\/([^/?]+)$/);
        const inv = m && state.mayar.invoices[decodeURIComponent(m[1])];
        if (inv) body = { statusCode: 200, messages: 'success', data: { id: inv.id, status: inv.status, transactionId: inv.transactionId, amount: inv.amount } };
        else { code = 404; body = { statusCode: 404, messages: 'not found' }; }
      }
      return { getResponseCode: () => code, getContentText: () => JSON.stringify(body) };
    },
  };
  const chain = () => new Proxy({}, { get: () => chain });
  const ScriptApp = { getProjectTriggers: () => [], deleteTrigger() { }, newTrigger: () => chain() };
  const Logger = { log: m => state.logs.push(String(m)) };

  const context = {
    SpreadsheetApp, LockService, CacheService, PropertiesService, Utilities, Session, ContentService, MailApp, DriveApp, UrlFetchApp, ScriptApp, Logger,
    console: { log() { }, warn() { }, error: (...a) => state.logs.push('ERR ' + a.join(' ')) },
    Date, Math, JSON, Object, Array, String, Number, Boolean, RegExp, Error, isNaN, encodeURIComponent, decodeURIComponent, Intl, Proxy,
  };
  vm.createContext(context);
  const dir = path.join(__dirname, '..', opts.dir || 'backend');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.gs')).sort();
  // Apps Script memuat semua file ke satu scope global
  const code = files.map(f => `// ---- ${f}\n` + fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
  vm.runInContext(code, context, { filename: 'backend.gs' });

  return {
    ctx: context, state, ss,
    call(action, data, token) {
      context._DB = {}; // tiap request = eksekusi baru
      vm.runInContext('_DB = {}; _SETTINGS = null;', context);
      return context.handle_({ action, data: data || {}, token });
    },
    post(body, parameter) {
      vm.runInContext('_DB = {}; _SETTINGS = null;', context);
      const out = context.doPost({ postData: { contents: JSON.stringify(body) }, parameter: parameter || {} });
      return JSON.parse(out.getContent());
    },
    run(fn) { vm.runInContext('_DB = {}; _SETTINGS = null;', context); return context[fn](); },
    setMayarPaid(id) { state.mayar.invoices[id].status = 'paid'; },
    /** Daftarkan instance ini di jaringan memori dengan URL tertentu. */
    listen(url) {
      net.routes[url] = (payload, fullUrl) => {
        const q = Object.fromEntries(new URL(fullUrl).searchParams);
        vm.runInContext('_DB = {}; _SETTINGS = null;', context);
        const out = context.doPost({ postData: { contents: payload }, parameter: q });
        return JSON.parse(out.getContent());
      };
      return this;
    },
    net,
  };
}

module.exports = { createEmulator };
