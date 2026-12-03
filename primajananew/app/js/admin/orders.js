/** admin/orders.js: Kelola order jasa: beri harga, ubah status, tugaskan, unggah hasil. */
import { api, fmt } from '/assets/pj/pj.js';
import { h, fill, toast, modal, busyButton, field, chip } from '../ui.js';

const KIND = { menunggu_harga: 'warn', menunggu_pembayaran: 'warn', perlu_detail: 'warn', baru: 'primary', dikerjakan: 'primary', revisi: 'accent', selesai: 'ok', dibatalkan: '' };

export async function render(cur, sub, query) {
  const st = { status: '', q: '' };
  const wrap = h('div');
  let staff = [];
  const draw = async () => {
    const [d, b] = await Promise.all([api('adminServiceOrders', st), staff.length ? null : api('adminBoards', { boardId: 'order-jasa' })]);
    if (b) staff = b.staff;
    const filt = h('div', { class: 'filters' }, h('button', { 'aria-pressed': String(!st.status), text: 'Semua', onclick: () => { st.status = ''; draw(); } }),
      Object.entries(d.statuses).map(([k, l]) => h('button', { 'aria-pressed': String(st.status === k), text: l + (d.counts[k] ? ' (' + d.counts[k] + ')' : ''), onclick: () => { st.status = k; draw(); } })));
    fill(wrap, 
      h('div', { class: 'page-head' }, h('div', null, h('p', { class: 'eyebrow', text: 'Operasional' }), h('h1', { text: 'Order jasa' }),
        h('p', { text: 'Order berbayar otomatis masuk papan "Order Jasa". Gunakan halaman ini untuk memberi harga, mengunggah hasil, dan mengubah status.' })),
        h('a', { class: 'btn btn-secondary', href: '#/admin/proyek/order-jasa', text: 'Buka papan kanban' })),
      h('div', { class: 'toolbar' }, h('input', { class: 'input', type: 'search', placeholder: 'Cari ID, email, nama…', value: st.q, onchange: e => { st.q = e.target.value; draw(); } })),
      filt,
      h('div', { class: 'table-wrap' }, h('table', { class: 'table' },
        h('thead', null, h('tr', null, ['Order', 'Klien', 'Deadline', 'Status', 'Nilai'].map((x, i) => h('th', { class: i === 4 ? 'num' : '', text: x })))),
        h('tbody', null, d.orders.map(o => h('tr', { class: 'click', onclick: () => detail(o, staff, draw) },
          h('td', null, h('div', { class: 'code', text: o.orderId }), h('div', { text: o.serviceName })),
          h('td', null, h('div', { text: o.name || '-' }), h('div', { class: 'xsmall muted', text: o.email })),
          h('td', { text: fmt.date(o.deadline) }), h('td', null, chip(o.statusLabel, KIND[o.status])), h('td', { class: 'num', text: o.price ? fmt.rp(o.price) : '-' })))))));
    if (query.id) { const o = d.orders.find(x => x.orderId === query.id); query.id = ''; if (o) detail(o, staff, draw); }
  };
  await draw();
  return wrap;
}

function detail(o, staff, reload) {
  const price = h('input', { class: 'input', type: 'number', min: '1', value: o.price || '' });
  const status = h('select', { class: 'input' }, ['baru', 'dikerjakan', 'revisi', 'selesai', 'dibatalkan', 'menunggu_harga', 'menunggu_pembayaran', 'perlu_detail'].map(s => h('option', { value: s, text: s, selected: s === o.status })));
  const assignee = h('select', { class: 'input' }, h('option', { value: '', text: 'Belum ditugaskan' }), staff.map(s => h('option', { value: s.userId, text: s.name, selected: s.userId === o.assigneeId })));
  const result = h('input', { class: 'input', type: 'url', value: o.resultUrl || '', placeholder: 'https://drive.google.com/… (tautan hasil untuk klien)' });
  const note = h('textarea', { class: 'input', text: o.internalNote || '', placeholder: 'Catatan internal tim (tidak terlihat klien)' });
  const btn = h('button', { class: 'btn btn-primary', text: 'Simpan & beri tahu klien' });
  const quote = ['menunggu_harga', 'menunggu_pembayaran'].includes(o.status);
  const f = h('form', { class: 'stack' },
    h('div', { class: 'form-grid' }, info('Klien', (o.name || '') + ' · ' + o.email), info('WhatsApp', o.whatsapp), info('Dibuat', fmt.dateTime(o.createdAt)), info('Dibayar', o.paidAt ? fmt.dateTime(o.paidAt) : '-')),
    h('div', null, h('div', { class: 'small muted', text: 'Detail kebutuhan' }), h('p', { style: { whiteSpace: 'pre-wrap' }, text: o.details || '(belum diisi)' })),
    o.files.length ? h('div', null, h('div', { class: 'small muted', text: 'Lampiran klien' }), o.files.map(x => h('div', null, h('a', { href: x.url, target: '_blank', rel: 'noopener', text: x.name })))) : null,
    h('div', { class: 'row' }, h('a', { class: 'btn btn-ghost btn-sm', href: 'https://wa.me/' + o.whatsapp + '?text=' + encodeURIComponent('Halo ' + (o.name || '') + ', terkait order ' + o.orderId + ' (' + o.serviceName + ')'), target: '_blank', rel: 'noopener', text: 'Chat WhatsApp klien' }),
      o.cardId ? h('a', { class: 'btn btn-ghost btn-sm', href: '#/admin/proyek/order-jasa', text: 'Lihat kartu' }) : null),
    h('div', { class: 'form-grid' }, quote ? field('Harga (Rp)', price, 'Klien diberi tahu & bisa langsung membayar') : null, !quote ? field('Status', status) : null, field('Penanggung jawab', assignee)),
    field('Tautan hasil', result), field('Catatan internal', note), h('div', null, btn));
  const m = modal(o.orderId + ' · ' + o.serviceName, f, { wide: true });
  f.addEventListener('submit', e => { e.preventDefault(); busyButton(btn, async () => {
    const p = { orderId: o.orderId, assigneeId: assignee.value, internalNote: note.value, resultUrl: result.value };
    if (quote && price.value) p.price = price.value; else if (!quote) p.status = status.value;
    await api('adminUpdateServiceOrder', p);
    toast('Order diperbarui.', 'ok'); m.close(); reload();
  })(); });
}

function info(k, v) { return h('div', null, h('div', { class: 'small muted', text: k }), h('b', { text: v || '-' })); }
