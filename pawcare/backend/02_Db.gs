/**
 * Lapisan database di atas Google Sheets.
 * - Satu sheet = satu tabel, baris 1 = header.
 * - Dibaca sekali per eksekusi lalu di-cache di memori (_DB).
 * - Semua sel berformat teks biasa agar tanggal & nomor HP tidak berubah.
 */
var _DB = {};

function db_ss_() {
  if (!_DB.__ss) {
    var id = prop('SPREADSHEET_ID');
    _DB.__ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
    if (!_DB.__ss) fail('Spreadsheet belum terhubung. Jalankan setup() dulu.', 500);
  }
  return _DB.__ss;
}

function db_pk_(name) { return PRIMARY_KEY[name] || 'id'; }

function db_table_(name) {
  if (_DB[name]) return _DB[name];
  if (!SCHEMA[name]) fail('Tabel tidak dikenal: ' + name, 500);
  var sheet = db_ss_().getSheetByName(name);
  if (!sheet) fail('Sheet "' + name + '" belum ada. Jalankan setup().', 500);
  var values = sheet.getDataRange().getValues();
  var headers = values.length ? values[0].map(String) : SCHEMA[name].slice();
  var jsonCols = JSON_COLS[name] || [];
  var rows = [];
  for (var i = 1; i < values.length; i++) {
    var r = values[i];
    if (r.join('') === '') continue;
    var o = { __row: i + 1 };
    for (var c = 0; c < headers.length; c++) {
      var v = r[c];
      if (v instanceof Date) v = isNaN(v.getTime()) ? '' : v.toISOString();
      if (jsonCols.indexOf(headers[c]) >= 0) {
        try { v = v === '' ? null : JSON.parse(v); } catch (e) { v = null; }
      }
      o[headers[c]] = v;
    }
    rows.push(o);
  }
  _DB[name] = { sheet: sheet, headers: headers, rows: rows };
  return _DB[name];
}

function db_cell_(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'object') return JSON.stringify(v);
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  if (typeof v === 'string' && /^[=+\-@]/.test(v) && !/^-?\d/.test(v)) return "'" + v; // cegah formula injection
  return v;
}

function db_clean_(o) {
  if (!o) return o;
  var c = {};
  for (var k in o) if (k !== '__row') c[k] = o[k];
  return c;
}

/** Semua baris (opsional difilter). Mengembalikan salinan tanpa __row. */
function dbAll(name, filterFn) {
  var rows = db_table_(name).rows;
  var out = [];
  for (var i = 0; i < rows.length; i++) if (!filterFn || filterFn(rows[i])) out.push(db_clean_(rows[i]));
  return out;
}

function dbWhere(name, match) {
  return dbAll(name, function (r) {
    for (var k in match) if (String(r[k]) !== String(match[k])) return false;
    return true;
  });
}

function dbFirst(name, match) { return dbWhere(name, match)[0] || null; }

function dbFind(name, id) {
  if (!id) return null;
  var pk = db_pk_(name);
  var rows = db_table_(name).rows;
  for (var i = 0; i < rows.length; i++) if (String(rows[i][pk]) === String(id)) return db_clean_(rows[i]);
  return null;
}

function dbGet(name, id, label) {
  var r = dbFind(name, id);
  if (!r) fail((label || 'Data') + ' tidak ditemukan', 404);
  return r;
}

function dbInsert(name, obj) {
  var t = db_table_(name);
  var pk = db_pk_(name);
  var o = {};
  for (var k in obj) o[k] = obj[k];
  if (pk === 'id' && !o.id) o.id = (SHARD() ? SHARD() + '-' : '') + uid(name.slice(0, 2).toUpperCase());
  if (t.headers.indexOf('createdAt') >= 0 && !o.createdAt) o.createdAt = nowIso();
  var row = t.headers.map(function (h) { return db_cell_(o[h]); });
  t.sheet.appendRow(row);
  o.__row = t.sheet.getLastRow();
  t.rows.push(o);
  return db_clean_(o);
}

function dbUpdate(name, id, patch) {
  var t = db_table_(name);
  var pk = db_pk_(name);
  var target = null;
  for (var i = 0; i < t.rows.length; i++) if (String(t.rows[i][pk]) === String(id)) { target = t.rows[i]; break; }
  if (!target) fail('Data tidak ditemukan untuk diperbarui', 404);
  for (var k in patch) if (k !== pk && k !== '__row' && t.headers.indexOf(k) >= 0) target[k] = patch[k];
  var row = t.headers.map(function (h) { return db_cell_(target[h]); });
  t.sheet.getRange(target.__row, 1, 1, t.headers.length).setValues([row]);
  return db_clean_(target);
}

function dbDelete(name, id) {
  var t = db_table_(name);
  var pk = db_pk_(name);
  for (var i = 0; i < t.rows.length; i++) {
    if (String(t.rows[i][pk]) === String(id)) {
      t.sheet.deleteRow(t.rows[i].__row);
      delete _DB[name]; // nomor baris bergeser, muat ulang
      return true;
    }
  }
  return false;
}

/** Urutkan terbaru dulu berdasarkan createdAt. */
function newest(rows, field) {
  field = field || 'createdAt';
  return rows.sort(function (a, b) { return String(b[field]).localeCompare(String(a[field])); });
}

function paginate(rows, data) {
  var limit = Math.min(num(data && data.limit, 50) || 50, 200);
  var offset = num(data && data.offset, 0);
  return { items: rows.slice(offset, offset + limit), total: rows.length, offset: offset, limit: limit };
}
