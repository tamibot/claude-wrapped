// Ayudas de movimiento compartidas. Todo se calcula por frame: el render es determinista.
import {Easing, interpolate, spring} from 'remotion';

export const CARD_S = 7; // segundos por lámina
export const TRANS_S = 0.5; // solape de la transición

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Entrada de texto: sube 28 px y aparece, con curva de salida suave. `d` en segundos. */
export const subir = (frame: number, fps: number, d: number) => {
  const p = interpolate(frame, [d * fps, (d + 0.55) * fps], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return {opacity: p, transform: `translateY(${(1 - p) * 28}px)`};
};

/** Aparece desde una máscara (texto grande). */
export const mascara = (frame: number, fps: number, d: number) => {
  const p = interpolate(frame, [d * fps, (d + 0.6) * fps], [0, 1], {...clamp, easing: Easing.out(Easing.poly(5))});
  return {clipPath: `inset(0 0 ${(1 - p) * 100}% 0)`, transform: `translateY(${(1 - p) * 22}px)`};
};

/** Pop con resorte (para fichas, logos, caras). */
export const pop = (frame: number, fps: number, d: number) => {
  const s = spring({frame: frame - d * fps, fps, config: {damping: 13, stiffness: 160}});
  return {opacity: Math.min(1, s * 2), transform: `scale(${0.3 + 0.7 * s})`};
};

/** Crecimiento estable de 0 a 1 (barras): sin rebote, para que el gráfico no tiemble. */
export const crecer = (frame: number, fps: number, d: number, dur = 0.9) =>
  interpolate(frame, [d * fps, (d + dur) * fps], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});

/** Cuenta un número hasta su valor final. */
export const contar = (frame: number, fps: number, d: number, valor: number, dur = 1.4) =>
  Math.round(valor * interpolate(frame, [d * fps, (d + dur) * fps], [0, 1], {...clamp, easing: Easing.out(Easing.poly(4))}));

export const fmt = (n: number) => n.toLocaleString('es-PE');

/** Texto oscuro sobre fondos claros, blanco sobre oscuros. */
export const tinta = (bg: string) => {
  const h = bg.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.55 ? '#141413' : '#ffffff';
};
