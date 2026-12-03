#!/usr/bin/env python3
"""
rewrite_order_links.py — ubah tombol "Pesan/Order" di halaman pemasaran (yang dulu membuka WhatsApp)
menjadi tautan order di aplikasi: /app/#/layanan/<KODE>. Tautan konsultasi umum tetap ke WhatsApp.
Aman dijalankan ulang. Jalankan dari akar repo:  python3 scripts/rewrite_order_links.py
"""
import glob
import html
import os
import re
import urllib.parse

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
WA = r'https://wa\.me/\+?6285935201571'

LOMBA = {'esai': 'ESAI', 'esai untuk lomba': 'ESAI', 'karya tulis ilmiah': 'KTI', 'kti': 'KTI', 'infografis': 'INFOGRAFIS', 'poster': 'POSTER',
         'business plan': 'BP', 'proposal pendanaan': 'PROPOSAL', 'program kreativitas mahasiswa': 'PKM', 'pkm': 'PKM', 'opsi': 'OPSI',
         'fiksi': 'FIKSI', 'penulisan fiksi': 'FIKSI'}
BEA = {'esai beasiswa': 'ESAI', 'cv beasiswa': 'CV', 'study plan': 'SP', 'personal statement': 'PS', 'proposal rencana kontribusi': 'PRK',
       'design portofolio': 'PORTO', 'draft surat rekomendasi': 'REKOM'}
KON = [('pengajuan hk', 'KON-HKI'), ('design ppt', 'KON-PPT'), ('transkrip', 'KON-TRANSKRIP'), ('turnitin', 'KON-TURNITIN'), ('prototype', 'KON-PROTOTYPE'),
       ('design poster', 'KON-POSTER'), ('design infog', 'KON-INFOGRAFIS'), ('enumerator', 'KON-ENUMERATOR'), ('parafrase', 'KON-PARAFRASE'), ('banner', 'KON-BANNER'),
       ('project plan', 'KON-PROJECTPLAN'), ('pembuatan ro', 'KON-PROJECTPLAN'), ('portofolio', 'KON-PORTOFOLIO'), ('penyusunan t', 'KON-TOR'), ('profil', 'KON-PROFIL'),
       ('design modul', 'KON-DESIGN-MODUL'), ('curriculum', 'KON-CV'), ('pembuatan cu', 'KON-CV'), ('layanan modul', 'KON-MODUL'), ('daftar pusta', 'KON-MENDELEY'),
       ('perancangan', 'KON-INOVASI'), ('business model', 'KON-BMC'), ('systematic review', 'KON-SR'), ('analisis data', 'KON-ANALISIS'), ('artikel', 'KON-ARTIKEL')]
PRESS = {'paket mandiri': 'PRS-MANDIRI', 'paket profesional': 'PRS-PRO', 'paket lengkap': 'PRS-LENGKAP', 'bachelor edition': 'PRS-BACHELOR',
         'master edition': 'PRS-MASTER', 'doctoral edition': 'PRS-DOKTOR'}
REVIEW_PAGE = [('esai untuk lomba', 'LMB-REV-ESAI'), ('karya tulis ilmiah', 'LMB-REV-KTI'), ('infografis', 'LMB-REV-INFOGRAFIS'), ('poster', 'LMB-REV-POSTER'),
               ('business plan', 'LMB-REV-BP'), ('proposal pendanaan', 'LMB-REV-PROPOSAL'), ('program kreativitas', 'LMB-REV-PKM'), ('olimpiade penelitian', 'LMB-REV-OPSI'),
               ('penulisan fiksi', 'LMB-REV-FIKSI'), ('esai beasiswa', 'BEA-REV-ESAI'), ('cv beasiswa', 'BEA-REV-CV'), ('study plan', 'BEA-REV-SP'),
               ('personal statement', 'BEA-REV-PS'), ('proposal rencana', 'BEA-REV-PRK'), ('design portofolio', 'BEA-REV-PORTO'), ('surat rekomendasi', 'BEA-REV-REKOM')]


KONSULTAN_PAGE = [('pengajuan hki', 'KON-HKI'), ('design ppt', 'KON-PPT'), ('transkrip verbatim', 'KON-TRANSKRIP'), ('cek turnitin', 'KON-TURNITIN'),
                  ('design prototype', 'KON-PROTOTYPE'), ('design poster', 'KON-POSTER'), ('design infografis', 'KON-INFOGRAFIS'), ('enumerator penelitian', 'KON-ENUMERATOR'),
                  ('parafrase', 'KON-PARAFRASE'), ('design banner', 'KON-BANNER'), ('project plan', 'KON-PROJECTPLAN'), ('design portofolio', 'KON-PORTOFOLIO'),
                  ('penyusunan tor', 'KON-TOR'), ('design profil lembaga', 'KON-PROFIL'), ('design modul', 'KON-DESIGN-MODUL'), ('curriculum vitae', 'KON-CV'),
                  ('modul', 'KON-MODUL'), ('daftar pustaka mendeley', 'KON-MENDELEY'), ('perancangan inovasi', 'KON-INOVASI'), ('business model', 'KON-BMC'),
                  ('proposal pendanaan', 'KON-PROPOSAL'), ('personal statement', 'BEA-PS'), ('proposal rencana kontribusi', 'BEA-PRK'), ('surat rekomendasi', 'BEA-REKOM'),
                  ('systematic review', 'KON-SR'), ('analisis data kuantitatif', 'KON-ANALISIS'), ('konversi skripsi', 'KON-ARTIKEL')]


def nearest(ctx, table):
    ctx = ctx.lower()
    best = None
    for key, code in table:
        i = ctx.rfind(key)
        if i < 0:
            continue
        end = i + len(key)
        if best is None or end > best[0] or (end == best[0] and len(key) > best[2]):
            best = (end, code, len(key))
    return best[1] if best else None


def code_for(page, text, context):
    t = text.lower().strip().rstrip('.')
    base = os.path.basename(page)
    m = re.match(r'bimbingan chat (.+)', t)
    if m and m.group(1) in LOMBA:
        return 'LMB-CHAT-' + LOMBA[m.group(1)]
    m = re.match(r'pendampingan (.+)', t)
    if m:
        k = m.group(1)
        if 'lomba' in page and k in LOMBA:
            return 'LMB-' + LOMBA[k]
        if 'beasiswa' in page and k in BEA:
            return 'BEA-' + BEA[k]
        if 'tugas-akhir' in page:
            return {'penelitian': 'TA-PENELITIAN', 'kuesioner penelitian': 'TA-KUESIONER', 'pedoman wawancara penelitian': 'TA-WAWANCARA'}.get(k)
    m = re.match(r'halo admin primajana, saya ingin review (.+)', t)
    if m and m.group(1) in LOMBA:
        return 'LMB-REV-' + LOMBA[m.group(1)]
    m = re.match(r'review (.+)', t)
    if m and m.group(1) in BEA:
        return 'BEA-REV-' + BEA[m.group(1)]
    if 'sebagai narasumber' in t:
        return 'KOL-NARASUMBER'
    if 'sebagai juri' in t:
        return 'KOL-JURI'
    m = re.match(r'saya ingin memesan (.+)', t)
    if m and m.group(1) in PRESS:
        return PRESS[m.group(1)]
    m = re.match(r'halo admin primajana center, saya tertarik dengan layanan (.+)', t)
    if m and m.group(1) != 'anda':
        k = 'layanan ' + m.group(1) if m.group(1) == 'modul' else m.group(1)
        for key, code in KON:
            if key in k:
                return code
    if not t and base == 'review.html':
        return nearest(context, REVIEW_PAGE)
    if not t and base == 'konsultan.html':
        ctx = context[-220:]
        return nearest(ctx, KONSULTAN_PAGE) if re.search(r'Rp\s?\d', ctx) else None
    return None


def strip(s):
    return html.unescape(re.sub(r'<[^>]+>', ' ', s))


def main():
    files = ['konsultan.html', 'review.html', 'landing-press.html', 'press/index.html'] + glob.glob('layanan/*.html')
    total = 0
    for rel in files:
        p = os.path.join(ROOT, rel)
        t = open(p, encoding='utf-8').read()
        out, last, n = [], 0, 0
        for m in re.finditer(r'href="(' + WA + r'(?:\?text=([^"]*))?)"', t):
            text = urllib.parse.unquote(m.group(2) or '')
            ctx = strip(t[max(0, m.start() - 900):m.start()])[-400:]
            code = code_for(rel, text, ctx)
            out.append(t[last:m.start()])
            if code:
                out.append('href="/app/#/layanan/' + code + '"')
                n += 1
            else:
                out.append(m.group(0))
            last = m.end()
        out.append(t[last:])
        new = ''.join(out)
        # Portal pelanggan Mayar → akun terpadu
        new = new.replace('https://primajana.myr.id/portal', '/app/')
        if new != t:
            open(p, 'w', encoding='utf-8').write(new)
        total += n
        print('%-28s %3d tombol order → aplikasi' % (rel, n))
    print('Total:', total)


if __name__ == '__main__':
    main()
