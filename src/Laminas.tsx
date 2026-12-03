// Una función por tipo de lámina. Regla de cada una: pregunta corta → número o gráfico → Clawd con su acción.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import {Clawd} from './Clawd';
import {acercar, clamp, contar, crecer, fmt, mascara, pop, subir, tinta} from './anim';
import type {Lamina} from './tipos';

const ACENTO = '#FFD23F';
const LIMA = '#C6FF3D'; // el verde del video original: comando, números y récords sobre fondo oscuro
const CORAL = '#E8835F';
const S: Record<string, React.CSSProperties> = {
  pregunta: {fontSize: 46, fontWeight: 800, lineHeight: 1.25},
  titulo: {fontSize: 96, fontWeight: 900, lineHeight: 0.98, letterSpacing: '-0.03em', marginTop: 36},
  grande: {fontSize: 300, fontWeight: 900, lineHeight: 0.9, letterSpacing: '-0.05em', fontVariantNumeric: 'tabular-nums'},
  unidad: {fontSize: 75, fontWeight: 900, letterSpacing: '-0.02em', lineHeight: 1.05},
  linea: {fontSize: 48, fontWeight: 650, lineHeight: 1.28, marginTop: 36},
};

const Texto: React.FC<{d: number; style?: React.CSSProperties; children: React.ReactNode; tipo?: 'subir' | 'mascara'}> = ({d, style, children, tipo = 'subir'}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return <div style={{...style, ...(tipo === 'mascara' ? mascara(f, fps, d) : subir(f, fps, d))}}>{children}</div>;
};

const NumeroGrande: React.FC<{valor: number; unidad: string; d?: number; color?: string}> = ({valor, unidad, d = 0.6, color}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{marginTop: 60}}>
      <div style={{...S.grande, color, ...acercar(f, fps, d)}}>{fmt(contar(f, fps, d, valor))}</div>
      <Texto d={d + 0.5} style={S.unidad}>{unidad}</Texto>
    </div>
  );
};

/** El color del récord: lima sobre fondo oscuro, tinta sobre claro. */
const destaca = (tinta: string) => (tinta === '#ffffff' ? LIMA : '#141413');

const Barras: React.FC<{l: Extract<Lamina, {tipo: 'barras'}>; color: string}> = ({l, color}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const max = Math.max(...l.items.map((i) => i.valor));
  if (l.orientacion === 'vertical') {
    return (
      <div style={{display: 'flex', alignItems: 'flex-end', gap: 12, height: 620, marginTop: 50}}>
        {l.items.map((it, i) => {
          const p = crecer(f, fps, 0.7 + i * 0.07);
          return (
            <div key={i} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end'}}>
              {it.mostrarValor && <div style={{fontSize: 30, fontWeight: 900, opacity: p, marginBottom: 8}}>{fmt(it.valor)}</div>}
              <div style={{width: '100%', height: `${(it.valor / max) * 88 * p}%`, borderRadius: 10,
                background: it.resaltar ? destaca(color) : color, opacity: it.resaltar ? 1 : 0.35}} />
              <div style={{fontSize: 26, fontWeight: 800, marginTop: 10, opacity: 0.85}}>{it.etiqueta}</div>
            </div>
          );
        })}
      </div>
    );
  }
  return (
    <div style={{marginTop: 50}}>
      {l.items.map((it, i) => {
        const d = 0.7 + i * 0.18;
        const p = crecer(f, fps, d);
        return (
          <div key={i} style={{marginBottom: 26, ...subir(f, fps, d)}}>
            <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 40, fontWeight: 900}}>
              <span>{it.etiqueta}</span><span style={{fontVariantNumeric: 'tabular-nums'}}>{fmt(Math.round(it.valor * p))}</span>
            </div>
            <div style={{height: 22, borderRadius: 11, background: 'rgba(255,255,255,.18)', marginTop: 10}}>
              <div style={{height: '100%', width: `${(it.valor / max) * 100 * p}%`, borderRadius: 11, background: it.resaltar ? destaca(color) : color}} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Calendario: React.FC<{l: Extract<Lamina, {tipo: 'calendario'}>}> = ({l}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ini = new Date(l.inicio + 'T00:00:00');
  const offset = ini.getDay(); // domingo = 0
  const max = Math.max(...l.dias, 1);
  const enRacha = (i: number) => {
    if (!l.racha) return false;
    const d = new Date(ini.getTime() + i * 864e5).toISOString().slice(0, 10);
    return d >= l.racha.desde && d <= l.racha.hasta;
  };
  const celda = 16, gap = 3;
  return (
    <div style={{position: 'relative', height: 7 * (celda + gap), marginTop: 40}}>
      {l.dias.map((v, i) => {
        const col = Math.floor((i + offset) / 7), fila = (i + offset) % 7;
        const p = interpolate(f, [(0.9 + col * 0.025) * fps, (1.1 + col * 0.025) * fps], [0, 1], clamp);
        const nivel = v === 0 ? 0.12 : 0.35 + 0.65 * Math.min(1, v / (max * 0.6));
        return <div key={i} style={{position: 'absolute', left: col * (celda + gap), top: fila * (celda + gap), width: celda, height: celda,
          borderRadius: 3, background: enRacha(i) ? ACENTO : '#fff', opacity: p * (enRacha(i) ? Math.max(nivel, 0.6) : nivel)}} />;
      })}
    </div>
  );
};

const Logos: React.FC<{l: Extract<Lamina, {tipo: 'logos'}>}> = ({l}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 22, marginTop: 50}}>
      {l.items.map((it, i) => (
        <div key={i} style={{...pop(f, fps, 0.6 + i * 0.08), background: '#fff', borderRadius: 26, aspectRatio: '1',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, color: '#141413'}}>
          {it.logo ? <Img src={staticFile(it.logo)} style={{width: 92, height: 92, objectFit: 'contain'}} />
            : <div style={{fontSize: 60, fontWeight: 900}}>{it.nombre.slice(0, 2)}</div>}
          <div style={{fontSize: 22, fontWeight: 800}}>{it.nombre}</div>
        </div>
      ))}
    </div>
  );
};

const Familia: React.FC<{l: Extract<Lamina, {tipo: 'familia'}>}> = ({l}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '44px 30px', marginTop: 60}}>
      {l.agentes.map((a, i) => (
        <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, ...pop(f, fps, 0.6 + i * 0.16)}}>
          <div style={{position: 'relative', width: 170, height: 130, flexShrink: 0}}>
            <Clawd accion="saludar" color={a.color} acc={a.acc} ancho={170} entra={-5} actua={1.4 + i * 0.16} sinSombra style={{left: 0, top: 0}} />
          </div>
          <div>
            <div style={{fontSize: 46, fontWeight: 900}}>{a.nombre}</div>
            <div style={{fontSize: 30, fontWeight: 700, opacity: 0.8, lineHeight: 1.15}}>{a.rol}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

/** El ring tiembla con cada golpe. */
const sacudida = (t: number) => {
  const g = [1.45, 2.25, 3.05, 3.85].find((h) => t >= h && t < h + 0.28);
  if (g === undefined) return 'none';
  const k = Math.floor((t - g) / 0.07) % 2 ? -1 : 1;
  return `translate(${k * 13}px, ${-k * 8}px)`;
};

const Rounds: React.FC<{l: Extract<Lamina, {tipo: 'rounds'}>}> = ({l}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{marginTop: 40, transform: sacudida(f / fps)}}>
      {l.citas.map((c, i) => {
        const d = 1.05 + i * 0.8; // el golpe llega a los 1,45 · 2,25 · 3,05 · 3,85 s, con el audio
        const p = interpolate(f, [d * fps, (d + 0.4) * fps], [0, 1], {...clamp, easing: Easing.bezier(0.55, 0, 0.9, 0.55)});
        const lado = i % 2 ? 1 : -1;
        const llego = p >= 1;
        return (
          <div key={i} style={{opacity: Math.min(1, p * 3), width: 'fit-content', maxWidth: 800,
            transform: llego ? `rotate(${lado * 1.4}deg)` : `translateX(${(1 - p) * lado * 1150}px) rotate(${lado * (2 + 6 * (1 - p))}deg) scale(${1 + 0.06 * p}, ${1 - 0.06 * p})`,
            background: '#fff', color: '#141413', borderRadius: 30, padding: '24px 34px', marginBottom: 26, boxShadow: '13px 13px 0 #141413',
            marginLeft: i % 2 ? 'auto' : 0}}>
            <div style={{fontSize: 22, fontWeight: 900, color: '#E63946'}}>ROUND {i + 1}</div>
            <div style={{fontSize: 38, fontWeight: 900, lineHeight: 1.1}}>{c}</div>
          </div>
        );
      })}
      <Texto d={4.6} style={S.linea}>{l.cierre}</Texto>
    </div>
  );
};

const Kpis: React.FC<{l: Extract<Lamina, {tipo: 'kpis'}>}> = ({l}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '34px 30px', marginTop: 50}}>
      {l.items.map((k, i) => (
        <div key={i} style={subir(f, fps, 0.6 + i * 0.25)}>
          <div style={{fontSize: 104, fontWeight: 900, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums'}}>{fmt(contar(f, fps, 0.6 + i * 0.25, k.valor))}</div>
          <div style={{fontSize: 32, fontWeight: 800, opacity: 0.85}}>{k.etiqueta}</div>
        </div>
      ))}
    </div>
  );
};

/** El comando se escribe letra por letra en verde, con el cursor parpadeando. */
const Terminal: React.FC<{texto: string}> = ({texto}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const [pre, cmd] = texto.startsWith('$ ') ? ['$ ', texto.slice(2)] : ['', texto];
  const n = Math.floor(interpolate(t, [0.6, 1.9], [0, cmd.length], clamp));
  const cursor = t > 7.2 || Math.floor(t / 0.4) % 2 === 0;
  return (
    <div style={{fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 48, color: LIMA, whiteSpace: 'pre'}}>
      {pre}{cmd.slice(0, n)}
      <span style={{display: 'inline-block', width: 27, height: 53, background: LIMA, verticalAlign: -8, opacity: cursor ? 1 : 0}} />
    </div>
  );
};

const Confeti: React.FC<{desde: number}> = ({desde}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps - desde;
  if (t < 0) return null;
  const cols = ['#FFD23F', '#E5267A', '#7CF2FF', '#1ED760', '#fff'];
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: 70}, (_, i) => {
        const x = (i * 137.5) % 1080, vx = ((i * 53) % 9) - 4, g = 900;
        const y = -60 + (300 + (i % 7) * 60) * -t * 0.4 + 0.5 * g * t * t * 0.6 + (i % 5) * 30;
        return <div key={i} style={{position: 'absolute', left: x + vx * t * 40, top: y, width: 16, height: 26,
          background: cols[i % 5], transform: `rotate(${t * (200 + i * 13)}deg)`}} />;
      })}
    </AbsoluteFill>
  );
};

export const LaminaVista: React.FC<{l: Lamina; fondo: string; anio: number}> = ({l, fondo, anio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const color = tinta(fondo);
  const barra = color === '#ffffff' ? '#ffffff' : '#141413';
  // Cámara: un acercamiento lento durante toda la lámina (de 1,035 a 1).
  const cam = interpolate(f, [0, 7 * fps], [1.035, 1], clamp);

  let cuerpo: React.ReactNode = null;
  switch (l.tipo) {
    case 'intro':
      cuerpo = <>
        {l.comando && <Terminal texto={l.comando} />}
        <Texto d={1.6} tipo="mascara" style={{...S.titulo, fontSize: 165, lineHeight: 0.92, marginTop: 160}}>
          {l.titulo.split('\n').map((x, i) => <div key={i} style={i ? {color: CORAL} : undefined}>{x}</div>)}
        </Texto>
        {l.sub && <Texto d={2.1} style={S.linea}>{l.sub}</Texto>}
      </>;
      break;
    case 'numero':
      cuerpo = <>
        <NumeroGrande valor={l.numero} unidad={l.unidad} color={destaca(color)} />
        {l.lineas?.map((x, i) => <Texto key={i} d={1.6 + i * 0.45} style={S.linea}>{x}</Texto>)}
      </>;
      break;
    case 'barras':
      cuerpo = <>
        {l.titulo && <Texto d={0.3} tipo="mascara" style={S.titulo}>{l.titulo}</Texto>}
        <Barras l={l} color={barra} />
        {l.nota && <Texto d={2.2} style={S.linea}>{l.nota}</Texto>}
      </>;
      break;
    case 'calendario':
      cuerpo = <>
        <NumeroGrande valor={l.numero} unidad={l.unidad} d={0.4} color={destaca(color)} />
        {l.lineas?.map((x, i) => <Texto key={i} d={1.2 + i * 0.4} style={S.linea}>{x}</Texto>)}
        <Calendario l={l} />
        {l.nota && <Texto d={2.4} style={{...S.linea, fontSize: 30}}>{l.nota}</Texto>}
      </>;
      break;
    case 'lista':
      cuerpo = <>
        {l.titulo && <Texto d={0.2} tipo="mascara" style={S.titulo}>{l.titulo}</Texto>}
        <div style={{marginTop: 30}}>
          {l.filas.map((r, i) => (
            <Texto key={i} d={0.5 + i * 0.4} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 20,
              fontSize: 54, fontWeight: 900, letterSpacing: '-0.02em', padding: '16px 0', borderBottom: `2px solid ${color}30`,
              color: r.resaltar ? CORAL : color}}>
              <span>{r.texto}</span>
              {r.valor !== undefined && <span style={{fontSize: 30, fontWeight: 850, opacity: 0.9, whiteSpace: 'nowrap'}}>
                {typeof r.valor === 'number' ? `${fmt(r.valor)} veces` : r.valor}</span>}
            </Texto>
          ))}
        </div>
        {l.pie && <Texto d={0.6 + l.filas.length * 0.4} style={{...S.linea, fontSize: 32}}>{l.pie}</Texto>}
      </>;
      break;
    case 'proyectos':
      cuerpo = <>
        <Texto d={0.2} tipo="mascara" style={S.titulo}>{l.titulo}</Texto>
        <div style={{marginTop: 40}}>
          {l.items.map((p, i) => (
            <div key={i} style={{...pop(f, fps, 0.7 + i * 0.35), transformOrigin: 'left center', background: `${color}18`,
              border: `3px solid ${color}40`, borderRadius: 28, padding: '26px 32px', marginBottom: 22}}>
              <div style={{fontSize: 50, fontWeight: 900, letterSpacing: '-0.02em'}}>{p.titulo}</div>
              <div style={{fontSize: 30, fontWeight: 700, opacity: 0.85, marginTop: 6}}>{p.detalle}</div>
            </div>
          ))}
        </div>
      </>;
      break;
    case 'logos':
      cuerpo = <><Texto d={0.2} tipo="mascara" style={S.titulo}>{l.titulo}</Texto><Logos l={l} /></>;
      break;
    case 'familia':
      cuerpo = <>
        <Texto d={0.2} tipo="mascara" style={S.titulo}>{l.titulo}</Texto>
        <Familia l={l} />
        {l.pie && <Texto d={0.8 + l.agentes.length * 0.16} style={{...S.linea, fontSize: 32}}>{l.pie}</Texto>}
      </>;
      break;
    case 'rounds':
      cuerpo = <><Texto d={0.2} tipo="mascara" style={S.titulo}>{l.titulo}</Texto><Rounds l={l} /></>;
      break;
    case 'kpis':
      cuerpo = <>
        {l.titulo && <Texto d={0.2} tipo="mascara" style={S.titulo}>{l.titulo}</Texto>}
        <Kpis l={l} />
        {l.pie && <Texto d={0.8 + l.items.length * 0.25} style={S.linea}>{l.pie}</Texto>}
      </>;
      break;
    case 'agenda':
      cuerpo = <>
        <NumeroGrande valor={l.numero} unidad={l.unidad} d={0.4} color={destaca(color)} />
        <div style={{marginTop: 30}}>
          {l.filas.map((r, i) => (
            <Texto key={i} d={1.4 + i * 0.3} style={{display: 'flex', gap: 24, alignItems: 'center', fontSize: 38, fontWeight: 800, marginTop: 14}}>
              <span style={{background: '#7CF2FF', color: '#0B1230', borderRadius: 12, padding: '6px 14px', fontSize: 26, fontWeight: 900, minWidth: 150, textAlign: 'center'}}>{r.cuando}</span>
              {r.que}
            </Texto>
          ))}
        </div>
      </>;
      break;
    case 'final':
      cuerpo = <>
        <Texto d={0.2} style={S.pregunta}>Tu personalidad Claude {anio}</Texto>
        <Texto d={0.6} tipo="mascara" style={{...S.titulo, fontSize: 124, background: ACENTO, color: '#141413', padding: '10px 24px', borderRadius: 20, display: 'inline-block'}}>{l.titulo}</Texto>
        <Texto d={1.6} style={{...S.titulo, fontSize: 70}}>{l.frase}</Texto>
        {l.comando && <Texto d={2.6} style={{fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 34, marginTop: 40, opacity: 0.85}}>{l.comando}</Texto>}
      </>;
      break;
  }

  return (
    <AbsoluteFill style={{background: fondo, color, fontFamily: 'Inter, "SF Pro Display", system-ui, sans-serif', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${cam})`, transformOrigin: '50% 45%', padding: '150px 75px 0'}}>
        {l.pregunta && <Texto d={0.1} style={S.pregunta}>{l.pregunta}</Texto>}
        {cuerpo}
      </AbsoluteFill>
      {l.clawd && (
        <Clawd accion={l.clawd.accion} acc={l.clawd.acc} color={l.clawd.color} dice={l.clawd.dice}
          entra={l.tipo === 'familia' ? 2.6 : l.tipo === 'intro' ? 2.4 : 0.9} actua={l.tipo === 'rounds' ? 1.45 : l.tipo === 'final' ? 4.6 : l.tipo === 'intro' ? 3.6 : 2}
          ancho={l.tipo === 'familia' ? 260 : 420}
          style={{left: l.tipo === 'final' ? 330 : l.clawd.accion === 'cargar' ? 40 : 90, bottom: 110}} />
      )}
      {l.tipo === 'final' && <Confeti desde={2.6} />}
    </AbsoluteFill>
  );
};
