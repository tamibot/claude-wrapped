"""Pista del wrapped hecha con código (sin APIs ni licencias): cada lámina son 3 compases exactos
(láminas de 5,5 s → 131 BPM; de 6 s → 120 BPM), así los cortes caen en el tiempo fuerte sin que el tempo se acelere.

    python3 scripts/musica.py --laminas 15 --rounds 11 --out out/musica.wav

Mapa: lámina 1 sólo pad y arpegio · resto banda completa · la lámina `--rounds` (si hay) cambia el bombo
por cuatro golpes sincronizados con las citas · la última lleva platillo en el choque de pinza (4,6 s)
y se apaga en los últimos 2 s. Necesita numpy y scipy (`pip3 install numpy scipy`).
"""
import argparse
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

ap = argparse.ArgumentParser()
ap.add_argument('--laminas', type=int, default=15)
ap.add_argument('--rounds', type=int, default=-1, help='índice (desde 0) de la lámina de rounds')
ap.add_argument('--out', default='out/musica.wav')
ap.add_argument('--card', type=float, default=5.5, help='segundos por lámina (CARD_S de src/anim.ts)')
A = ap.parse_args()
SR, CARD, N_CARDS = 48000, A.card, A.laminas
DUR = CARD * N_CARDS
COMPASES = 3                 # con 4 compases y láminas de 6 s la música sonaba acelerada (160 BPM)
BEAT = CARD / (4 * COMPASES)
rng = np.random.default_rng(7)
L = np.zeros(int(DUR * SR)); R = np.zeros_like(L)

def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); n = min(len(sig), len(L) - i)
    if n > 0:
        L[i:i + n] += sig[:n] * gain * (1 - pan) ** .5 / 2 ** -.5 / 2 ** .5
        R[i:i + n] += sig[:n] * gain * (1 + pan) ** .5 / 2 ** -.5 / 2 ** .5

def filt(x, kind, f, order=2):
    return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x)

def tt(d): return np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def kick():
    t = tt(.35); f = 45 + 85 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
def clap():
    t = tt(.15); return filt(rng.standard_normal(len(t)), 'bandpass', [900, 2500]) * np.exp(-t * 30)
def hat():
    t = tt(.05); return filt(rng.standard_normal(len(t)), 'highpass', 7000) * np.exp(-t * 90)
def crash(d=1.8):
    t = tt(d); return filt(rng.standard_normal(len(t)), 'highpass', 4000) * np.exp(-t * 2.5)
def saw(m, d, harm=8):
    t = tt(d); return sum(np.sin(2 * np.pi * hz(m) * k * t) / k for k in range(1, harm + 1))
def bass(m, d):
    t = tt(d); return filt(saw(m, d, 6), 'lowpass', 500) * np.minimum(1, t * 200) * np.exp(-t * 3)
def pluck(m):
    t = tt(.3); x = np.sin(2 * np.pi * hz(m) * t) + .3 * np.sin(4 * np.pi * hz(m) * t)
    return x * np.exp(-t * 14) * np.minimum(1, t * 400)
def pad(chord, d):
    t = tt(d); x = sum(saw(m + det, d, 5) for m in chord for det in (-.08, .08))
    env = np.minimum(1, t / .4) * np.minimum(1, (d - t) / .3)
    return filt(x, 'lowpass', 1400) * env
def whoosh(d=.45):
    t = tt(d); x = rng.standard_normal(len(t)) * (t / d) ** 2
    return filt(x, 'bandpass', [600, 5000])

# C · G · Am · F (un acorde por compás)
PROG = [[60, 64, 67], [59, 62, 67], [57, 60, 64], [57, 60, 65]]
ROOT = [36, 43, 45, 41]
padL = np.zeros_like(L); padR = np.zeros_like(L)

for c in range(N_CARDS):
    t0 = c * CARD
    full = c not in (0,)
    for b in range(COMPASES):
        nb = c * COMPASES + b                     # compás global: la progresión sigue de lámina en lámina
        tb = t0 + b * 4 * BEAT; ch = PROG[nb % 4]
        p = pad(ch, 4 * BEAT + .3); i = int(tb * SR); n = min(len(p), len(L) - i)
        padL[i:i + n] += p[:n]; padR[i:i + n] += p[:n]
        for s in range(16):                       # arpegio en semicorcheas
            m = (ch + [ch[0] + 12])[s % 4] + 12
            add(pluck(m), tb + s * BEAT / 4, .16 if full else .11, pan=.35 if s % 2 else -.35)
        if not full:
            continue
        for k in range(4):
            tk = tb + k * BEAT
            if c != A.rounds:                           # en las peleas no hay bombo: los golpes son el ritmo
                add(kick(), tk, .9)
            if k in (1, 3) and c != A.rounds:
                add(clap(), tk, .35)
            add(hat(), tk + BEAT / 2, .18, pan=.2)
            add(bass(ROOT[nb % 4], BEAT / 2), tk + BEAT / 2, .32)
    if c > 0:
        add(whoosh(), t0 - .45, .12)              # paso de lámina
    if c == 1:
        add(crash(), t0, .25)

# 12 · peleas: un golpe por round, en el frame en que la cita choca (1,45 · 2,25 · 3,05 · 3,85 s)
for t in ((1.45, 2.25, 3.05, 3.85) if A.rounds >= 0 else ()):
    t += A.rounds * CARD
    add(kick(), t, 1.2); add(filt(rng.standard_normal(int(.25 * SR)), 'lowpass', 3000) * np.exp(-tt(.25) * 14), t, .5)
# 15 · choque de pinza (4,6 s)
add(crash(2.5), (N_CARDS - 1) * CARD + 4.6, .35); add(kick(), (N_CARDS - 1) * CARD + 4.6, 1.1)

# reverb simple en pad y arpegio
ir = rng.standard_normal(int(1.6 * SR)) * np.exp(-tt(1.6) * 4); ir /= np.abs(ir).sum() ** .5 * 6
L += padL * .07 + fftconvolve(padL * .07, ir)[:len(L)]
R += padR * .07 + fftconvolve(padR * .07, ir[::-1])[:len(R)]

st = np.stack([L, R], 1)
st *= np.minimum(1, np.linspace(DUR, 0, len(L)) / 2.0)[:, None]   # se apaga en los últimos 2 s
st /= np.abs(st).max() * 1.12
wavfile.write(A.out, SR, (st * 32767).astype(np.int16))
print(A.out, round(DUR, 2), 's')
