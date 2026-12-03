#!/usr/bin/env python3
"""Revisa el audio del video sin tener que escucharlo (igual, escúchalo antes de publicar).

    python3 scripts/revisar_audio.py out/mi-wrapped.mp4 --laminas 15 --rounds 11

Comprueba:
  · volumen integrado cerca de -14 LUFS (lo que esperan Instagram, TikTok y YouTube) y pico < -1 dBTP
  · que no haya silencios largos fuera del final
  · que cada golpe de los rounds y el platillo del final caigan a ±40 ms de su cuadro
Sale con código 1 si algo falla.
"""
import argparse, re, subprocess, sys
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('video')
ap.add_argument('--laminas', type=int, required=True)
ap.add_argument('--rounds', type=int, default=-1)
ap.add_argument('--card', type=float, default=6.0, help='segundos por lámina')
a = ap.parse_args()
CARD, SR = a.card, 48000
mal = []

r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', a.video, '-map', '0:a', '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                   capture_output=True, text=True).stderr
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])
pk = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)[-1])
print(f'volumen {I:.1f} LUFS · pico {pk:.1f} dBTP')
if abs(I + 14) > 1.5: mal.append(f'volumen {I:.1f} LUFS, se esperaba -14 ± 1,5')
if pk > -1: mal.append(f'pico {pk:.1f} dBTP: puede saturar')

pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.video, '-map', '0:a', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'],
                     capture_output=True).stdout
x = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
env = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, 'same'))  # energía en ventanas de 10 ms

# silencios de más de 1 s antes de los últimos 3 s
quieto = env < 10 ** (-50 / 20)
run = 0
for i, q in enumerate(quieto[: -3 * SR]):
    run = run + 1 if q else 0
    if run == SR:
        mal.append(f'silencio de más de 1 s cerca de {i / SR:.1f} s')
        break


def golpe(t, nombre):
    """El ataque más fuerte en ±120 ms de t debe estar a ≤ 40 ms."""
    i0, i1 = int((t - .12) * SR), int((t + .12) * SR)
    d = np.diff(env[i0:i1])
    pico = (i0 + int(np.argmax(d))) / SR
    ok = abs(pico - t) <= .04
    print(f'{"ok " if ok else "MAL"} {nombre}: esperado {t:.2f} s, sonó {pico:.2f} s')
    if not ok: mal.append(f'{nombre} desfasado {1000 * (pico - t):+.0f} ms')


if a.rounds >= 0:
    for k, t in enumerate((1.45, 2.25, 3.05, 3.85)):
        golpe(a.rounds * CARD + t, f'golpe {k + 1} de los rounds')
golpe((a.laminas - 1) * CARD + 4.6, 'choque de pinza del final')

print('\n'.join(['', 'Problemas:'] + mal) if mal else 'Audio OK')
sys.exit(1 if mal else 0)
