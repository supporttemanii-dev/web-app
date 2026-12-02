"""Uji UI mode multi-kota. Jalankan dulu: MULTI=1 node tools/dev-server.js"""
import os, sys
from playwright.sync_api import sync_playwright

BASE = 'http://localhost:8080/'
OUT = '/tmp/mshots'; os.makedirs(OUT, exist_ok=True)
errors = []
def shot(page, n): page.wait_for_timeout(800); page.screenshot(path=f'{OUT}/{n}.png')

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2).new_page()
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'TUNNEL' not in m.text else None)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(BASE + '#/login'); page.evaluate('localStorage.clear()'); page.reload(); page.wait_for_selector('#f')
    page.fill('[name=email]', 'owner.dps@demo.test'); page.fill('[name=password]', 'demo12345'); page.click('#f button[type=submit]')
    page.wait_for_selector('#citysw'); shot(page, '01_home_dps')
    page.click('#citysw'); page.click('[data-c=MKS]'); page.wait_for_selector('#citysw'); shot(page, '02_home_mks')
    page.goto(BASE + '#/booking?category=grooming'); page.wait_for_selector('#res .card'); shot(page, '03_search_mks')
    page.click('#res .card >> nth=0'); page.wait_for_timeout(1000); page.click('a[href*="#/book/"] >> nth=0')
    page.wait_for_selector('.session'); page.click('.session:not(.full) >> nth=0'); shot(page, '04_book_mks')
    page.click('#go'); page.wait_for_selector('#ok'); page.click('#ok'); page.wait_for_selector('text=Pembayaran berhasil'); shot(page, '05_paid')
    page.goto(BASE + '#/consult/new'); page.wait_for_selector('input[name=vet]'); shot(page, '06_vets_all_cities')
    page.goto(BASE + '#/activity?t=up'); page.wait_for_timeout(1500); shot(page, '07_activity')
    page.goto(BASE + '#/notifications'); page.wait_for_timeout(1000); shot(page, '08_notif_home')
    page.goto(BASE + '#/account'); page.wait_for_timeout(800); shot(page, '09_account')
    # register in Makassar
    page.evaluate('localStorage.removeItem("pc_token"); localStorage.removeItem("pc_user")')
    page.goto(BASE + '#/register'); page.wait_for_selector('[name=shard]'); shot(page, '10_register_city')
    # command center
    page.set_viewport_size({'width': 1280, 'height': 860})
    page.goto(BASE + '#/master'); page.wait_for_selector('#f'); page.fill('[name=email]', 'pusat@pawcare.test'); page.fill('[name=password]', 'pusat12345'); page.click('#f .btn')
    page.wait_for_selector('text=Per kota'); shot(page, '11_master_dash')
    page.goto(BASE + '#/master/cities'); page.wait_for_selector('text=Tambah kota'); shot(page, '12_master_cities')
    page.goto(BASE + '#/master/broadcast'); page.wait_for_selector('#fs'); page.select_option('#fs [name=key]', 'booking_fee'); page.fill('#fs [name=value]', '7000'); page.click('#fs .btn'); page.wait_for_selector('#rs .badge'); shot(page, '13_master_broadcast')
    page.goto(BASE + '#/master/dinas'); page.wait_for_timeout(1500); shot(page, '14_master_dinas')
    b.close()
print('errors:', len(errors)); [print(' ', e) for e in errors[:20]]
sys.exit(1 if errors else 0)
