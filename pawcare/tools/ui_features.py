"""Uji UI fitur: registrasi mitra multi-jenis + verifikasi per dokumen, kartu ID hewan + pemindaian,
   dan dispatch konsultasi 30 detik. Jalankan terhadap server statis (mode demo):
   python3 -m http.server 8090 & BASE=http://localhost:8090/ python3 tools/ui_features.py"""
import os, sys, struct, zlib, re
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE', 'http://localhost:8090/')
OUT = os.environ.get('SHOTS', '/tmp/shots_f')
os.makedirs(OUT, exist_ok=True)
errors = []

def png(w=64, h=64, rgb=(91, 63, 208)):
    raw = b''.join(b'\x00' + bytes(rgb) * w for _ in range(h))
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw)) + chunk(b'IEND', b'')
IMG = {'name': 'foto.png', 'mimeType': 'image/png', 'buffer': png()}

def shot(page, name, full=False):
    page.wait_for_timeout(600)
    page.screenshot(path=f'{OUT}/{name}.png', full_page=full)

def logout(page):
    page.goto(BASE + '#/login'); page.evaluate("['pc_token','pc_user','pc_cart'].forEach(k => localStorage.removeItem(k))"); page.reload()

def login(page, email, pw='demo12345'):
    logout(page); page.wait_for_selector('#f')
    page.fill('[name=email]', email); page.fill('[name=password]', pw)
    page.click('#f button[type=submit]'); page.wait_for_timeout(1200)

def upload(page, key):
    page.set_input_files(f'[data-up={key}]', IMG)
    page.wait_for_selector(f'[data-up={key}]', state='attached')
    page.wait_for_timeout(700)

def nxt(page, step):
    page.click('#next'); page.wait_for_url(re.compile(r's=' + step)); page.wait_for_selector('#ob .stepper'); page.wait_for_timeout(400)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, accept_downloads=True)
    page = ctx.new_page()
    page.on('console', lambda m: errors.append(f'[{m.type}] {m.text} {m.location} @ {page.url}') if m.type == 'error' and 'ERR_TUNNEL' not in m.text and 'fonts.g' not in m.text else None)
    page.on('pageerror', lambda e: errors.append(f'[pageerror] {e}'))
    page.on('requestfailed', lambda r: errors.append(f'[reqfail] {r.url[:120]} @ {page.url}') if 'fonts.g' not in r.url else None)

    # ---------- 1. Daftar sebagai mitra: dokter hewan + groomer ----------
    logout(page)
    page.goto(BASE + '#/register?partner=1'); page.wait_for_selector('.typepick')
    page.click('.typepick .choice:has(input[value=vet])'); page.click('.typepick .choice:has(input[value=groomer])')
    page.fill('[name=businessName]', 'Praktik drh. Putu & Grooming')
    page.fill('[name=name]', 'Putu Ardana'); page.fill('[name=email]', 'putu@vet.test'); page.fill('[name=phone]', '081234500011')
    page.select_option('[name=city]', 'Gianyar'); page.fill('[name=password]', 'rahasia123'); page.check('#f input[required][type=checkbox]')
    shot(page, '01_register_partner', True)
    page.click('#f .btn.block'); page.wait_for_url(re.compile('onboarding')); page.wait_for_selector('#ob .stepper')
    shot(page, '02_onb_profil')
    upload(page, 'photo')
    page.select_option('[data-k=businessForm]', 'perorangan'); page.wait_for_timeout(300)
    page.fill('[data-k=legalName]', 'Putu Ardana')
    page.fill('[data-pf=address]', 'Jl. Raya Ubud No. 8, Gianyar')
    shot(page, '03_onb_profil_filled', True)
    nxt(page, 'identitas')
    page.fill('[data-k=nik]', '5104011203900003'); upload(page, 'ktpFile'); upload(page, 'selfieFile')
    shot(page, '04_onb_identitas', True)
    nxt(page, 'legal')
    page.fill('[data-k=nib]', '9120001112223'); page.fill('[data-k=kbli]', '75001, 96909'); upload(page, 'nibFile'); upload(page, 'diplomaFile')
    page.fill('[data-k=sipNo]', 'SIP-DRH/GNY/2026/014'); page.fill('[data-k=sipExpiry]', '2031-06-30'); upload(page, 'sipFile'); upload(page, 'placePhoto')
    shot(page, '05_onb_legal', True)
    nxt(page, 'keuangan')
    page.fill('[data-k=npwp]', '5104011203900003'); page.select_option('[data-k=bankName]', 'BPD Bali'); page.fill('[data-k=bankAccount]', '0101234567')
    page.fill('[data-k=bankHolder]', 'PUTU ARDANA'); upload(page, 'bankBookFile')
    shot(page, '06_onb_keuangan', True)
    nxt(page, 'kirim')
    for k in ['agreeTerms', 'agreePdp', 'agreeTruth', 'agreeRx']: page.check(f'[data-k={k}]')
    shot(page, '07_onb_kirim', True)
    page.click('#submit'); page.wait_for_selector('text=Data terkirim'); shot(page, '08_onb_submitted')
    assert page.locator('.modal').count() == 1

    # ---------- 2. Admin meninjau per dokumen ----------
    page.set_viewport_size({'width': 1280, 'height': 860})
    login(page, 'admin@pawcare.test', 'admin12345')
    page.goto(BASE + '#/admin/partners'); page.wait_for_selector('text=Praktik drh. Putu'); shot(page, '09_admin_queue')
    page.click('a:has-text("Tinjau") >> nth=0'); page.wait_for_selector('#rv'); shot(page, '10_admin_review', True)
    page.click('#allok'); page.click('[data-d=verify]'); page.wait_for_url(re.compile(r'admin/partners$'))
    page.goto(BASE + '#/admin/partners?s=verified'); page.wait_for_selector('text=Praktik drh. Putu')

    # ---------- 3. Kartu ID hewan pemilik ----------
    page.set_viewport_size({'width': 390, 'height': 844})
    login(page, 'owner@demo.test')
    page.goto(BASE + '#/pets'); page.wait_for_selector('.card.click'); shot(page, '11_pets_with_id')
    page.click('.card.click >> nth=0'); page.wait_for_selector('a:has-text("Kartu ID")'); shot(page, '12_pet_detail')
    page.click('a:has-text("Kartu ID")'); page.wait_for_selector('.idc .idc-qr svg'); page.wait_for_selector('#qr-svc svg'); shot(page, '13_id_card', True)
    number = page.evaluate("document.querySelector('.idc-front .idc-no').textContent")
    svc_qr = page.evaluate("document.querySelector('#qr-svc') && 1")
    page.click('#card'); page.wait_for_timeout(900); shot(page, '14_id_card_back')
    with page.expect_download() as dl: page.click('#dl')
    path = OUT + '/kartu.png'; dl.value.save_as(path); assert os.path.getsize(path) > 20000, 'PNG kartu terlalu kecil'
    print('Kartu tersimpan:', dl.value.suggested_filename, os.path.getsize(path), 'byte')

    # ---------- 4. Halaman publik QR statis (tanpa login) ----------
    raw = re.sub(r'\s', '', number)
    logout(page); page.goto(BASE + '#/id/' + raw); page.wait_for_selector('#ff'); shot(page, '15_public_card', True)
    page.fill('#ff [name=name]', 'Kadek'); page.fill('#ff [name=phone]', '081999'); page.fill('#ff [name=location]', 'Pantai Sanur'); page.click('#ff .btn'); page.wait_for_selector('text=Terima kasih')

    # ---------- 5. Groomer memindai nomor ID → minta akses → pemilik setuju ----------
    login(page, 'groomer@demo.test')
    page.goto(BASE + '#/p/scan'); page.wait_for_selector('#code'); shot(page, '16_scan')
    page.fill('#code', raw); page.click('#mf .btn')
    page.wait_for_timeout(1500)
    if page.locator('#ask').count():
        shot(page, '17_scan_locked'); page.click('#ask'); page.wait_for_selector('text=menunggu persetujuan')
        login(page, 'owner@demo.test'); page.goto(BASE + '#/pets'); page.click('.card.click >> nth=0'); page.click('a:has-text("Kartu ID")')
        page.wait_for_selector('[data-ok]'); shot(page, '18_owner_request'); page.click('[data-ok]'); page.wait_for_timeout(800)
        login(page, 'groomer@demo.test'); page.goto(BASE + '#/p/scan?code=' + raw)
    page.wait_for_url(re.compile('/p/patients/')); page.wait_for_selector('text=Riwayat'); shot(page, '19_groomer_record_view')

    # ---------- 6. Konsultasi ke dokter pilihan → 30 detik → diambil dokter lain ----------
    login(page, 'owner@demo.test')
    page.goto(BASE + '#/consult/new'); page.wait_for_selector('.vetopt')
    page.fill('#complaint', 'Mochi garuk telinga terus sejak kemarin')
    page.click('.vetopt:has-text("Ayu")'); page.click('label:has-text("Jadwalkan")'); page.wait_for_selector('.slot'); shot(page, '20_consult_schedule', True)
    page.click('label:has-text("Sekarang")'); page.wait_for_timeout(500); page.click('.vetopt:has-text("Ayu")')
    page.click('#go'); page.wait_for_selector('#ok:not([disabled])'); page.click('#ok'); page.wait_for_selector('text=Pembayaran berhasil')
    page.click('text=Lanjutkan'); page.wait_for_selector('.dispatch .ring'); page.wait_for_timeout(2500); shot(page, '21_owner_countdown')
    consult = page.url.split('#')[1]
    page.wait_for_timeout(30000)
    page.wait_for_selector('text=Mencari dokter yang tersedia', timeout=15000); shot(page, '22_owner_broadcast')
    login(page, 'vet2@demo.test')
    page.goto(BASE + '#/p/consults'); page.wait_for_selector('[data-acc]'); shot(page, '23_vet2_queue')
    page.click('[data-acc] >> nth=0'); page.wait_for_selector('#txt'); page.fill('#txt', 'Halo, saya drh. Made, mengambil alih. Ada bau dari telinga?'); page.click('#snd'); page.wait_for_timeout(1200)
    shot(page, '24_vet2_chat')
    login(page, 'owner@demo.test'); page.goto(BASE + '#' + consult); page.wait_for_selector('text=mengambil alih'); shot(page, '25_owner_takeover')
    b.close()

print('Console errors:', len(errors))
for e in errors[:30]: print(' ', e)
sys.exit(1 if errors else 0)
