// Esquema de public/wrapped.json. Claude lo llena a partir de tus datos (ver CLAUDE.md).
import type {Accion, Accesorio} from './Clawd';

export type Transicion = 'subir' | 'iris' | 'cortina' | 'lado' | 'zoom';

export type ClawdCfg = {accion: Accion; acc?: Accesorio[]; dice?: string; color?: string};

type Base = {
  /** Pregunta corta arriba: «¿Cuánto trabajamos juntos?» */
  pregunta?: string;
  /** Color de fondo de la lámina (hex). Si falta, se toma de la paleta. */
  fondo?: string;
  /** Clawd de la lámina. Si falta, sale uno con la acción típica del tipo: todas lo llevan. */
  clawd?: ClawdCfg;
  /** Ícono junto a la pregunta: "github" (incluido) o una ruta de public/, p. ej. "logos/n8n.svg". */
  icono?: string;
  transicion?: Transicion;
};

export type Lamina = Base & (
  | {tipo: 'intro'; titulo: string; sub?: string; comando?: string}
  | {tipo: 'numero'; numero: number; unidad: string; lineas?: string[]}
  | {tipo: 'barras'; titulo?: string; orientacion: 'vertical' | 'horizontal';
      items: {etiqueta: string; valor: number; resaltar?: boolean; mostrarValor?: boolean}[]; nota?: string;
      /** Fichas arriba de las barras: «¿Qué hicimos?» → automatizaciones, portales… (luego `titulo`: «¿Para quién?») */
      chips?: string[]}
  | {tipo: 'calendario'; numero: number; unidad: string; lineas?: string[];
      /** primer día del arreglo `dias` (YYYY-MM-DD) */ inicio: string; dias: number[];
      racha?: {desde: string; hasta: string}; nota?: string}
  | {tipo: 'lista'; titulo?: string; filas: {texto: string; valor?: string | number; resaltar?: boolean}[]; pie?: string}
  | {tipo: 'proyectos'; titulo: string; items: {titulo: string; detalle: string}[]}
  | {tipo: 'logos'; titulo: string; items: {nombre: string; logo?: string}[]}
  | {tipo: 'familia'; titulo: string; agentes: {nombre: string; rol: string; color: string; acc?: Accesorio[]}[]; pie?: string}
  | {tipo: 'rounds'; titulo: string; citas: string[]; cierre: string}
  | {tipo: 'kpis'; titulo?: string; items: {valor: number; etiqueta: string}[]; pie?: string}
  | {tipo: 'agenda'; numero: number; unidad: string; filas: {cuando: string; que: string}[]}
  | {tipo: 'final'; titulo: string; frase: string; comando?: string}
);

export type Wrapped = {
  anio: number;
  nombre: string;
  /** colores de fondo que se alternan cuando una lámina no trae `fondo` */
  paleta?: string[];
  /** Primer cuadro con «Claude Wrapped {anio}» (miniatura del reel). Por defecto sí. */
  portada?: boolean;
  laminas: Lamina[];
};
