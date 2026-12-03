// Arma la película: cada lámina dura CARD_S y entra sobre la anterior con su transición.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {CARD_S, TRANS_S, clamp} from './anim';
import {LaminaVista} from './Laminas';
import type {Transicion, Wrapped as W} from './tipos';

// Ningún fondo usa el naranja de Clawd (#D97757): se perdería contra el fondo.
const PALETA = ['#121212', '#2B59C3', '#E5267A', '#0E7C66', '#1F1F1F', '#B91C1C', '#0B5FA5', '#14532D'];
const ROTA: Transicion[] = ['subir', 'iris', 'lado', 'cortina', 'zoom'];

const Entrada: React.FC<{tipo: Transicion; children: React.ReactNode}> = ({tipo, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = interpolate(f, [0, TRANS_S * fps], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const st: React.CSSProperties =
    tipo === 'subir' ? {transform: `translateY(${(1 - p) * 100}%)`}
    : tipo === 'lado' ? {transform: `translateX(${(1 - p) * 100}%)`}
    : tipo === 'iris' ? {clipPath: `circle(${p * 150}% at 50% 92%)`}
    : tipo === 'cortina' ? {clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`}
    : {clipPath: `inset(${(1 - p) * 42}% ${(1 - p) * 38}% round ${(1 - p) * 30}px)`, transform: `scale(${1.25 - 0.25 * p})`};
  return <AbsoluteFill style={st}>{children}</AbsoluteFill>;
};

/** Barras de progreso arriba, como en las historias. */
const Progreso: React.FC<{n: number}> = ({n}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps / CARD_S;
  return (
    <div style={{position: 'absolute', top: 60, left: 50, right: 50, display: 'flex', gap: 8}}>
      {Array.from({length: n}, (_, i) => (
        <div key={i} style={{flex: 1, height: 7, borderRadius: 4, background: 'rgba(255,255,255,.3)', overflow: 'hidden', mixBlendMode: 'difference'}}>
          <div style={{height: '100%', width: `${Math.min(1, Math.max(0, t - i)) * 100}%`, background: '#fff'}} />
        </div>
      ))}
    </div>
  );
};

export const Wrapped: React.FC<W> = (w) => {
  const {fps} = useVideoConfig();
  const card = CARD_S * fps;
  const paleta = w.paleta?.length ? w.paleta : PALETA;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {w.laminas.map((l, i) => (
        <Sequence key={i} from={Math.max(0, i * card - (i ? TRANS_S * fps : 0))} durationInFrames={card + TRANS_S * fps}>
          <Entrada tipo={i === 0 ? 'zoom' : l.transicion ?? ROTA[i % ROTA.length]}>
            <Sequence from={i ? TRANS_S * fps : 0} layout="none">
              <LaminaVista l={l} fondo={l.fondo ?? (l.tipo === 'familia' ? '#121212' : paleta[i % paleta.length])} anio={w.anio} />
            </Sequence>
          </Entrada>
        </Sequence>
      ))}
      <Progreso n={w.laminas.length} />
    </AbsoluteFill>
  );
};
