/* PawCare — Kartu ID digital hewan (satu nomor untuk semua layanan), halaman publik, dan pemindai mitra. */
(function () {
  const { esc, icon, api, $, $$, route } = PC;

  const loadScript = src => new Promise((res, rej) => { if (document.querySelector(`script[src="${src}"]`)) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  const qrMatrix = async text => { await loadScript('js/vendor/qrcode.js'); const q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q; };
  const SPECIES_EMOJI = { kucing: '🐈', anjing: '🐕', kelinci: '🐇', burung: '🐦', hamster: '🐹', reptil: '🦎', ikan: '🐟' };
  const sexLabel = s => ({ jantan: 'Jantan', betina: 'Betina' }[String(s || '').toLowerCase()] || s || '-');

  /* ------------------------------ Kartu (HTML) ------------------------------ */
  function cardFront(d) {
    const p = d.pet;
    return `<div class="idc-face idc-front">
      <div class="idc-guilloche"></div>
      <div class="idc-head"><span class="idc-logo">${icon('paw', 18)}</span><div><b>KARTU IDENTITAS HEWAN</b><span>${esc(d.issuer)}</span></div><span class="idc-chip"></span></div>
      <div class="idc-body">
        <div class="idc-photo">${p.photo ? `<img src="${esc(p.photo)}" alt="" crossorigin="anonymous">` : `<span>${SPECIES_EMOJI[String(p.species).toLowerCase()] || '🐾'}</span>`}</div>
        <div class="idc-info">
          <h2>${esc(p.name)}</h2>
          <dl><dt>Spesies</dt><dd>${esc(p.species)}${p.breed ? ' · ' + esc(p.breed) : ''}</dd><dt>Kelamin</dt><dd>${esc(sexLabel(p.sex))}${PC.bool(p.sterilized) ? ' · steril' : ''}</dd><dt>Lahir</dt><dd>${p.birthDate ? PC.date(p.birthDate) : '-'}</dd><dt>Warna</dt><dd>${esc(p.color || '-')}</dd></dl>
        </div>
        <div class="idc-qr" id="qr-static"></div>
      </div>
      <div class="idc-foot"><div><span>NOMOR ID</span><b class="idc-no">${esc(d.numberFormatted)}</b></div>${d.rabies ? `<span class="idc-rabies ${d.rabies.valid ? 'ok' : 'bad'}">${icon(d.rabies.valid ? 'shield' : 'siren', 12)} Rabies ${d.rabies.valid ? 'aktif' : 'kedaluwarsa'}</span>` : '<span class="idc-rabies bad">Rabies belum tercatat</span>'}</div>
    </div>`;
  }
  function cardBack(d) {
    const p = d.pet;
    return `<div class="idc-face idc-back">
      <div class="idc-strip"></div>
      <dl class="idc-kv"><dt>Pemilik</dt><dd>${esc(d.owner.name)}</dd><dt>Domisili</dt><dd>${esc(d.owner.city || '-')}</dd><dt>Microchip</dt><dd>${esc(p.microchip || '-')}</dd><dt>Alergi</dt><dd>${esc(p.allergies || 'Tidak ada')}</dd><dt>Rabies</dt><dd>${d.rabies ? PC.date(d.rabies.date) + (d.rabies.nextDue ? ' → ' + PC.date(d.rabies.nextDue) : '') : '-'}</dd><dt>Terdaftar</dt><dd>${PC.date(p.createdAt)}</dd></dl>
      <p class="idc-note">Satu nomor untuk semua layanan ${esc(PC.cfg.APP_NAME)}: klinik, dokter, groomer, pet hotel, lab & toko. Jika menemukan hewan ini, pindai QR di sisi depan untuk menghubungi pemilik.</p>
      <div class="idc-sign"><span>${esc(d.issuer)}</span><b class="idc-no sm">${esc(d.numberFormatted)}</b></div>
    </div>`;
  }

  /* ------------------------------ Kartu (PNG) ------------------------------ */
  async function cardPng(d) {
    const W = 1012, H = 638, c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    const round = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    round(0, 0, W, H, 36); g.save(); g.clip();
    const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#33208f'); bg.addColorStop(0.55, '#5b3fd0'); bg.addColorStop(1, '#7b61e8');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.globalAlpha = 0.09; g.strokeStyle = '#fff'; g.lineWidth = 1.5;
    for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(W * 0.82, H * 0.15, 80 + i * 22, 50 + i * 14, 0.4, 0, Math.PI * 2); g.stroke(); }
    g.globalAlpha = 1;
    // kepala
    g.fillStyle = 'rgba(255,255,255,.95)'; g.font = '800 30px "Plus Jakarta Sans", system-ui, sans-serif'; g.fillText('KARTU IDENTITAS HEWAN', 60, 78);
    g.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif'; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText(d.issuer, 60, 108);
    const chip = g.createLinearGradient(W - 150, 50, W - 70, 110); chip.addColorStop(0, '#f7d58b'); chip.addColorStop(1, '#c9953b');
    g.fillStyle = chip; round(W - 150, 48, 84, 62, 12); g.fill();
    // foto
    const px = 60, py = 150, ps = 230;
    g.fillStyle = 'rgba(255,255,255,.18)'; round(px - 6, py - 6, ps + 12, ps + 12, 30); g.fill();
    let drawn = false;
    if (d.pet.photo) {
      try {
        const img = await new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = d.pet.photo; });
        g.save(); round(px, py, ps, ps, 24); g.clip();
        const s = Math.max(ps / img.width, ps / img.height); g.drawImage(img, px + (ps - img.width * s) / 2, py + (ps - img.height * s) / 2, img.width * s, img.height * s);
        g.restore(); drawn = true;
      } catch (e) { }
    }
    if (!drawn) { g.fillStyle = 'rgba(255,255,255,.9)'; round(px, py, ps, ps, 24); g.fill(); g.font = '120px serif'; g.textAlign = 'center'; g.fillText(SPECIES_EMOJI[String(d.pet.species).toLowerCase()] || '🐾', px + ps / 2, py + ps / 2 + 42); g.textAlign = 'left'; }
    // data
    const tx = 330; g.fillStyle = '#fff'; g.font = '800 52px "Plus Jakarta Sans", system-ui, sans-serif'; g.fillText(String(d.pet.name).slice(0, 16), tx, 200);
    const rows = [['Spesies', d.pet.species + (d.pet.breed ? ' · ' + d.pet.breed : '')], ['Kelamin', sexLabel(d.pet.sex)], ['Lahir', d.pet.birthDate ? PC.date(d.pet.birthDate) : '-'], ['Pemilik', d.owner.name]];
    rows.forEach((r, i) => { g.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif'; g.fillStyle = 'rgba(255,255,255,.65)'; g.fillText(r[0].toUpperCase(), tx, 250 + i * 46); g.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif'; g.fillStyle = '#fff'; g.fillText(String(r[1]).slice(0, 28), tx + 130, 250 + i * 46); });
    // QR
    const q = await qrMatrix(d.publicUrl), n = q.getModuleCount(), qs = 200, qx = W - 60 - qs, qy = 170, cell = qs / n;
    g.fillStyle = '#fff'; round(qx - 14, qy - 14, qs + 28, qs + 28, 18); g.fill(); g.fillStyle = '#1d1640';
    for (let r = 0; r < n; r++) for (let col = 0; col < n; col++) if (q.isDark(r, col)) g.fillRect(qx + col * cell, qy + r * cell, Math.ceil(cell), Math.ceil(cell));
    // nomor
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, H - 150, W, 150);
    g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif'; g.fillText('NOMOR ID', 60, H - 100);
    g.fillStyle = '#fff'; g.font = '700 50px ui-monospace, "SFMono-Regular", Menlo, monospace'; g.fillText(d.numberFormatted, 60, H - 48);
    if (d.rabies) { g.fillStyle = d.rabies.valid ? '#2fbf71' : '#e5484d'; round(W - 300, H - 102, 240, 52, 26); g.fill(); g.fillStyle = '#fff'; g.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('RABIES ' + (d.rabies.valid ? 'AKTIF' : 'KEDALUWARSA'), W - 180, H - 68); g.textAlign = 'left'; }
    g.restore();
    return new Promise(res => c.toBlob(res, 'image/png'));
  }

  /* ------------------------------ Halaman kartu pemilik ------------------------------ */
  route('/pets/:id/card', async (p) => {
    PC.render({ title: 'Kartu ID hewan', back: '#/pets/' + p.id, nav: 'pets', html: `<div class="page" id="idp">${PC.skeleton(3)}</div>` });
    const fix = x => { x.publicUrl = location.origin + location.pathname + '#/id/' + x.number; return x; };
    let d = fix(await api('pets.idCard', { id: p.id }));
    let timer = null;
    PC.onLeave(() => clearInterval(timer));
    $('#idp').innerHTML = `
      <div class="idc-wrap"><div class="idc" id="card">${cardFront(d)}${cardBack(d)}</div></div>
      <p class="tiny muted center mt">Ketuk kartu untuk membalik</p>
      <div class="grid3 mt"><button class="btn line" id="dl">${icon('download', 16)} Simpan</button><button class="btn line" id="sh">${icon('share', 16)} Bagikan</button><button class="btn line" id="cp">Salin nomor</button></div>
      <div class="card mt2 svcqr"><div class="row between"><div><h3>QR layanan</h3><p class="tiny muted">Tunjukkan ke petugas klinik, groomer, atau lab. Satu pindaian = rekam medis ${esc(d.pet.name)} terhubung (akses 30 hari, bisa dicabut).</p></div><span class="badge warn" id="cd"></span></div>
        <div class="center mt"><div id="qr-svc" class="qrbox"></div><p class="tiny muted mt">QR berganti otomatis setiap ${PC.state.settings.idQrMinutes || 10} menit agar tidak bisa dipakai ulang tanpa izinmu.</p></div></div>
      <div class="notice info mt"><div class="small"><b>QR di kartu</b> (boleh dicetak/dibagikan) hanya menampilkan profil singkat & tombol “Saya menemukan hewan ini”. <b>Rekam medis</b> hanya terbuka lewat QR layanan di atas, atau setelah kamu menyetujui permintaan akses.</div></div>
      <div id="reqs"></div>`;
    PC.qr($('#qr-static'), d.publicUrl);
    $('#card').onclick = () => $('#card').classList.toggle('flip');
    const drawSvc = () => {
      PC.qr($('#qr-svc'), d.serviceQr);
      const end = new Date(d.serviceQrExpiresAt).getTime();
      clearInterval(timer);
      const tick = async () => {
        const s = Math.max(0, Math.round((end - Date.now()) / 1000));
        if ($('#cd')) $('#cd').textContent = 'Berlaku ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
        if (s <= 0) { clearInterval(timer); try { d = fix(await api('pets.idCard', { id: p.id }, { silent: true })); drawSvc(); } catch (e) { } }
      };
      tick(); timer = setInterval(tick, 1000);
    };
    drawSvc();
    const drawReqs = () => { $('#reqs').innerHTML = d.requests.length ? `<div class="section"><div class="section-head"><h3>Permintaan akses</h3></div><div class="card">${d.requests.map(r => `<div class="list-item"><div class="grow"><b class="small">${esc(r.partnerName)}</b><p class="tiny muted">${esc(r.reason || 'Meminta akses rekam medis')} · ${PC.datetime(r.createdAt)}</p></div><button class="btn sm" data-ok="${r.id}">Setujui</button><button class="btn sm line" data-no="${r.id}">Tolak</button></div>`).join('')}</div></div>` : ''; bindReq(); };
    const bindReq = () => $$('[data-ok],[data-no]', $('#reqs')).forEach(b => b.onclick = () => PC.busy(b, async () => { await api('pets.respondAccess', { id: b.dataset.ok || b.dataset.no, approve: !!b.dataset.ok }); d.requests = d.requests.filter(r => r.id !== (b.dataset.ok || b.dataset.no)); PC.toast(b.dataset.ok ? 'Akses diberikan 30 hari' : 'Ditolak', 'ok'); drawReqs(); }));
    drawReqs();
    const file = async () => new File([await cardPng(d)], `Kartu-ID-${d.pet.name}-${d.number}.png`, { type: 'image/png' });
    $('#dl').onclick = e => PC.busy(e.target, async () => { const f = await file(); const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); });
    $('#sh').onclick = e => PC.busy(e.target, async () => {
      const f = await file();
      const text = `Kartu ID ${d.pet.name} · ${d.numberFormatted}\n${d.publicUrl}`;
      try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Kartu ID ' + d.pet.name, text }); return; } } catch (err) { return; }
      PC.share('Kartu ID ' + d.pet.name, text);
    });
    $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(d.number); PC.toast('Nomor ID disalin', 'ok'); } catch (e) { PC.toast(d.numberFormatted); } };
  }, { role: ['owner'] });

  /* ------------------------------ Halaman publik (QR statis) ------------------------------ */
  route('/id/:no', async (p) => {
    PC.render({ title: 'Kartu ID hewan', noNav: true, back: PC.state.user ? true : '#/login', html: `<div class="page" id="pub">${PC.skeleton(3)}</div>` });
    let d;
    try { d = await api('public.petCard', { no: p.no }); } catch (e) { $('#pub').innerHTML = PC.empty('search', 'Kartu tidak ditemukan', 'Periksa kembali nomor ID.'); return; }
    const isPartner = PC.state.user && PC.state.user.role === 'partner';
    $('#pub').innerHTML = `${d.lost ? `<div class="notice bad mb">${icon('siren', 18)}<div><b>${esc(d.name)} dilaporkan HILANG</b><p class="small mt">Sejak ${PC.date(d.lost.since)}${d.lost.lastSeen ? ' · terakhir terlihat di ' + esc(d.lost.lastSeen) : ''}. Mohon kabari pemiliknya lewat formulir di bawah.</p></div></div>` : ''}
      <div class="card center pubcard"><div class="idc-photo lg">${d.photo ? `<img src="${esc(d.photo)}" alt="">` : `<span>${SPECIES_EMOJI[String(d.species).toLowerCase()] || '🐾'}</span>`}</div>
        <h2 class="mt">${esc(d.name)}</h2><p class="small muted">${esc(d.species)}${d.breed ? ' · ' + esc(d.breed) : ''} · ${esc(sexLabel(d.sex))}${d.color ? ' · ' + esc(d.color) : ''}</p>
        <p class="mono mt">${esc(d.numberFormatted)}</p>
        <div class="row center mt" style="justify-content:center;gap:8px">${d.rabies ? `<span class="badge ${d.rabies.valid ? 'ok' : 'bad'}">Vaksin rabies ${d.rabies.valid ? 'aktif' : 'kedaluwarsa'} · ${PC.date(d.rabies.date)}</span>` : '<span class="badge bad">Vaksin rabies belum tercatat</span>'}</div>
        <p class="tiny muted mt">Terdaftar di ${esc(d.issuer)}${d.registeredCity ? ' · ' + esc(d.registeredCity) : ''}</p></div>
      ${isPartner ? `<a class="btn block mt" href="#/p/scan?code=${encodeURIComponent(p.no)}">${icon('doc', 16)} Buka di aplikasi mitra</a>` : ''}
      <form class="card mt" id="ff"><h3>Saya menemukan hewan ini</h3><p class="tiny muted mb">Pesanmu dikirim ke pemilik lewat aplikasi & email. Nomor pemilik tidak ditampilkan demi privasi.</p>
        ${PC.fields([{ name: 'name', label: 'Nama kamu', required: true }, { name: 'phone', label: 'No. HP / WhatsApp', type: 'tel', required: true }, { name: 'location', label: 'Lokasi saat ini', placeholder: 'mis. depan Indomaret Renon' }, { name: 'message', label: 'Pesan', type: 'textarea', placeholder: 'Kondisi hewan, cara menghubungi…' }])}
        <button class="btn block">Kirim ke pemilik</button></form>
      <div class="notice mt"><div class="small">${icon('siren', 16)} Jika hewan menggigit atau mencakar: segera cuci luka dengan sabun & air mengalir 15 menit, lalu ke Puskesmas / Rabies Center untuk Vaksin Anti Rabies.</div></div>`;
    $('#ff').onsubmit = e => { e.preventDefault(); PC.busy($('#ff .btn'), async () => { const v = await PC.readForm($('#ff')); v.no = p.no; await api('public.reportFound', v); $('#ff').innerHTML = `<div class="center">${icon('check', 36)}<h3 class="mt">Terima kasih!</h3><p class="small muted mt">Pemilik sudah diberi tahu dan akan menghubungimu.</p></div>`; }); };
  }, { auth: false });

  /* ------------------------------ Pemindai mitra ------------------------------ */
  let stream = null, scanTimer = null;
  const stopCam = () => { clearTimeout(scanTimer); if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } };

  async function startCam(video, onCode) {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
    video.srcObject = stream; video.setAttribute('playsinline', ''); await video.play();
    let detector = null;
    if ('BarcodeDetector' in window) { try { detector = new window.BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { } }
    if (!detector) await loadScript('js/vendor/jsqr.js');
    const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
    const loop = async () => {
      if (!stream) return;
      try {
        let code = null;
        if (detector) { const r = await detector.detect(video); code = r[0] && r[0].rawValue; }
        else if (video.videoWidth) {
          const s = Math.min(1, 640 / video.videoWidth); cv.width = video.videoWidth * s; cv.height = video.videoHeight * s;
          cx.drawImage(video, 0, 0, cv.width, cv.height);
          const r = window.jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, { inversionAttempts: 'dontInvert' });
          code = r && r.data;
        }
        if (code) { if (navigator.vibrate) navigator.vibrate(80); stopCam(); onCode(code); return; }
      } catch (e) { }
      scanTimer = setTimeout(loop, 220);
    };
    loop();
  }

  route('/p/scan', async (p, q) => {
    PC.render({
      title: 'Pindai kartu ID hewan', back: '#/p/home', nav: 'pmenu', html: `<div class="page">
      <div class="card scanbox"><div class="scanview" id="sv"><video id="vid" muted></video><div class="scanframe"></div><button class="btn" id="cam">${icon('scan', 18)} Buka kamera</button></div>
        <p class="tiny muted center mt">Pindai <b>QR layanan</b> di aplikasi pemilik untuk langsung membuka rekam medis, atau QR pada kartu untuk melihat profil.</p></div>
      <form class="card mt" id="mf"><label class="field"><span>Atau ketik nomor ID (14 digit)</span><input class="input mono" id="code" inputmode="numeric" autocomplete="off" placeholder="5171 1 2612 0001 3" style="font-size:18px;letter-spacing:1px"></label><button class="btn block">Cari</button></form>
      <div id="out"></div></div>`
    });
    PC.onLeave(stopCam);
    const lookup = async code => {
      $('#out').innerHTML = PC.skeleton(1);
      let r;
      try { r = await api('pets.scan', { code }); } catch (e) { $('#out').innerHTML = ''; return; }
      if (!r.locked) { PC.toast(r.via === 'qr' ? 'Rekam medis terhubung' : 'Pasien ditemukan', 'ok'); location.hash = '#/p/patients/' + r.pet.id; return; }
      $('#out').innerHTML = `<div class="card mt row">${PC.avatar(r.pet.name, r.pet.photo, 'lg')}<div class="grow"><h3>${esc(r.pet.name)}</h3><p class="small muted">${esc(r.pet.species)} ${esc(r.pet.breed || '')} · ${esc(sexLabel(r.pet.sex))}</p><p class="mono small">${esc(r.numberFormatted)}</p></div></div>
        <div class="card mt"><div class="notice"><div class="small">${icon('lock', 16)} ${esc(r.message)}</div></div>
        ${r.requestPending ? '<p class="small mt center"><span class="badge warn">Permintaan terkirim — menunggu persetujuan pemilik</span></p>' : `<label class="field mt"><span>Alasan</span><input class="input" id="why" value="Pasien sedang dilayani di ${esc(PC.state.user.partner ? PC.state.user.partner.name : 'tempat kami')}"></label><button class="btn block" id="ask">Minta akses ke pemilik</button>`}</div>`;
      if ($('#ask')) $('#ask').onclick = e => PC.busy(e.target, async () => { await api('pets.requestAccess', { code, reason: $('#why').value }); PC.toast('Permintaan dikirim ke pemilik', 'ok'); lookup(code); });
    };
    $('#cam').onclick = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return PC.toast('Kamera tidak tersedia di perangkat ini. Ketik nomor ID.', 'bad');
      $('#sv').classList.add('on');
      try { await startCam($('#vid'), code => { $('#sv').classList.remove('on'); lookup(code); }); } catch (e) { $('#sv').classList.remove('on'); PC.toast('Izin kamera ditolak. Ketik nomor ID.', 'bad'); }
    };
    $('#code').oninput = e => { const d = e.target.value.replace(/\D/g, '').slice(0, 14); e.target.value = [d.slice(0, 4), d.slice(4, 5), d.slice(5, 9), d.slice(9, 13), d.slice(13)].filter(Boolean).join(' '); };
    $('#mf').onsubmit = e => { e.preventDefault(); const v = $('#code').value.trim(); if (!v) return; lookup(v); };
    if (q.code) { $('#code').value = q.code; lookup(q.code); }
  }, { role: ['partner'] });
})();
