import React from 'react';
import {Composition, getStaticFiles, staticFile} from 'remotion';
import {Wrapped} from './Wrapped';
import {CARD_S} from './anim';
import type {Wrapped as W} from './tipos';

const FPS = 60;

// Lee public/wrapped.json (tus datos). Si no existe, usa public/ejemplo.json.
const cargar = async (): Promise<W> => {
  const propio = getStaticFiles().some((f) => f.name === 'wrapped.json');
  const r = await fetch(staticFile(propio ? 'wrapped.json' : 'ejemplo.json'));
  if (!r.ok) throw new Error('No pude leer public/wrapped.json ni public/ejemplo.json');
  return r.json();
};

export const Root: React.FC = () => (
  <Composition
    id="Wrapped"
    component={Wrapped as unknown as React.FC<Record<string, unknown>>}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={CARD_S * FPS}
    defaultProps={{anio: 2026, nombre: '', laminas: []}}
    calculateMetadata={async () => {
      const w = await cargar();
      return {props: w, durationInFrames: w.laminas.length * CARD_S * FPS};
    }}
  />
);
