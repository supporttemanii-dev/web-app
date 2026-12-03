/** ui.js: helper tampilan kecil tanpa framework, termasuk set ikon garis. */

/** h('div', { class: 'card', onclick }, child, ...) menghasilkan elemen DOM. Teks selalu di-escape. */
export function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') { if (typeof v === 'string' && v.indexOf(SEP) >= 0) { if (/^(OPTION|TEXTAREA|TITLE)$/.test(el.tagName)) el.textContent = v.split(SEP).join(', '); else el.appendChild(meta(v.split(SEP))); } else el.textContent = v; }
      else if (k === 'html') el.innerHTML = v;   // hanya untuk HTML yang dibuat sendiri, bukan input pengguna
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  append(el, children);
  return el;
}
function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    if (c instanceof Node) el.appendChild(c);
    else if (String(c).indexOf(SEP) >= 0) el.appendChild(meta(String(c).split(SEP)));
    else el.appendChild(document.createTextNode(String(c)));
  }
}

/* Pemisah data: teks "a · b" dari server ditampilkan sebagai deret metadata rapi (tanpa karakter titik tengah). */
const SEP = ' \u00b7 ';
export function meta(parts) {
  const wrap = document.createElement('span');
  wrap.className = 'meta';
  parts.map(p => String(p == null ? '' : p).trim()).filter(Boolean).forEach(p => { const s = document.createElement('span'); s.textContent = p; wrap.appendChild(s); });
  return wrap;
}

/* ---------------- Ikon garis (24×24, stroke) ---------------- */
const ICONS = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1z',
  briefcase: 'M3 8h18v12H3zM8.5 8V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V8M3 13h18',
  message: 'M4 5h16v11H9l-5 4z M8 9.5h8 M8 12.5h5',
  clipboard: 'M9 4h6v3H9z M7 5.5H5.5V21h13V5.5H17 M8.5 13l2.5 2.5 4.5-5',
  book: 'M4 4.5h6a2 2 0 0 1 2 2V20a1.5 1.5 0 0 0-1.5-1.5H4z M20 4.5h-6a2 2 0 0 0-2 2V20a1.5 1.5 0 0 1 1.5-1.5H20z',
  chart: 'M4 20h16 M7 17v-6 M12 17V7 M17 17v-9',
  layers: 'M12 3 3 8l9 5 9-5z M3 13l9 5 9-5 M3 17.5l9 5 9-5',
  cap: 'M2.5 9 12 4.5 21.5 9 12 13.5z M6 11v4.5c1.5 1.5 3.7 2.5 6 2.5s4.5-1 6-2.5V11 M21.5 9v5',
  pencil: 'M4 20h4L19 9l-4-4L4 16z M13.5 6.5l4 4',
  landmark: 'M3 9.5 12 4l9 5.5 M5 10v8 M9.5 10v8 M14.5 10v8 M19 10v8 M3 20.5h18',
  file: 'M6 3h8l4 4v14H6z M14 3v4h4 M9 12h6 M9 16h6',
  lock: 'M6 11h12v10H6z M8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  check: 'M5 12.5 10 17.5 19.5 7',
  checkCircle: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M8 12.5l2.7 2.7L16.5 9.5',
  x: 'M6 6l12 12 M18 6 6 18',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  external: 'M14 4h6v6 M20 4l-9 9 M18 14v6H4V6h6',
  calendar: 'M4 6h16v15H4z M4 10h16 M8.5 3.5v4 M15.5 3.5v4',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4.5 21a7.5 7.5 0 0 1 15 0',
  list: 'M9 6h11 M9 12h11 M9 18h11 M4.5 6h.01 M4.5 12h.01 M4.5 18h.01',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7.5V12l3 2',
  alert: 'M12 3.5 2.5 20h19z M12 10v4.5 M12 17.5h.01',
  play: 'M8 5v14l11-7z',
  quiz: 'M5 4h14v16H5z M8.5 9h7 M8.5 13h7 M8.5 17h4',
  sparkle: 'M12 3v4 M12 17v4 M3 12h4 M17 12h4 M6 6l2.5 2.5 M15.5 15.5 18 18 M18 6l-2.5 2.5 M8.5 15.5 6 18',
  bag: 'M4.5 7.5h15l-1.2 12.5H5.7z M9 7.5V6a3 3 0 0 1 6 0v1.5',
  grid: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
  bell: 'M6 9a6 6 0 0 1 12 0c0 6 2.5 8 2.5 8h-17S6 15 6 9z M10 20.5a2 2 0 0 0 4 0',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M20 20l-4-4',
  receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6',
  shield: 'M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6z M9 12l2 2 4-4',
  gift: 'M4 9h16v4H4z M5.5 13v8h13v-8 M12 9v12 M12 9c-1.5-4-5.5-4-5.5-1.5S10 9 12 9zm0 0c1.5-4 5.5-4 5.5-1.5S14 9 12 9z',
  download: 'M12 4v11 M7.5 10.5 12 15l4.5-4.5 M4.5 19.5h15',
  upload: 'M12 15V4 M7.5 8.5 12 4l4.5 4.5 M4.5 19.5h15',
  plus: 'M12 5v14 M5 12h14',
  flag: 'M5 21V4 M5 4.5h11l-2 4 2 4H5'
};
export function icon(name, size = 20, cls = '') {
  const ns = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(ns, 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', size); s.setAttribute('height', size);
  s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '1.8');
  s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true');
  s.setAttribute('class', 'ico' + (cls ? ' ' + cls : ''));
  const p = document.createElementNS(ns, 'path'); p.setAttribute('d', ICONS[name] || ICONS.file); s.appendChild(p);
  return s;
}
export function iconHtml(name, size = 22) {
  return '<svg class="ico" viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (ICONS[name] || ICONS.file) + '"/></svg>';
}
/** Tautan kembali dengan ikon panah. */
export function backLink(href, label) { return h('a', { class: 'back', href }, icon('left', 16), label); }
export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];

export function toast(msg, kind = 'info') {
  let root = $('.toast-root');
  if (!root) { root = h('div', { class: 'toast-root', role: 'status', 'aria-live': 'polite' }); document.body.appendChild(root); }
  const t = h('div', { class: 'toast toast-' + kind, text: msg });
  root.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, kind === 'error' ? 6000 : 3500);
}

/** Dialog modal. content: Node. Mengembalikan { close, el }. */
export function modal(title, content, { wide = false, onClose } = {}) {
  const dlg = h('dialog', { class: 'pj-modal' + (wide ? ' wide' : '') },
    h('div', { class: 'pj-modal-head' }, h('h3', { text: title }), h('button', { class: 'icon-close', 'aria-label': 'Tutup', onclick: () => close() }, icon('x', 18))),
    h('div', { class: 'pj-modal-body' }, content));
  document.body.appendChild(dlg);
  function close() { dlg.close(); dlg.remove(); onClose && onClose(); }
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dlg.showModal();
  return { close, el: dlg };
}

export function confirmBox(title, message, okText = 'Ya, lanjutkan') {
  return new Promise(resolve => {
    const m = modal(title, h('div', { class: 'stack' }, h('p', { text: message }),
      h('div', { class: 'row', style: { justifyContent: 'flex-end' } },
        h('button', { class: 'btn btn-secondary', text: 'Batal', onclick: () => { m.close(); resolve(false); } }),
        h('button', { class: 'btn btn-primary', text: okText, onclick: () => { m.close(); resolve(true); } }))), { onClose: () => resolve(false) });
  });
}

export function promptBox(title, label, { value = '', type = 'text', placeholder = '' } = {}) {
  return new Promise(resolve => {
    const input = h('input', { class: 'input', type, value, placeholder });
    const m = modal(title, h('form', { class: 'stack', onsubmit: e => { e.preventDefault(); m.close(); resolve(input.value); } },
      h('div', { class: 'field' }, h('label', { text: label }), input),
      h('div', { class: 'row', style: { justifyContent: 'flex-end' } },
        h('button', { type: 'button', class: 'btn btn-secondary', text: 'Batal', onclick: () => { m.close(); resolve(null); } }),
        h('button', { class: 'btn btn-primary', text: 'Simpan' }))), { onClose: () => resolve(null) });
    setTimeout(() => input.focus(), 30);
  });
}

export function loading(text = 'Memuat…') {
  return h('div', { class: 'pj-loading', role: 'status' }, h('span', { class: 'pj-spinner', 'aria-hidden': 'true' }), h('span', { text }));
}

export function empty(title, desc, action, ico) {
  return h('div', { class: 'pj-empty' }, h('div', { class: 'pj-empty-icon' }, icon(ico || 'file', 26)), h('h3', { text: title }), desc ? h('p', { class: 'muted', text: desc }) : null, action || null);
}

export function errorBox(err, retry) {
  return h('div', { class: 'callout callout-warn' }, h('strong', { text: 'Gagal memuat' }), h('p', { text: err.message || String(err) }),
    retry ? h('button', { class: 'btn btn-secondary btn-sm', style: { marginTop: '8px' }, text: 'Coba lagi', onclick: retry }) : null);
}

/** Tombol yang otomatis menampilkan status sibuk selama fn berjalan. */
export function busyButton(btn, fn) {
  return async (...a) => {
    if (btn.disabled) return;
    const txt = btn.textContent;
    btn.disabled = true; btn.textContent = 'Memproses…';
    try { return await fn(...a); } catch (e) { toast(e.message, 'error'); } finally { btn.disabled = false; btn.textContent = txt; }
  };
}

export function field(label, input, hint) {
  return h('div', { class: 'field' }, h('label', { text: label }), input, hint ? h('small', { class: 'muted', text: hint }) : null);
}

export function chip(text, kind = '') { return h('span', { class: 'chip' + (kind ? ' chip-' + kind : ''), text }); }

/** Baca file input menjadi { name, mime, b64 } */
export function readFile(file, maxMb = 10) {
  return new Promise((resolve, reject) => {
    if (file.size > maxMb * 1024 * 1024) return reject(new Error('Ukuran file maksimal ' + maxMb + ' MB.'));
    const r = new FileReader();
    r.onload = () => resolve({ name: file.name, mime: file.type || 'application/octet-stream', b64: String(r.result).split(',')[1] });
    r.onerror = () => reject(new Error('Gagal membaca file.'));
    r.readAsDataURL(file);
  });
}

/** Grafik batang SVG satu seri (tanpa pustaka). Tooltip lewat <title> dan elemen hover. */
export function barChart(points, { height = 180, format = v => v, label = 'Nilai' } = {}) {
  const w = Math.max(320, points.length * 28);
  const max = Math.max(1, ...points.map(p => p.value));
  const pad = { l: 8, r: 8, t: 12, b: 26 };
  const ih = height - pad.t - pad.b;
  const bw = Math.max(6, Math.min(28, (w - pad.l - pad.r) / Math.max(1, points.length) - 6));
  const step = (w - pad.l - pad.r) / Math.max(1, points.length);
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${w} ${height}`); svg.setAttribute('class', 'pj-chart'); svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', label + ': ' + points.map(p => p.label + ' ' + format(p.value)).join(', '));
  for (let i = 0; i <= 3; i++) {
    const y = pad.t + ih - ih * i / 3;
    const line = document.createElementNS(ns, 'line');
    Object.entries({ x1: pad.l, x2: w - pad.r, y1: y, y2: y, class: 'grid' }).forEach(([k, v]) => line.setAttribute(k, v));
    svg.appendChild(line);
  }
  points.forEach((p, i) => {
    const bh = Math.max(p.value > 0 ? 2 : 0, ih * p.value / max);
    const x = pad.l + i * step + (step - bw) / 2;
    const g = document.createElementNS(ns, 'g'); g.setAttribute('class', 'bar');
    const hit = document.createElementNS(ns, 'rect');
    Object.entries({ x: pad.l + i * step, y: pad.t, width: step, height: ih, class: 'hit' }).forEach(([k, v]) => hit.setAttribute(k, v));
    const r = document.createElementNS(ns, 'path');
    const y = pad.t + ih - bh, rr = Math.min(4, bw / 2, bh);
    r.setAttribute('d', bh ? `M${x},${pad.t + ih} V${y + rr} Q${x},${y} ${x + rr},${y} H${x + bw - rr} Q${x + bw},${y} ${x + bw},${y + rr} V${pad.t + ih} Z` : '');
    const t = document.createElementNS(ns, 'title'); t.textContent = p.label + ': ' + format(p.value);
    g.append(hit, r, t);
    if (points.length <= 16 || i % Math.ceil(points.length / 8) === 0) {
      const tx = document.createElementNS(ns, 'text');
      Object.entries({ x: x + bw / 2, y: height - 8, 'text-anchor': 'middle', class: 'axis' }).forEach(([k, v]) => tx.setAttribute(k, v));
      tx.textContent = p.short || p.label; g.appendChild(tx);
    }
    svg.appendChild(g);
  });
  return h('div', { class: 'pj-chart-wrap' }, svg);
}

/** Daftar batang horizontal (peringkat), satu warna. */
export function rankBars(items, format = v => v) {
  const max = Math.max(1, ...items.map(i => i.value));
  return h('div', { class: 'pj-rank' }, items.map(i => h('div', { class: 'pj-rank-row', title: i.label + ': ' + format(i.value) },
    h('div', { class: 'pj-rank-label', text: i.label }),
    h('div', { class: 'pj-rank-track' }, h('div', { class: 'pj-rank-fill', style: { width: Math.max(2, i.value / max * 100) + '%' } })),
    h('div', { class: 'pj-rank-val num', text: format(i.value) }))));
}

/** replaceChildren yang mengabaikan null/false (seperti h()). */
export function fill(el, ...kids) {
  el.replaceChildren(...kids.flat(Infinity).filter(k => k !== null && k !== undefined && k !== false).map(k => k instanceof Node ? k : document.createTextNode(String(k))));
  return el;
}
