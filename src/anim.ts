// Ayudas de movimiento compartidas. Todo se calcula por frame: el render es determinista.
import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';

/** Cuántos frames antes del inicio de la lámina empieza su transición: la lámina se dibuja
 *  (con todo en su estado inicial) mientras entra, y su segundo 0 sigue cayendo con la música. */
export const Desfase = React.createContext(0);
export const useFrame = () => useCurrentFrame() - React.useContext(Desfase);

// Segundos por lámina. 5,5 s × 10 láminas = 55 s: entra en una historia o un reel de Instagram (≤ 59 s).
// Con 7 se sentía lento. Si lo cambias, render.sh se lo pasa a la música.
export const CARD_S = 5.5;
/** La portada tapa el primer segundo: es el primer cuadro, el que IG usa de miniatura. */
export const PORTADA_S = 1;
export const TRANS_S = 0.5; // solape de la transición

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Curvas del video original (HTML): todo frena al llegar, nada rebota salvo las fichas.
const SALIDA = Easing.bezier(0.16, 1, 0.3, 1);
const REBOTE = Easing.bezier(0.2, 1.4, 0.4, 1);

/** Entrada de texto: sube 28 px y aparece (0,7 s). `d` en segundos. */
export const subir = (frame: number, fps: number, d: number) => {
  const p = interpolate(frame, [d * fps, (d + 0.7) * fps], [0, 1], {...clamp, easing: SALIDA});
  return {opacity: p, transform: `translateY(${(1 - p) * 28}px)`};
};

/** Se destapa desde una máscara (títulos, 0,8 s). */
export const mascara = (frame: number, fps: number, d: number) => {
  const p = interpolate(frame, [d * fps, (d + 0.8) * fps], [0, 1], {...clamp, easing: SALIDA});
  return {clipPath: `inset(0 0 ${100 - p * 110}% 0)`, transform: `translateY(${(1 - p) * 22}px)`};
};

/** El número grande llega creciendo desde 55 % (0,8 s). */
export const acercar = (frame: number, fps: number, d: number) => {
  const p = interpolate(frame, [d * fps, (d + 0.8) * fps], [0, 1], {...clamp, easing: SALIDA});
  return {opacity: p, transform: `scale(${0.55 + 0.45 * p})`, transformOrigin: 'left bottom'};
};

/** Pop con un poco de rebote (fichas, logos, caras; 0,5 s). */
export const pop = (frame: number, fps: number, d: number) => {
  const p = interpolate(frame, [d * fps, (d + 0.5) * fps], [0, 1], {...clamp, easing: REBOTE});
  return {opacity: Math.min(1, p * 2), transform: `scale(${0.3 + 0.7 * p})`};
};

/** Crecimiento de 0 a 1 (barras), sin rebote. */
export const crecer = (frame: number, fps: number, d: number, dur = 0.9) =>
  interpolate(frame, [d * fps, (d + dur) * fps], [0, 1], {...clamp, easing: SALIDA});

/** Cuenta un número hasta su valor final. */
export const contar = (frame: number, fps: number, d: number, valor: number, dur = 1.4) =>
  Math.round(valor * interpolate(frame, [d * fps, (d + dur) * fps], [0, 1], {...clamp, easing: Easing.out(Easing.poly(4))}));

export const fmt = (n: number) => n.toLocaleString('es-PE');

/** Texto oscuro sobre fondos claros, blanco sobre oscuros. Acepta degradados. */
export const tinta = (bg: string) => {
  const h = (bg.match(/#([0-9a-f]{6})/i)?.[1] ?? '000000'); // en degradados manda el primer color
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.55 ? '#141413' : '#ffffff';
};
