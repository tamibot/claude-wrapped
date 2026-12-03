#!/usr/bin/env bash
# Baja logos de simpleicons.org a public/logos/<slug>.svg (en su color de marca).
#   bash scripts/logos.sh n8n gmail github googlesheets
# Busca el slug en https://simpleicons.org. Los que no existan se saltan: la lámina usa iniciales.
set -u
cd "$(dirname "$0")/.."
mkdir -p public/logos
for s in "$@"; do
  if curl -fsS "https://cdn.simpleicons.org/$s" -o "public/logos/$s.svg"; then
    echo "ok  $s → logos/$s.svg"
  else
    rm -f "public/logos/$s.svg"; echo "no  $s (sin logo, quedará con iniciales)"
  fi
  sleep 0.3
done
