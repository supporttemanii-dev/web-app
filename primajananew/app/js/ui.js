/** ui.js — helper tampilan kecil tanpa framework. */

/** h('div', { class: 'card', onclick }, child, ...) → elemen DOM. Teks selalu di-escape. */
export function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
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
    el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}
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
    h('div', { class: 'pj-modal-head' }, h('h3', { text: title }), h('button', { class: 'btn btn-ghost btn-sm', 'aria-label': 'Tutup', onclick: () => close(), text: '✕' })),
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

export function empty(title, desc, action) {
  return h('div', { class: 'pj-empty' }, h('div', { class: 'pj-empty-icon', 'aria-hidden': 'true', text: '◌' }), h('h3', { text: title }), desc ? h('p', { class: 'muted', text: desc }) : null, action || null);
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

/** Baca file input → { name, mime, b64 } */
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
