#!/usr/bin/env bash
# Kirim kode backend yang SAMA ke semua proyek Apps Script kota sekaligus (pakai clasp).
#
# Persiapan sekali:
#   npm i -g @google/clasp
#   cp tools/cities.example.txt tools/cities.txt   # isi: KODE  SCRIPT_ID
#   Login tiap akun kota (sekali per akun, membuka browser):
#     ./tools/deploy-cities.sh login DPS
#
# Setiap rilis:
#   ./tools/deploy-cities.sh push          # push ke semua kota
#   ./tools/deploy-cities.sh push MKS      # hanya satu kota
#
# Catatan: kredensial tiap akun disimpan terpisah di .clasp-homes/<KODE> (sudah di .gitignore).
# Setelah push, buat versi baru di tiap proyek: Deploy → Manage deployments → Edit → New version.
set -euo pipefail
cd "$(dirname "$0")/.."
LIST=tools/cities.txt
[ -f "$LIST" ] || { echo "Buat $LIST dulu (lihat tools/cities.example.txt)"; exit 1; }
cmd=${1:-push}; only=${2:-}

while read -r code sid; do
  [[ -z "${code:-}" || "$code" == \#* ]] && continue
  [[ -n "$only" && "$only" != "$code" ]] && continue
  home="$PWD/.clasp-homes/$code"; mkdir -p "$home"
  if [ "$cmd" = "login" ]; then
    echo "== Login akun Google untuk $code"; HOME="$home" clasp login; continue
  fi
  tmp=$(mktemp -d)
  cp backend/*.gs backend/appsscript.json "$tmp/"
  printf '{"scriptId":"%s","rootDir":"."}\n' "$sid" > "$tmp/.clasp.json"
  echo "== Push $code ($sid)"
  (cd "$tmp" && HOME="$home" clasp push --force) && echo "   OK $code" || echo "   GAGAL $code"
  rm -rf "$tmp"
done < "$LIST"
