/* PawCare — pendaftaran akun (pemilik/mitra), kelengkapan legal mitra, dan peninjauan admin per dokumen. */
(function () {
  const { esc, icon, api, $, $$, route } = PC;

  PC.storePartner = pt => { const c = Object.assign({}, pt); delete c.legalData; delete c.verification; PC.state.user.partner = c; PC.LS.set('user', PC.state.user); };
  const STEPS = [['profil', 'Profil'], ['identitas', 'Identitas'], ['legal', 'Izin & sertifikat'], ['keuangan', 'Keuangan'], ['kirim', 'Kirim']];
  let REQ = null;
  PC.partnerReqs = async () => REQ || (REQ = await api('public.partnerRequirements', {}, { silent: true }));

  const reqsFor = (types, form) => REQ.requirements.filter(r => (r.when !== 'badan' || form === 'badan') && (!r.types || r.types.some(t => types.indexOf(t) >= 0)));
  const basisChip = key => { const b = REQ.basis[key]; return b ? `<button type="button" class="basis" data-basis="${key}">${esc(b.title)}</button>` : ''; };
  const bindBasis = root => $$('[data-basis]', root).forEach(b => b.onclick = () => { const x = REQ.basis[b.dataset.basis]; PC.modal(x.title, `<p>${esc(x.text)}</p><p class="tiny muted mt2">${esc(REQ.disclaimer)}</p>`); });

  /* ------------------------------ Daftar akun ------------------------------ */
  route('/register', async (p, q) => {
    await PC.partnerReqs();
    let role = q.partner === '1' ? 'partner' : 'owner';
    let types = [];
    const draw = () => {
      PC.render({
        title: 'Daftar akun', back: '#/login', noNav: true, html: `<div class="page"><form id="f" class="card">
        <div class="step"><i>1</i>Daftar sebagai</div>
        <div class="grid2 rolepick">
          <label class="choice ${role === 'owner' ? 'on' : ''}"><input type="radio" name="role" value="owner" ${role === 'owner' ? 'checked' : ''}>${icon('paw', 26)}<b>Pemilik hewan</b><span class="tiny muted">Rekam medis, kartu ID hewan, chat dokter, booking</span></label>
          <label class="choice ${role === 'partner' ? 'on' : ''}"><input type="radio" name="role" value="partner" ${role === 'partner' ? 'checked' : ''}>${icon('store', 26)}<b>Mitra layanan</b><span class="tiny muted">Dokter hewan, klinik, groomer, pet shop, obat hewan, lab</span></label>
        </div>
        ${role === 'partner' ? `<div class="step"><i>2</i>Jenis layanan <span class="tiny muted">(boleh lebih dari satu)</span></div>
          <div class="typepick">${Object.entries(REQ.types).map(([k, t]) => `<label class="choice sm ${types.indexOf(k) >= 0 ? 'on' : ''}"><input type="checkbox" name="pt" value="${k}" ${types.indexOf(k) >= 0 ? 'checked' : ''}>${icon(t.icon, 20)}<span><b class="small">${esc(t.short)}</b><span class="tiny muted" style="display:block">${esc(t.label)}${t.kbli ? ' · KBLI ' + esc(t.kbli) : ''}</span></span></label>`).join('')}</div>
          <div class="notice info mt"><div class="small">Setelah akun dibuat, kamu akan mengisi data legal sesuai jenis layanan (SIP DRH, NIB/OSS, izin obat hewan, dll.), foto profil, dan rekening pencairan. Mitra tampil di aplikasi setelah admin memverifikasi setiap dokumen.</div></div>` : ''}
        <div class="step"><i>${role === 'partner' ? 3 : 2}</i>Data akun</div>
        ${PC.fields([
          role === 'partner' ? { name: 'businessName', label: 'Nama praktik / usaha (tampil di aplikasi)', required: true, placeholder: 'mis. Praktik drh. Ayu · Klinik Hewan Sehat' } : null,
          { name: 'name', label: role === 'partner' ? 'Nama penanggung jawab (sesuai KTP)' : 'Nama lengkap', required: true },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'phone', label: 'No. HP (WhatsApp)', type: 'tel', required: true, placeholder: '08…' },
          PC.multi ? { name: 'shard', label: role === 'partner' ? 'Kota praktik' : 'Kota tempat tinggal', type: 'select', required: true, options: PC.state.shards.map(s => [s.code, s.city]), value: PC.browseShard() } : { name: 'city', label: role === 'partner' ? 'Kabupaten/kota praktik' : 'Kabupaten/kota', value: PC.cfg.DEFAULT_CITY },
          { name: 'password', label: 'Password (min. 8 karakter)', type: 'password', required: true },
          role === 'owner' ? { name: 'referralCode', label: 'Kode undangan (opsional)' } : null
        ])}
        <label class="check"><input type="checkbox" required><span class="small">Saya menyetujui Syarat & Ketentuan serta Kebijakan Privasi, termasuk pemrosesan data pribadi sesuai UU 27/2022 tentang Pelindungan Data Pribadi.</span></label>
        <button class="btn block">${role === 'partner' ? 'Buat akun & lanjut isi data mitra' : 'Daftar'}</button></form></div>`
      });
      $$('[name=role]').forEach(r => r.onchange = () => { keep(); role = r.value; draw(); });
      $$('[name=pt]').forEach(c => c.onchange = () => { c.closest('.choice').classList.toggle('on', c.checked); types = $$('[name=pt]:checked').map(x => x.value); });
      Object.keys(saved).forEach(k => { const el = $(`#f [name="${k}"]`); if (el && el.type !== 'checkbox' && el.type !== 'radio') el.value = saved[k]; });
      $('#f').onsubmit = e => {
        e.preventDefault();
        PC.busy($('#f .btn'), async () => {
          const d = await PC.readForm($('#f'));
          delete d.role; delete d.pt;
          if (role === 'partner') { if (!types.length) return PC.toast('Pilih minimal satu jenis layanan', 'bad'); d.partnerTypes = types; }
          if (PC.multi) { d.city = PC.shardCity(d.shard); PC.setBrowseShard(d.shard); }
          const res = await api('auth.register', d, { shard: d.shard });
          if (role === 'partner') { PC.setSession(res.token, res.user); location.hash = '#/p/onboarding'; } else PC.afterAuth(res);
        });
      };
    };
    const saved = {};
    const keep = () => $$('#f input, #f select').forEach(el => { if (el.name && el.type !== 'checkbox' && el.type !== 'radio' && el.type !== 'password') saved[el.name] = el.value; });
    draw();
  }, { auth: false });

  /* -------------------------- Onboarding mitra -------------------------- */
  route('/p/onboarding', async (p, q) => {
    PC.render({ title: 'Data mitra & legalitas', back: '#/p/home', nav: 'pmenu', html: `<div class="page" id="ob">${PC.skeleton(4)}</div>` });
    let r = await api('partners.onboarding');
    REQ = r.requirements;
    let partner = r.partner, st = r.status;
    let data = Object.assign({}, partner.legalData || {});
    let types = PC.ptypes(partner);
    let step = q.s || (st.status === 'revision' ? (st.items.find(i => i.review === 'revise') || {}).step : '') || 'profil';
    const locked = ['submitted', 'verified'].indexOf(st.status) >= 0;
    const review = k => (partner.verification || {})[k] || {};

    const statusBox = () => {
      const s = st.status;
      if (s === 'verified') return `<div class="notice ok mb">${icon('check', 18)}<div><b>Akun terverifikasi</b><p class="small mt">Data legal telah diperiksa admin. Untuk mengubah data (mis. SIP baru), hubungi admin agar diverifikasi ulang.</p></div></div>`;
      if (s === 'submitted') return `<div class="notice info mb">${icon('shield', 18)}<div><b>Sedang ditinjau admin</b><p class="small mt">Biasanya 1–3 hari kerja. Kamu akan menerima notifikasi bila ada dokumen yang perlu diperbaiki.</p></div></div>`;
      if (s === 'revision') return `<div class="notice bad mb">${icon('siren', 18)}<div><b>Perlu perbaikan</b><p class="small mt">Periksa item bertanda merah, perbaiki, lalu kirim ulang.</p></div></div>`;
      if (s === 'rejected') return `<div class="notice bad mb"><div><b>Pendaftaran ditolak</b><p class="small mt">Lihat catatan admin di notifikasi. Kamu dapat memperbaiki data lalu mengirim ulang.</p></div></div>`;
      return `<div class="notice mb">${icon('shield', 18)}<div><b>Lengkapi data agar akun diverifikasi</b><p class="small mt">Syarat disusun dari peraturan perizinan & kesehatan hewan yang berlaku. Ketuk label peraturan untuk melihat dasarnya.</p></div></div>`;
    };

    const fieldHtml = r0 => {
      const v = r0.key === 'photo' ? partner.photo : data[r0.key];
      const rv = review(r0.key);
      const note = rv.status === 'revise' ? `<div class="fieldnote bad">${icon('siren', 14)} ${esc(rv.note || 'Perlu diperbaiki')}</div>` : rv.status === 'ok' ? `<div class="fieldnote ok">${icon('check', 14)} Sesuai</div>` : '';
      const head = `<span>${esc(r0.label)}${r0.required ? ' *' : ' <span class="tiny muted">(opsional)</span>'} ${basisChip(r0.basis)}</span>`;
      const dis = locked ? 'disabled' : '';
      let input;
      if (r0.type === 'select') input = `<select class="input" data-k="${r0.key}" ${dis}><option value="">Pilih…</option>${r0.options.map(o => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}" ${String(v || '') === String(val) ? 'selected' : ''}>${esc(lab)}</option>`; }).join('')}</select>`;
      else if (r0.type === 'check') return `<label class="check legalcheck ${rv.status === 'revise' ? 'bad' : ''}"><input type="checkbox" data-k="${r0.key}" ${v === true || v === 'true' ? 'checked' : ''} ${dis}><span class="small">${esc(r0.label)} ${basisChip(r0.basis)}</span></label>${note}`;
      else if (r0.type === 'file' || r0.type === 'image') {
        const isPhoto = r0.key === 'photo';
        input = `<div class="upl ${v ? 'done' : ''}">${isPhoto ? `<div class="pphoto">${v ? `<img src="${esc(v)}" alt="">` : icon('user', 34)}</div>` : `<span class="upl-ic">${icon(v ? 'check' : 'file', 20)}</span>`}
          <div class="grow"><b class="small">${v ? (isPhoto ? 'Foto terpasang' : 'Dokumen terunggah') : 'Belum diunggah'}</b><p class="tiny muted">${r0.type === 'image' ? 'Foto JPG/PNG' : 'Foto atau PDF'} · maks 5 MB${isPhoto ? ' · tampil publik' : ' · hanya dilihat admin'}</p></div>
          ${locked ? '' : `<label class="btn sm line">${v ? 'Ganti' : 'Unggah'}<input type="file" hidden data-up="${r0.key}" accept="${r0.type === 'image' ? 'image/*' : 'image/*,application/pdf'}" ${isPhoto ? 'capture="user"' : ''}></label>`}</div>`;
      } else {
        const attrs = r0.type === 'digits' ? `inputmode="numeric" maxlength="${r0.len || r0.max || 20}" ${r0.len ? `placeholder="${r0.len} digit"` : ''}` : '';
        input = `<input class="input" type="${r0.type === 'date' ? 'date' : 'text'}" data-k="${r0.key}" value="${esc(v || '')}" ${attrs} ${dis}>`;
      }
      return `<label class="field ${rv.status === 'revise' ? 'bad' : ''}">${head}${input}${r0.help ? `<small class="muted tiny">${esc(r0.help)}</small>` : ''}</label>${note}`;
    };

    const collect = () => {
      $$('#ob [data-k]').forEach(el => { data[el.dataset.k] = el.type === 'checkbox' ? el.checked : el.value.trim(); });
      $$('#ob [data-pf]').forEach(el => { partner[el.dataset.pf] = el.type === 'checkbox' ? el.checked : el.value; });
    };

    const save = async (silent) => {
      collect();
      const profile = {};
      ['name', 'address', 'city', 'phone', 'bio', 'specialties', 'species'].forEach(k => { if (partner[k] !== undefined) profile[k] = partner[k]; });
      const res = await api('partners.saveOnboarding', Object.assign({ fields: data, types, photo: partner.photo }, profile), { silent });
      partner = res.partner; st = res.status; data = Object.assign({}, partner.legalData || {});
      PC.storePartner(partner);
    };

    const draw = () => {
      const items = reqsFor(types, data.businessForm).filter(x => x.step === step);
      const idx = STEPS.findIndex(s => s[0] === step);
      const stepDone = s => reqsFor(types, data.businessForm).filter(x => x.step === s && x.required).every(x => { const it = st.items.find(i => i.key === x.key); return it && it.filled; });
      const bases = [...new Set(items.map(x => x.basis))];
      let body = '';
      if (step === 'profil') {
        body = `${locked ? '' : `<label class="field"><span>Jenis layanan * <span class="tiny muted">(boleh lebih dari satu; syarat menyesuaikan)</span></span></label>
          <div class="typepick mb">${Object.entries(REQ.types).map(([k, t]) => `<label class="choice sm ${types.indexOf(k) >= 0 ? 'on' : ''}"><input type="checkbox" name="pt" value="${k}" ${types.indexOf(k) >= 0 ? 'checked' : ''}>${icon(t.icon, 18)}<span><b class="small">${esc(t.short)}</b>${t.kbli ? `<span class="tiny muted" style="display:block">KBLI ${esc(t.kbli)}</span>` : ''}</span></label>`).join('')}</div>`}
          ${items.map(fieldHtml).join('')}
          <h3 class="mt2 mb">Info publik</h3>
          <label class="field"><span>Nama praktik / usaha *</span><input class="input" data-pf="name" value="${esc(partner.name || '')}" ${locked ? 'disabled' : ''}></label>
          <label class="field"><span>Kabupaten/kota *</span><select class="input" data-pf="city" ${locked ? 'disabled' : ''}>${(PC.regions() || [partner.city]).map(c => `<option ${c === partner.city ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
          <label class="field"><span>Alamat lengkap tempat usaha/praktik *</span><textarea class="input" data-pf="address" ${locked ? 'disabled' : ''}>${esc(partner.address || '')}</textarea></label>
          <label class="field"><span>Deskripsi singkat</span><textarea class="input" data-pf="bio" placeholder="Pengalaman, fasilitas, jam praktik" ${locked ? 'disabled' : ''}>${esc(partner.bio || '')}</textarea></label>`;
      } else if (step === 'kirim') {
        const all = st.items;
        const miss = all.filter(i => i.required && !i.filled);
        body = `<div class="card flat mb"><h3 class="mb">Ringkasan kelengkapan</h3>${STEPS.slice(0, 4).map(([s, lab]) => { const its = all.filter(i => i.step === s); return its.length ? `<div class="sumrow"><b class="small">${lab}</b>${its.map(i => `<a class="sumitem ${i.filled ? 'ok' : i.required ? 'bad' : ''}" href="#/p/onboarding?s=${s}">${icon(i.filled ? 'check' : i.required ? 'siren' : 'file', 14)} ${esc(i.label)}${i.error && i.error !== 'wajib diisi' ? ' — ' + esc(i.error) : ''}</a>`).join('')}</div>` : ''; }).join('')}</div>
          ${items.map(fieldHtml).join('')}
          <p class="tiny muted mt">${esc(REQ.disclaimer)}</p>
          ${locked ? '' : `<button class="btn block mt" id="submit" ${miss.length ? '' : ''}>${icon('shield', 18)} Kirim untuk verifikasi</button>${miss.length ? `<p class="tiny center mt" style="color:var(--bad)">${miss.length} syarat wajib belum lengkap</p>` : ''}`}`;
      } else {
        body = items.map(fieldHtml).join('') || '<p class="muted small">Tidak ada syarat tambahan untuk jenis layanan ini.</p>';
      }
      $('#ob').innerHTML = `${statusBox()}
        <div class="stepper">${STEPS.map(([s, lab], i) => `<a href="#/p/onboarding?s=${s}" class="${s === step ? 'on' : ''} ${i < 4 && stepDone(s) ? 'done' : ''}"><i>${i < 4 && stepDone(s) ? '✓' : i + 1}</i><span>${lab}</span></a>`).join('')}</div>
        <div class="card">${body}
          ${bases.length && step !== 'kirim' ? `<div class="legalbox mt2"><b class="tiny">Dasar hukum langkah ini</b>${bases.map(b => `<p class="tiny mt"><b>${esc(REQ.basis[b].title)}</b> — ${esc(REQ.basis[b].text)}</p>`).join('')}</div>` : ''}
          ${!locked && step !== 'kirim' ? `<div class="grid2 mt2">${idx > 0 ? `<button class="btn line" id="prev">Kembali</button>` : '<span></span>'}<button class="btn" id="next">Simpan & lanjut</button></div>` : ''}
        </div>`;
      bindBasis($('#ob'));
      $$('[name=pt]').forEach(c => c.onchange = () => { types = $$('[name=pt]:checked').map(x => x.value); c.closest('.choice').classList.toggle('on', c.checked); });
      $$('[data-k=businessForm]').forEach(el => el.onchange = () => { collect(); draw(); });
      $$('[data-up]').forEach(inp => inp.onchange = async () => {
        const f = inp.files[0]; if (!f) return;
        const key = inp.dataset.up, isPhoto = key === 'photo';
        const lbl = inp.closest('label'); lbl.classList.add('disabled'); lbl.firstChild.textContent = 'Mengunggah…';
        try {
          collect();
          const up = await PC.upload(f, !isPhoto, 'partner', partner.id);
          if (isPhoto) partner.photo = up.url; else data[key] = up.id;
          await save(true); draw(); PC.toast('Terunggah', 'ok');
        } catch (e) { lbl.classList.remove('disabled'); lbl.firstChild.textContent = 'Unggah'; }
      });
      if ($('#prev')) $('#prev').onclick = () => { collect(); location.hash = '#/p/onboarding?s=' + STEPS[idx - 1][0]; };
      if ($('#next')) $('#next').onclick = e => PC.busy(e.target, async () => {
        if (step === 'profil' && !types.length) return PC.toast('Pilih minimal satu jenis layanan', 'bad');
        await save(); PC.toast('Tersimpan', 'ok');
        location.hash = '#/p/onboarding?s=' + STEPS[idx + 1][0];
      });
      if ($('#submit')) $('#submit').onclick = e => PC.busy(e.target, async () => {
        await save(true);
        const res = await api('partners.submitOnboarding');
        partner = res.partner; st = res.status;
        PC.storePartner(partner);
        PC.modal('Data terkirim', `<p>Terima kasih! Admin akan memeriksa setiap dokumen (biasanya 1–3 hari kerja). Sambil menunggu, kamu bisa menyiapkan layanan & jadwal.</p><a class="btn block mt2" href="#/p/services">Atur layanan</a>`);
        location.hash = '#/p/onboarding?s=kirim';
      });
    };
    draw();
  }, { role: ['partner'] });

  /* --------------------------- Admin: tinjau mitra --------------------------- */
  route('/admin/partners/:id', async (p) => {
    PC.render({ title: 'Tinjau mitra', back: '#/admin/partners', nav: 'apartners', html: `<div class="page" id="ar">${PC.skeleton(4)}</div>` });
    const r = await api('admin.partnerDetail', { id: p.id });
    REQ = r.requirements;
    const pt = r.partner, data = pt.legalData || {}, ver = pt.verification || {};
    const valueOf = it => {
      const rq = REQ.requirements.find(x => x.key === it.key) || {};
      const v = it.key === 'photo' ? pt.photo : data[it.key];
      if (!it.filled) return '<span class="tiny" style="color:var(--bad)">belum diisi</span>';
      if (it.key === 'photo') return `<img src="${esc(v)}" class="avatar lg" alt="">`;
      if (rq.type === 'file' || rq.type === 'image') return v === 'DEMO' || /^FILE-/.test(v) ? '<span class="tiny muted">dokumen contoh (demo)</span>' : `<button class="btn sm line" data-file="${esc(v)}">${icon('file', 14)} Lihat</button>`;
      if (rq.type === 'check') return '<span class="badge ok">Disetujui</span>';
      if (rq.type === 'select') { const o = (rq.options || []).find(o => (Array.isArray(o) ? o[0] : o) === v); return esc(Array.isArray(o) ? o[1] : v); }
      return `<b class="mono">${esc(v)}</b>`;
    };
    $('#ar').innerHTML = `<div class="card row">${PC.avatar(pt.name, pt.photo, 'lg')}<div class="grow"><h2>${esc(pt.name)}</h2><p class="small muted">${esc(PC.ptypeLabel(pt))} · ${esc(pt.city || '')}</p><p class="tiny muted">${esc(r.user.name)} · ${esc(r.user.email)} · ${esc(r.user.phone || '')}</p></div>${PC.badge(pt.onboardingStatus || 'draft')}</div>
      <div class="notice info mt"><div class="small">Cocokkan setiap dokumen dengan data yang diketik. Cek SIP DRH ke Dinas/DPMPTSP penerbit, NIB di <b>oss.go.id</b>, dan pastikan nama rekening sama dengan nama legal. Tandai <b>Sesuai</b> atau <b>Perbaiki</b> + catatan.</div></div>
      <form id="rv">${STEPS.slice(0, 5).map(([s, lab]) => { const its = r.status.items.filter(i => i.step === s); return its.length ? `<div class="section"><div class="section-head"><h3>${lab}</h3></div><div class="card">${its.map(it => { const v0 = ver[it.key] || {}; return `<div class="revrow"><div class="grow"><p class="small">${esc(it.label)}${it.required ? '' : ' <span class="tiny muted">(opsional)</span>'}</p><div class="mt">${valueOf(it)}</div>${it.error && it.filled === false && it.error !== 'wajib diisi' ? `<p class="tiny" style="color:var(--bad)">${esc(it.error)}</p>` : ''}</div>
        <div class="revctl"><div class="seg"><label><input type="radio" name="s_${it.key}" value="ok" ${v0.status === 'ok' ? 'checked' : ''}><span>Sesuai</span></label><label><input type="radio" name="s_${it.key}" value="revise" ${v0.status === 'revise' ? 'checked' : ''}><span>Perbaiki</span></label></div><input class="input sm" name="n_${it.key}" placeholder="Catatan" value="${esc(v0.note || '')}"></div></div>`; }).join('')}</div></div>` : ''; }).join('')}
      <div class="card mt">${PC.fields([{ name: 'commissionRate', label: 'Komisi khusus (0–1, kosong = default kategori)', type: 'number', step: '0.01', value: pt.commissionRate }, { name: 'note', label: 'Catatan untuk mitra', type: 'textarea' }])}
        <button type="button" class="btn line block" id="allok">Tandai semua yang terisi: Sesuai</button>
        <div class="grid3 mt"><button type="button" class="btn" data-d="verify">${icon('check', 16)} Verifikasi</button><button type="button" class="btn ghost" data-d="revision">Minta perbaikan</button><button type="button" class="btn danger" data-d="reject">Tolak</button></div></div></form>`;
    $$('[data-file]').forEach(b => b.onclick = () => PC.openFile(b.dataset.file));
    $('#allok').onclick = () => r.status.items.filter(i => i.filled).forEach(i => { const x = $(`[name="s_${i.key}"][value=ok]`); if (x) x.checked = true; });
    $$('[data-d]').forEach(b => b.onclick = () => PC.busy(b, async () => {
      const items = {};
      r.status.items.forEach(i => { const s = $(`[name="s_${i.key}"]:checked`); if (s) items[i.key] = { status: s.value, note: $(`[name="n_${i.key}"]`).value }; });
      const f = $('#rv');
      if (b.dataset.d !== 'verify' && !f.note.value && !Object.values(items).some(x => x.status === 'revise')) return PC.toast('Tulis catatan atau tandai item yang perlu diperbaiki', 'bad');
      await api('admin.reviewPartner', { id: pt.id, decision: b.dataset.d, items, note: f.note.value, commissionRate: f.commissionRate.value });
      PC.toast('Tersimpan', 'ok'); location.hash = '#/admin/partners';
    }));
  }, { role: ['admin'] });
})();
