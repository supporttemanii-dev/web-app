"""Audit responsif: buka halaman utama tiap peran di banyak ukuran layar, laporkan elemen terpotong/menumpuk.
   Jalankan server statis di root repo:  python3 -m http.server 8090
   lalu:  python3 tools/responsive_audit.py   (SHOTS=/tmp/resp untuk screenshot)"""
import os, sys, json
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE', 'http://127.0.0.1:8090/')
OUT = os.environ.get('SHOTS', '/tmp/resp'); os.makedirs(OUT, exist_ok=True)
VIEWPORTS = [(320, 568, 'iPhone SE 1'), (360, 740, 'Android kecil'), (375, 667, 'iPhone SE'), (390, 844, 'iPhone 14'),
             (412, 915, 'Android besar'), (430, 932, 'iPhone Pro Max'), (768, 1024, 'iPad'), (1024, 768, 'iPad landscape'), (1440, 900, 'Desktop')]
PAGES = {
  'owner@demo.test': ['#/pets/new', '#/account/profile', '#/account/pin', 'CHAT', 'PET?t=vaksin!#addvax', '#/home', '#/pets', 'PET', 'PET?t=vaksin', 'PET?t=akses', 'PET/card', 'PUBLIC', '#/consult/new', '#/booking?category=grooming', 'PARTNER', 'BOOK', '#/shop', '#/cart', '#/activity', '#/notifications', '#/account', '#/emergency', '#/triage', '#/events', '#/membership', '#/lostfound', '#/adoption', '#/help'],
  'clinic@demo.test': ['#/p/bookings?t=all![data-done]', '#/p/services!#new', '#/p/services!#gen', 'PATIENT!#addrec', 'PATIENT!#addrx', '#/p/home', '#/p/bookings?t=all', '#/p/services', '#/p/products', '#/p/wallet', '#/p/report', '#/p/profile', '#/p/menu', '#/p/walkin', '#/p/scan', '#/p/onboarding?s=profil', '#/p/onboarding?s=legal', '#/p/onboarding?s=keuangan', '#/p/onboarding?s=kirim'],
  'vet@demo.test': ['VCHAT', 'VCHAT!#fin', '#/p/consults'],
  'admin@pawcare.test': ['#/admin', '#/admin/content!#new', '#/admin/partners?s=verified', 'APARTNER', '#/admin/finance', '#/admin/content', '#/admin/settings', '#/admin/dinas', '#/admin/users'],
}
CHECK_JS = r"""
() => {
  const W = window.innerWidth, out = [];
  const scrollers = '.hscroll,.chips,.tabs,.datestrip,.tbl-wrap,.modal,textarea,select';
  const vis = el => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && r.width > 0 && r.height > 0; };
  const name = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + ' "' + (el.innerText || '').trim().slice(0, 30).replace(/\s+/g, ' ') + '"';
  if (document.documentElement.scrollWidth > W + 1) out.push('HALAMAN bisa digeser ke samping: lebar ' + document.documentElement.scrollWidth + ' > ' + W);
  document.querySelectorAll('#app *').forEach(el => {
    if (!vis(el) || el.closest(scrollers)) return;
    const r = el.getBoundingClientRect();
    if (r.right > W + 1 || r.left < -1) out.push('TERPOTONG ' + name(el) + ' [' + Math.round(r.left) + '..' + Math.round(r.right) + ']');
    // teks keluar dari kotaknya sendiri (bukan ellipsis yang disengaja)
    const s = getComputedStyle(el);
    if ((el.matches('.btn,.chip,.badge,.stat b,h1,h2,h3,b,.price,.code') ) && el.scrollWidth > el.clientWidth + 2 && s.textOverflow !== 'ellipsis' && s.overflow !== 'visible') out.push('TEKS MELUBER ' + name(el));
  });
  // elemen bersebelahan dalam baris yang saling menumpuk
  document.querySelectorAll('#app .row, #app .grid2, #app .grid3, #app .quick, .sticky-cta > div, .composer > div, .topbar').forEach(row => {
    if (!vis(row) || row.closest('.hscroll')) return;
    const kids = Array.from(row.children).filter(vis);
    for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) {
      const a = kids[i].getBoundingClientRect(), b = kids[j].getBoundingClientRect();
      const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ox > 3 && oy > 3) out.push('MENUMPUK ' + name(kids[i]) + ' ↔ ' + name(kids[j]));
    }
  });
  // konten paling bawah tidak boleh tertutup bar tetap (nav, tombol CTA, kolom chat) saat discroll habis
  window.scrollTo(0, document.body.scrollHeight);
  const fixedTops = Array.from(document.querySelectorAll('.sticky-cta,.composer,.nav')).filter(vis).filter(f => getComputedStyle(f).position === 'fixed').map(f => f.getBoundingClientRect().top);
  if (fixedTops.length) {
    const limit = Math.min.apply(null, fixedTops);
    const main = document.querySelector('#app main .page:last-of-type, #app main .chat') || document.querySelector('#app main');
    const items = Array.from(main.querySelectorAll('.card,.btn,p,.list-item,.msg,label')).filter(vis).filter(el => !el.closest('.sticky-cta,.composer,.nav,.modal'));
    const last = items.sort((x, y) => y.getBoundingClientRect().bottom - x.getBoundingClientRect().bottom)[0];
    if (last && last.getBoundingClientRect().bottom > limit + 2) out.push('TERTUTUP BAR BAWAH ' + name(last));
  }
  window.scrollTo(0, 0);
  // isi modal (bila terbuka) juga tidak boleh terpotong
  const modal = document.querySelector('.modal');
  if (modal) modal.querySelectorAll('*').forEach(el => { if (!vis(el) || el.closest('.chips,.tbl-wrap')) return; const r = el.getBoundingClientRect(); if (r.right > W + 1 || r.left < -1) out.push('MODAL TERPOTONG ' + name(el)); });
  return Array.from(new Set(out)).slice(0, 12);
}
"""

def login(page, email):
    page.goto(BASE + '#/login'); page.evaluate("['pc_token','pc_user','pc_cart'].forEach(k=>localStorage.removeItem(k))"); page.reload()
    page.wait_for_selector('#f'); page.fill('[name=email]', email); page.fill('[name=password]', 'admin12345' if 'admin' in email else 'demo12345')
    page.click('#f button[type=submit]'); page.wait_for_timeout(1200)

report = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844})
    page = ctx.new_page()
    page.goto(BASE); page.wait_for_selector('#f')
    for email, pages in PAGES.items():
        login(page, email)
        ids = {}
        if email.startswith('owner'):
            page.goto(BASE + '#/pets'); page.wait_for_selector('#list .card'); ids['PET'] = page.eval_on_selector('#list a.card', 'a => a.getAttribute("href")')
            page.goto(BASE + ids['PET'] + '/card'); page.wait_for_selector('.idc-no'); ids['PUBLIC'] = '#/id/' + page.eval_on_selector('.idc-front .idc-no', 'e => e.textContent.replace(/\\s/g, "")')
            page.goto(BASE + '#/booking?category=clinic'); page.wait_for_selector('#res a.card'); ids['PARTNER'] = page.eval_on_selector('#res a.card', 'a => a.getAttribute("href").split("?")[0]')
            page.goto(BASE + ids['PARTNER']); page.wait_for_selector('a[href*="#/book/"]'); ids['BOOK'] = page.eval_on_selector('a[href*="#/book/"]', 'a => a.getAttribute("href")')
            page.goto(BASE + '#/consult/new'); page.wait_for_selector('input[name=vet]'); page.fill('#complaint', 'Muntah sejak pagi dan lemas sekali'); page.check('input[name=vet] >> nth=0'); page.click('#go'); page.wait_for_selector('#ok:not([disabled])'); page.click('#ok'); page.wait_for_selector('text=Pembayaran berhasil'); page.click('text=Lanjutkan'); page.wait_for_timeout(800); ids['CHAT'] = '#/' + page.url.split('#/')[1]
            page.evaluate("localStorage.setItem('pc_cart', JSON.stringify([{id:'x',name:'Royal Canin Kitten 2kg super panjang sekali namanya',price:285000,partnerId:'p',partnerName:'Toko Anabul Sejahtera',qty:2}]))")
        if email.startswith('clinic'):
            page.goto(BASE + '#/p/walkin'); page.wait_for_selector('#f [name=ownerName]')
            page.fill('[name=ownerName]', 'Komang Wirawan Putra Kusuma Jaya'); page.fill('[name=ownerPhone]', '081299990000'); page.fill('[name=petName]', 'Bruno'); page.select_option('[name=species]', 'anjing'); page.fill('[name=amount]', '150000')
            page.click('#f .btn'); page.wait_for_url('**/#/p/patients/**'); ids['PATIENT'] = '#/' + page.url.split('#/')[1]
            page.goto(BASE + '#/p/bookings?t=all'); page.wait_for_timeout(500)
        if email.startswith('admin'):
            page.goto(BASE + '#/admin/partners?s=verified'); page.wait_for_selector('a:has-text("Tinjau")'); ids['APARTNER'] = page.eval_on_selector('a:has-text("Tinjau")', 'a => a.getAttribute("href")')
        if email.startswith('vet'):
            page.goto(BASE + '#/p/consults'); page.wait_for_selector('[data-acc]'); ids['VCHAT'] = '#/p/consults/' + page.eval_on_selector('[data-acc]', 'b => b.dataset.acc')
            page.click('[data-acc] >> nth=0'); page.wait_for_selector('#txt'); page.wait_for_timeout(600)
        for path in pages:
            action = None
            if '!' in path: path, action = path.split('!', 1)
            for key, val in ids.items():
                if path.startswith(key): path = val + path[len(key):]
            for (w, h, dev) in VIEWPORTS:
                page.set_viewport_size({'width': w, 'height': h})
                page.goto(BASE + path); page.wait_for_timeout(700)
                if action:
                    if not page.locator(action).count(): continue
                    page.click(action + ' >> nth=0'); page.wait_for_timeout(400)
                issues = page.evaluate(CHECK_JS)
                if issues: report.setdefault(f'{path}{" [" + action + "]" if action else ""} @ {w}px ({dev})', issues)
                page.evaluate("document.querySelectorAll('.modal-bg').forEach(m => m.remove())")
                if w in (320, 768, 1440) and os.environ.get('SHOT_ALL'):
                    page.screenshot(path=f"{OUT}/{email.split('@')[0]}_{path.replace('#/','').replace('/','_').replace('?','_')}_{w}.png", full_page=True)
    b.close()

if not report: print('LULUS: tidak ada elemen terpotong/menumpuk di', len(VIEWPORTS), 'ukuran layar'); sys.exit(0)
for k, v in report.items():
    print('\n' + k); [print('   -', x) for x in v]
print('\nTotal halaman bermasalah:', len(report)); sys.exit(1)
