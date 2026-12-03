// Clawd en pixel art. Cada acción es FINITA: entra, hace una cosa y queda quieto (nada en bucle).
import React from 'react';
import {interpolate, spring, useVideoConfig, Easing} from 'remotion';
import {useFrame} from './anim';

export type Accion =
  | 'saludar' | 'cafe' | 'trotar' | 'saltar' | 'dormir' | 'cargar' | 'bailar'
  | 'ko' | 'chocar' | 'linterna' | 'sudar' | 'pensar' | 'escribir';

export type Accesorio =
  | 'gorro' | 'audifonos' | 'casco' | 'vincha' | 'lazo' | 'corbata' | 'lentes'
  | 'celular' | 'medalla' | 'guantes' | 'caja' | 'linterna';

const K = '#141413';
const R = (x: number, y: number, w: number, h: number, f: string, k?: string) => (
  <rect key={k ?? `${x}-${y}-${w}-${h}-${f}`} x={x} y={y} width={w} height={h} fill={f} />
);

const ACC: Record<Accesorio, React.ReactNode> = {
  gorro: <g key="gorro"><polygon points="1.5,1 12.5,1 15.5,-5" fill="#7CF2FF" /><circle cx="15.6" cy="-5.2" r=".9" fill="#fff" /></g>,
  audifonos: <g key="aud"><path d="M0.6 3V0.5Q7 -3.5 13.4 0.5V3" stroke={K} strokeWidth=".8" fill="none" />{R(-.3, 2, 1.6, 2.6, '#1ED760')}{R(12.7, 2, 1.6, 2.6, '#1ED760')}</g>,
  casco: <g key="casco">{R(1, -.7, 12, 1.9, '#FFD23F')}{R(.2, .9, 13.6, .6, '#E0A800')}</g>,
  vincha: <g key="vincha">{R(1, 1.2, 12, 1, '#fff')}{R(12.6, 1, 1.4, .6, '#fff')}{R(13.2, 1.6, 1.2, .5, '#fff')}</g>,
  lazo: <g key="lazo"><path d="M6 .6L4.3 -.6V1.8zM8 .6L9.7 -.6V1.8z" fill="#FF4F8B" />{R(6.4, .1, 1.2, 1, '#FF4F8B')}</g>,
  corbata: <path key="corbata" d="M6.4 5.4h1.2l.4 1.6h-2z" fill="#1E3A8A" />,
  lentes: <g key="lentes"><rect x="3.2" y="2.6" width="2.6" height="2.6" fill="none" stroke={K} strokeWidth=".4" /><rect x="8.2" y="2.6" width="2.6" height="2.6" fill="none" stroke={K} strokeWidth=".4" />{R(5.8, 3.5, 2.4, .4, K)}</g>,
  celular: <g key="cel">{R(13.3, 1.2, 1.6, 2.8, '#111')}{R(13.6, 1.6, 1, 1.8, '#7CF2FF')}</g>,
  medalla: <g key="medalla">{R(6.6, 4.4, .8, 1.3, '#E5267A')}<circle cx="7" cy="6.3" r=".9" fill="#FFD23F" stroke={K} strokeWidth=".2" /></g>,
  guantes: null,
  caja: <g key="caja">{R(14.2, 2.5, 6.5, 5.5, '#C68B4E')}{R(14.2, 2.5, 6.5, 1, '#A86F35')}</g>,
  linterna: <g key="lint">{R(14.6, 3, 2.2, 2.6, '#FFD23F')}{R(14.9, 2.3, 1.6, .7, K)}</g>,
};

/** Curva de 0→1→0 entre dos frames (para golpes y gestos que vuelven a su sitio). */
const vaiven = (f: number, a: number, b: number) =>
  f < a || f > b ? 0 : Math.sin(((f - a) / (b - a)) * Math.PI);

export const Clawd: React.FC<{
  accion?: Accion;
  acc?: Accesorio[];
  color?: string;
  ancho?: number;
  /** segundos dentro de la lámina en que aterriza */
  entra?: number;
  /** segundos en que empieza su acción */
  actua?: number;
  dice?: string;
  style?: React.CSSProperties;
  sinSombra?: boolean;
}> = ({accion = 'saludar', acc = [], color = '#D97757', ancho = 300, entra = 0.5, actua = 1.6, dice, style, sinSombra}) => {
  const frame = useFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const f0 = entra * fps, fa = actua * fps;
  const O = color;
  const accs = new Set<string>(acc);
  if (accion === 'dormir') accs.add('gorro');
  if (accion === 'cargar') accs.add('caja');
  if (accion === 'linterna') accs.add('linterna');
  if (accion === 'ko') accs.add('guantes');

  // Llegada del video original: sube desde abajo, se estira, aplasta al tocar el suelo y se acomoda (1,05 s).
  const k = [0, 0.55, 0.72, 0.86, 1].map((x) => f0 + x * 1.05 * fps);
  const o = {...{extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const, easing: Easing.bezier(0.3, 0, 0.3, 1)};
  const y = interpolate(frame, k, [1100, -59, 0, 0, 0], o);
  let sx = interpolate(frame, k, [0.92, 0.96, 1.12, 0.97, 1], o);
  let sy = interpolate(frame, k, [1.1, 1.07, 0.86, 1.03, 1], o);
  let tx = 0, ty = 0, rot = 0, scale = 1;

  // Parpadeo dos veces y respiración corta.
  const parpadeo = [2.2, 4.6].some((s) => t > s && t < s + 0.1) ? 0.12 : 1;
  const resp = t > 2.6 && t < 5.4 ? Math.sin((t - 2.6) * 4) * 0.012 : 0;
  sx += resp; sy -= resp;

  let brazoDer: React.ReactNode = R(13, 3, 1, 2, O, 'aR');
  let brazoIzq: React.ReactNode = R(0, 3, 1, 2, O, 'aL');
  let piernas = [0, 0, 0, 0];
  let ojos = 'normal';
  let extra: React.ReactNode = null;

  const pasos = (desde: number, hasta: number) => {
    if (frame < desde || frame > hasta) return;
    const p = Math.floor((frame - desde) / (fps * 0.12)) % 2;
    piernas = p ? [-0.8, 0, -0.8, 0] : [0, -0.8, 0, -0.8];
    ty -= p ? 4 : 0;
  };

  switch (accion) {
    case 'saludar': {
      // levanta el brazo, saluda y lo baja: fuera de esa ventana queda en reposo
      if (frame > fa && frame < fa + 2.2 * fps) {
        const w = Math.sin((frame - fa) / 3.2) * 34;
        brazoDer = <g key="w" transform={`rotate(${-Math.abs(w)} 13 3)`}>{R(13, 1, 1, 2, O)}{R(14, -.2, 1, 2, O)}</g>;
      }
      break;
    }
    case 'cafe': {
      const s = vaiven(frame, fa, fa + 1.1 * fps) + vaiven(frame, fa + 2.4 * fps, fa + 3.5 * fps);
      brazoDer = (
        <g key="sip" transform={`translate(${-2.2 * s} ${-1.6 * s}) rotate(${-28 * s} 15 4)`}>
          {R(13, 3, 1, 2, O)}{R(14, 3.6, 3, 2.6, '#fff')}{R(17, 4.1, .8, 1.4, '#fff')}
          <g opacity={0.5 + 0.5 * Math.sin(t * 3)}>{R(14.8, 2 - (t % 1), .4, 1.1, '#fff')}{R(16, 1.6 - ((t + .5) % 1), .4, 1.3, '#fff')}</g>
        </g>
      );
      break;
    }
    case 'trotar':
      pasos(fa, fa + 3.2 * fps);
      accs.add('vincha');
      break;
    case 'saltar': {
      const h = vaiven(frame, fa, fa + 0.5 * fps) + vaiven(frame, fa + 0.9 * fps, fa + 1.4 * fps);
      ty -= h * 120; sy += h * 0.06; sx -= h * 0.04;
      break;
    }
    case 'dormir':
      ojos = 'dormido';
      extra = [0, 1, 2].map((i) => {
        const z = (t - actua - i * 0.7) / 1.8;
        if (z < 0 || z > 1) return null;
        return <text key={i} x={14 + z * 4} y={-1 - z * 6} fontSize={2.4 + z} fontWeight={900} fill="#fff" opacity={1 - z}>z</text>;
      });
      break;
    case 'cargar':
      pasos(fa, fa + 3 * fps);
      tx += interpolate(frame, [fa, fa + 3 * fps], [0, 180], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
      break;
    case 'bailar': {
      const on = frame > fa && frame < fa + 2.6 * fps;
      rot = on ? Math.sin((frame - fa) / 5) * 8 : 0;
      ty -= on ? Math.abs(Math.sin((frame - fa) / 5)) * 18 : 0;
      brazoIzq = on ? <g key="l">{R(0, 1, 1, 2, O)}{R(-1, 0, 1, 2, O)}</g> : brazoIzq;
      brazoDer = on ? <g key="r">{R(13, 1, 1, 2, O)}{R(14, 0, 1, 2, O)}</g> : brazoDer;
      accs.add('lentes');
      break;
    }
    case 'ko': {
      // tres golpes alternados y caída; los golpes están en `actua` + 0, 0.8, 1.6 s y cae a +2.4 s.
      brazoIzq = R(-1.8, 2.3, 2.6, 2.6, '#E63946', 'gl');
      brazoDer = R(13.2, 2.3, 2.6, 2.6, '#E63946', 'gr');
      [0, 0.8, 1.6].forEach((g, i) => {
        const v = vaiven(frame, fa + g * fps, fa + (g + 0.35) * fps);
        tx += v * (i % 2 ? -50 : 50); rot += v * (i % 2 ? -8 : 8);
      });
      const caer = interpolate(frame, [fa + 2.4 * fps, fa + 2.9 * fps], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)});
      rot += caer * 78; tx += caer * 60; ty -= caer * 40;
      if (caer > 0.3) {
        ojos = 'ko';
        extra = [0, 1, 2].map((i) => {
          const a = t * 3 + (i * Math.PI * 2) / 3;
          return <text key={i} x={7 + Math.cos(a) * 6} y={-2 + Math.sin(a) * 1.5} fontSize={2.4} fill="#FFD23F">★</text>;
        });
      }
      break;
    }
    case 'chocar': {
      const s = interpolate(frame, [fa, fa + 0.6 * fps], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.4))});
      scale = 1 + s * 0.5; ty -= s * 60;
      if (s > 0) {
        brazoIzq = <g key="l">{R(0, 1, 1, 2, O)}{R(-1, 0, 1, 2, O)}</g>;
        brazoDer = <g key="r">{R(13, 1, 1, 2, O)}{R(14, 0, 1, 2, O)}</g>;
      }
      break;
    }
    case 'linterna': {
      const b = interpolate(frame, [fa, fa + 3 * fps], [-12, 14], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
      extra = <path key="haz" d="M16.8 3.8L26 0.6V8.4z" fill="#FFF3B0" opacity={0.8} transform={`rotate(${b} 16.8 4)`} />;
      break;
    }
    case 'sudar':
      extra = [0, 1].map((i) => {
        const d = ((t - actua - i * 1.1) % 2.2) / 2.2;
        if (t < actua || d < 0) return null;
        return <g key={i} opacity={1 - d}>{R(i ? 1.4 : 11.6, -.6 + d * 4, .8, 1.2, '#7CF2FF')}</g>;
      });
      accs.add('casco');
      break;
    case 'escribir': {
      // tipea en una laptop: los brazos se turnan durante 3 s
      const on = frame > fa && frame < fa + 3 * fps;
      const turno = on ? Math.floor((frame - fa) / (fps * 0.09)) % 2 : 0;
      brazoIzq = R(0, 4.4 - (on && turno ? 0.7 : 0), 2, 1, O, 'tl');
      brazoDer = R(12, 4.4 - (on && !turno ? 0.7 : 0), 2, 1, O, 'tr');
      ojos = on ? 'abajo' : ojos;
      extra = <g key="laptop">{R(2.4, 4.6, 9.2, 3.4, '#C9CED6')}{R(1.6, 7.8, 10.8, .8, '#8A9099')}<circle cx="7" cy="6.3" r=".55" fill="#fff" /></g>;
      break;
    }
    case 'pensar': {
      const p = interpolate(frame, [fa, fa + 0.5 * fps], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      brazoDer = <g key="p">{R(13, 3, 1, 2, O)}{R(12, 1.6 + (1 - p), 1, 1.6, O)}</g>;
      break;
    }
  }

  const ojosNodo =
    ojos === 'dormido' ? <g>{R(3.6, 4, 1.8, .5, K)}{R(8.6, 4, 1.8, .5, K)}</g>
    : ojos === 'abajo' ? <g>{R(4, 4, 1, 1.4, K)}{R(9, 4, 1, 1.4, K)}</g>
    : ojos === 'ko' ? <path d="M3.4 2.9l2 2M5.4 2.9l-2 2M8.4 2.9l2 2M10.4 2.9l-2 2" stroke={K} strokeWidth=".55" />
    : <g transform={`translate(0 ${4 * (1 - parpadeo)}) scale(1 ${parpadeo})`}>{R(4, 3, 1, 2, K)}{R(9, 3, 1, 2, K)}</g>;

  // La burbuja nunca sale antes de que Clawd haya llegado, y sube si lleva algo en la cabeza.
  const habla = accion === 'ko' ? actua + 3.2 : Math.max(actua, entra + 1.05) + 0.3; // tras el KO, si es pelea
  const burbuja = dice ? spring({frame: frame - habla * fps, fps, config: {damping: 13, stiffness: 140}}) : 0;
  const sobre = accion === 'chocar' ? 0.75 : accs.has('gorro') ? 0.2 : accs.has('casco') ? 0.06 : 0; // chocar crece hacia arriba

  return (
    <div style={{position: 'absolute', width: ancho, ...style}}>
      {dice && burbuja > 0.01 && (
        <div style={{
          position: 'absolute', zIndex: 2, bottom: '100%', left: '38%', marginBottom: 24 + sobre * ancho, transformOrigin: '30px 100%',
          transform: `translateX(${tx}px) scale(${burbuja})`, opacity: Math.min(1, burbuja * 2), background: '#fff', color: K, padding: '20px 30px', borderRadius: 30,
          fontSize: 42, fontWeight: 850, lineHeight: 1.15, whiteSpace: 'nowrap', boxShadow: '0 10px 0 rgba(0,0,0,.2)',
        }}>
          {dice}
          {/* cola de la burbuja, apuntando a Clawd */}
          <div style={{position: 'absolute', left: 34, top: '100%', width: 0, height: 0,
            borderLeft: '16px solid transparent', borderRight: '16px solid transparent', borderTop: '20px solid #fff'}} />
        </div>
      )}
      <svg viewBox="-2 -3 18 13" shapeRendering="crispEdges" style={{width: '100%', overflow: 'visible',
        transform: `translate(${tx}px, ${y + ty}px) rotate(${rot}deg) scale(${sx * scale}, ${sy * scale})`, transformOrigin: '50% 100%'}}>
        {!sinSombra && <ellipse cx="7" cy="9.15" rx="6.6" ry=".55" fill="#000" opacity={0.22} />}
        {[2, 4, 9, 11].map((x, i) => R(x, 7 + piernas[i], 1, 2, O, `leg${i}`))}
        <g>
          {R(1, 1, 12, 6, O, 'cuerpo')}
          {brazoIzq}{brazoDer}
          {ojosNodo}
          {[...accs].map((k) => ACC[k as Accesorio])}
          {extra}
        </g>
      </svg>
    </div>
  );
};
