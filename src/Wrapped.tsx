// Arma la película: cada lámina dura CARD_S y entra sobre la anterior con su transición.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {CARD_S, Desfase, PORTADA_S, TRANS_S, clamp} from './anim';
import {Clawd} from './Clawd';
import {LaminaVista} from './Laminas';
import type {Transicion, Wrapped as W} from './tipos';

// Los fondos del video original, en el orden de public/ejemplo.json (uno por lámina).
// Ninguno es del naranja de Clawd (#D97757): se perdería contra el fondo.
const PALETA = [
  '#0d0d0d', '#1B1035', '#111111', '#0E1628', 'linear-gradient(180deg, #070B2E, #1A2580)',
  '#FFD23F', '#C6FF3D', '#232F3E', '#0F2A2A', '#F1E6CF',
  'linear-gradient(180deg, #1E5137, #121212 48%)', '#B3122A', '#E9F1FF', 'linear-gradient(180deg, #050A1F, #0B1A40)', '#111111',
];
const ROTA: Transicion[] = ['iris', 'subir', 'cortina', 'lado', 'iris', 'zoom', 'subir', 'lado', 'cortina', 'iris', 'subir', 'zoom', 'lado', 'cortina', 'iris'];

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

/** Portada: el primer cuadro dice «Claude Wrapped 2026», para que la miniatura del reel o la historia
 *  se entienda sola. Se va en el último cuarto de segundo y deja ver la intro. */
const Portada: React.FC<{anio: number}> = ({anio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const op = interpolate(f, [(PORTADA_S - 0.25) * fps, PORTADA_S * fps], [1, 0], clamp);
  if (op <= 0) return null;
  return (
    <AbsoluteFill style={{background: '#0d0d0d', opacity: op, padding: '170px 80px', color: '#fff',
      fontFamily: 'Inter, "SF Pro Display", system-ui, sans-serif'}}>
      <div style={{fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 48, color: '#C6FF3D'}}>$ claude wrapped --year {anio}</div>
      <div style={{fontSize: 224, fontWeight: 900, lineHeight: 0.9, letterSpacing: '-0.045em', marginTop: 110}}>
        Claude<br /><span style={{color: '#E8835F'}}>Wrapped</span><br /><span style={{color: '#C6FF3D'}}>{anio}</span>
      </div>
      <div style={{fontSize: 58, fontWeight: 800, marginTop: 56, opacity: 0.85}}>Mi año con Claude Code</div>
      <Clawd accion="saludar" ancho={560} entra={-5} actua={99} sinSombra style={{left: 260, bottom: 110}} />
    </AbsoluteFill>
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
          <Entrada tipo={l.transicion ?? ROTA[i % ROTA.length]}>
            <Desfase.Provider value={i ? TRANS_S * fps : 0}>
              <LaminaVista l={l} fondo={l.fondo ?? paleta[i % paleta.length]} anio={w.anio} />
            </Desfase.Provider>
          </Entrada>
        </Sequence>
      ))}
      <Progreso n={w.laminas.length} />
      {w.portada !== false && <Portada anio={w.anio} />}
    </AbsoluteFill>
  );
};
