#!/usr/bin/env bash
# Renderiza el video final: imagen (Remotion) + música (scripts/musica.py) + mezcla (ffmpeg).
#   bash scripts/render.sh            → out/mi-wrapped.mp4
#   bash scripts/render.sh --borrador → más rápido, a media resolución, para revisar
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p out

# python con numpy y scipy (para la música)
PY=""
for c in "${PYTHON:-}" python3 /usr/bin/python3 python; do
  [ -n "$c" ] && "$c" -c "import numpy, scipy" 2>/dev/null && { PY="$c"; break; }
done
[ -n "$PY" ] || { echo "Falta numpy/scipy: pip3 install numpy scipy"; exit 1; }

DATA=public/wrapped.json; [ -f "$DATA" ] || DATA=public/ejemplo.json
read -r N R < <(python3 -c "import json;t=[l['tipo'] for l in json.load(open('$DATA'))['laminas']];print(len(t), t.index('rounds') if 'rounds' in t else -1)")
CARD=$(sed -n 's/^export const CARD_S = \([0-9.]*\).*/\1/p' src/anim.ts)   # segundos por lámina
echo "Datos: $DATA · $N láminas de $CARD s"

EXTRA=(--crf 16 --x264-preset slow)
[ "${1:-}" = "--borrador" ] && EXTRA=(--crf 28 --scale 0.5)

npx remotion render Wrapped out/video-mudo.mp4 --codec h264 "${EXTRA[@]}" --log error
"$PY" scripts/musica.py --laminas "$N" --rounds "$R" --card "$CARD" --out out/musica.wav
ffmpeg -y -loglevel error -i out/video-mudo.mp4 -i out/musica.wav -map 0:v -map 1:a -c:v copy \
  -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:a aac -b:a 256k -shortest -movflags +faststart out/mi-wrapped.mp4
rm -f out/video-mudo.mp4
"$PY" scripts/revisar_audio.py out/mi-wrapped.mp4 --laminas "$N" --rounds "$R" --card "$CARD" || echo "Revisa el audio antes de publicar."
echo "Listo: out/mi-wrapped.mp4"
