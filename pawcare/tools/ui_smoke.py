"""Uji asap UI: jalankan alur utama di browser headless terhadap tools/dev-server.js.
   python3 tools/ui_smoke.py  (server harus jalan di :8080)"""
import os, sys, time
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE', 'http://localhost:8080/')
OUT = os.environ.get('SHOTS', '/tmp/shots')
os.makedirs(OUT, exist_ok=True)
errors = []

def shot(page, name):
    page.wait_for_timeout(700)
    page.screenshot(path=f'{OUT}/{name}.png', full_page=False)

def login(page, email, pw='demo12345'):
    page.goto(BASE + '#/login'); page.evaluate("['pc_token','pc_user','pc_cart'].forEach(k => localStorage.removeItem(k))"); page.goto(BASE + '#/login'); page.reload()
    page.wait_for_selector('#f')
    page.fill('[name=email]', email); page.fill('[name=password]', pw)
    page.click('#f button[type=submit]')
    page.wait_for_timeout(1200)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    page = ctx.new_page()
    page.on('console', lambda m: errors.append(f'[{m.type}] {m.text}') if m.type == 'error' else None)
    page.on('pageerror', lambda e: errors.append(f'[pageerror] {e}'))
    page.on('dialog', lambda d: d.accept('Catatan uji'))

    login(page, 'owner@demo.test'); shot(page, '01_home')
    page.goto(BASE + '#/pets'); shot(page, '02_pets')
    page.click('.card.click'); page.wait_for_timeout(1000); shot(page, '03_pet_detail')
    page.click('text=Vaksin & parasit'); shot(page, '04_pet_vaccine')
    page.click('text=Berat'); shot(page, '05_pet_weight')
    page.click('text=Akses'); page.wait_for_timeout(1500); shot(page, '06_pet_access')

    # Chat dokter: pilih dokter, voucher, bayar (mock), masuk chat
    page.goto(BASE + '#/consult/new'); page.wait_for_selector('input[name=vet]')
    page.fill('#complaint', 'Mochi muntah 3x sejak pagi dan lemas')
    page.check('input[name=vet] >> nth=0'); page.fill('#voucher', 'PAWBARU'); page.click('#cv-check'); page.wait_for_timeout(800)
    shot(page, '07_consult_new')
    page.click('#go'); page.wait_for_selector('#ok:not([disabled])'); shot(page, '08_mockpay')
    page.click('#ok'); page.wait_for_selector('text=Pembayaran berhasil'); shot(page, '09_paid')
    page.click('text=Lanjutkan'); page.wait_for_timeout(1500); shot(page, '10_chat_waiting')
    consult_url = page.url

    # Booking klinik 3 langkah
    page.goto(BASE + '#/booking?category=clinic'); page.wait_for_selector('#res .card'); shot(page, '11_search')
    page.click('#res .card >> nth=0'); page.wait_for_timeout(1000); shot(page, '12_partner')
    page.click('a[href*="#/book/"] >> nth=0'); page.wait_for_selector('.dateb'); page.wait_for_timeout(500)
    page.click('.session:not(.full) >> nth=0'); page.wait_for_timeout(300)
    shot(page, '13_schedule')
    page.click('#go'); page.wait_for_selector('#ok:not([disabled])'); page.click('#ok'); page.wait_for_selector('text=Pembayaran berhasil')
    page.click('text=Lanjutkan'); page.wait_for_timeout(1200); shot(page, '14_booking_detail')

    # Toko
    page.goto(BASE + '#/shop'); page.wait_for_selector('[data-add]'); shot(page, '15_shop')
    page.click('[data-add] >> nth=0'); page.click('[data-add] >> nth=1')
    page.goto(BASE + '#/cart'); page.wait_for_selector('[data-co]'); page.fill('[name=addr]', 'Jl. Teuku Umar 10, Denpasar'); shot(page, '16_cart')
    page.click('[data-co] >> nth=0'); page.wait_for_selector('#ok:not([disabled])'); page.click('#ok'); page.wait_for_selector('text=Pembayaran berhasil')

    page.goto(BASE + '#/activity'); page.wait_for_timeout(1200); shot(page, '17_activity')
    page.goto(BASE + '#/notifications'); page.wait_for_timeout(1000); shot(page, '18_notifications')
    page.goto(BASE + '#/account'); page.wait_for_timeout(800); shot(page, '19_account')
    page.goto(BASE + '#/emergency'); page.wait_for_timeout(1500); shot(page, '20_emergency')
    page.goto(BASE + '#/triage'); page.fill('#sy', 'kucing kejang dan sesak napas'); page.click('#go'); page.wait_for_timeout(800); shot(page, '21_triage')

    # Dokter: terima chat & akhiri dengan resep
    login(page, 'vet@demo.test'); shot(page, '22_vet_home')
    page.goto(BASE + '#/p/consults'); page.wait_for_selector('#cl .card'); page.click('#cl .card >> nth=0'); page.wait_for_selector('#acc')
    page.click('#acc'); page.wait_for_selector('#txt'); page.fill('#txt', 'Halo, sejak kapan muntahnya? Hubungi 081234567890'); page.click('#snd'); page.wait_for_timeout(1500)
    shot(page, '23_vet_chat')
    page.click('#fin'); page.wait_for_selector('#ff'); page.fill('[name=summary]', 'Kemungkinan gastritis ringan. Puasa 6 jam, lalu makanan lunak.')
    page.select_option('[name=outcome]', 'prescription'); page.fill('[data-k=name]', 'Antasida hewan'); page.fill('[data-k=dose]', '1/4 tab')
    shot(page, '24_vet_finish'); page.click('#ff .btn.block'); page.wait_for_timeout(1500)

    # Klinik: antrean, selesaikan dengan SOAP, layanan, dompet
    login(page, 'clinic@demo.test')
    page.goto(BASE + '#/p/bookings?t=all'); page.wait_for_timeout(1200); shot(page, '25_clinic_bookings')
    if page.locator('[data-done]').count():
        page.click('[data-done] >> nth=0'); page.wait_for_selector('#cf'); page.fill('[name=subjective]', 'Kontrol rutin'); page.fill('[name=diagnosisName]', 'Sehat'); shot(page, '26_soap'); page.click('#cf .btn.block'); page.wait_for_timeout(1200)
    page.goto(BASE + '#/p/services'); page.wait_for_timeout(1200); shot(page, '27_services')
    page.goto(BASE + '#/p/wallet'); page.wait_for_timeout(1000); shot(page, '28_wallet')
    page.goto(BASE + '#/p/report'); page.wait_for_timeout(1000); shot(page, '29_report')

    # Admin (desktop)
    page.set_viewport_size({'width': 1280, 'height': 800})
    login(page, 'admin@pawcare.test', 'admin12345'); page.wait_for_timeout(1200); shot(page, '30_admin_dash')
    page.goto(BASE + '#/admin/partners?s=verified'); page.wait_for_timeout(1000); shot(page, '31_admin_partners')
    page.goto(BASE + '#/admin/finance'); page.wait_for_timeout(1000); shot(page, '32_admin_finance')
    page.goto(BASE + '#/admin/dinas'); page.wait_for_timeout(1000); shot(page, '33_admin_dinas')
    page.goto(BASE + '#/admin/settings'); page.wait_for_timeout(1000); shot(page, '34_admin_settings')
    page.goto(BASE + '#/admin/content?t=Vouchers'); page.wait_for_timeout(1000); shot(page, '35_admin_content')
    b.close()

print('Console errors:', len(errors))
for e in errors[:30]: print(' ', e)
sys.exit(1 if errors else 0)
