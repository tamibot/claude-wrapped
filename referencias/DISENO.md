# Diseño y animación

## Formato
- 1080×1920, 60 fps (se ve fluido en el celular). Borrador a media resolución con `render.sh --borrador`.
- Láminas de **5,5 s** (`CARD_S`), transición de **0,5 s** encima de la anterior. 10 láminas = 55 s,
  para historias y reels de Instagram (≤ 59 s). Formato largo: 15 láminas.
- **Portada** en el primer segundo: «Claude Wrapped {año}» grande, con Clawd. Es el cuadro que IG usa
  de miniatura, así que tiene que entenderse sin sonido ni contexto.
- Barras de progreso arriba, como historias de Instagram.

## Cada lámina, en tres tiempos
1. **0–0,6 s** pregunta corta arriba («¿Cuánto trabajamos juntos?»).
2. **0,6–2,5 s** el número grande o el gráfico (el número cuenta hasta su valor).
3. **0,9 s en adelante** Clawd aterriza; **2 s** hace su acción y dice su frase.
Una sola idea por lámina. Si necesitas dos, son dos láminas.

## Texto
- Una sans gruesa (Inter / SF / system-ui, peso 900), interletrado negativo en títulos.
- Pregunta 46 px · título 96 px · número 300 px · líneas 48 px. Contenido arriba, Clawd abajo.
- Frases de 3 a 8 palabras. Sin párrafos. Español neutro y cálido, tuteo.
- Colores de texto automáticos: oscuro sobre fondos claros, blanco sobre oscuros (`tinta()`).

## Color
- Un fondo propio por lámina, los del video original (`PALETA` en `src/Wrapped.tsx`): negro, morado,
  azul noche, amarillo, verde lima, crema, rojo de ring…
- La intro abre con el comando escribiéndose en **verde lima `#C6FF3D`** y el título con la segunda
  línea en coral (`"titulo": "Tu 2026\ncon Claude"`).
- Lima para lo que hay que mirar sobre fondo oscuro (el número grande, la barra récord); sobre
  fondo claro, tinta. Las frases destacadas van en coral `#E8835F`.
- Ningún fondo puede ser del color de Clawd (`#D97757`): se pierde. Si lo quieres, cambia `clawd.color`.

## Movimiento
- **Nada en bucle.** Todo entra, hace su cosa y queda quieto. Lo que late todo el rato se ve barato.
- Texto: sube 28 px y aparece (0,7 s, `bezier(.16,1,.3,1)`) o se destapa con máscara (títulos, 0,8 s).
- Número grande: crece desde 55 % mientras cuenta (0,8 s).
- Gráficos: crecen una vez, sin rebote (`crecer()`), escalonados 70 ms por barra.
- Fichas y caras: pop con un poco de rebote (`pop()`, 0,5 s, `bezier(.2,1.4,.4,1)`).
- Rounds: cada cita entra como puñetazo desde el costado, con sombra dura, y el ring tiembla.
- Cámara: acercamiento lento de 1,035 a 1 durante toda la lámina; da vida sin distraer.
- Transiciones rotan entre cinco: subir, iris (desde Clawd), lado, cortina y zoom.

## Clawd
- Pixel art en SVG (`viewBox -2 -3 18 13`), 560 px de ancho, abajo a la izquierda. **Está en todas las láminas.**
- **Llega con peso** (1,05 s): sube desde abajo, se estira, aplasta al tocar el suelo y se acomoda.
- Parpadea dos veces y respira un momento; luego su acción, **finita**:

| Acción | Para qué lámina | Qué hace |
|---|---|---|
| `saludar` | intro | agita el brazo |
| `cafe` | horas | toma café dos veces, con vapor |
| `trotar` | racha | trota con vincha |
| `dormir` | horario | gorro de dormir y zzz |
| `sudar` | día más largo | casco y gotas de sudor |
| `cargar` | proyectos | camina cargando una caja |
| `bailar` | herramientas | baila con lentes oscuros |
| `pensar` | frases | mano en la barbilla |
| `ko` | rounds | recibe tres golpes y cae con estrellitas |
| `linterna` | agenda / noche | barre con el haz de luz |
| `chocar` | final | se acerca a la cámara a chocar la pinza |
| `saltar` | cualquiera | dos saltitos |
| `escribir` | «mientras tanto, yo» | tipea en una laptop |

- Accesorios: `gorro`, `audifonos`, `casco`, `vincha`, `lazo`, `corbata`, `lentes`, `celular`,
  `medalla`, `caja`, `linterna` (los mini Clawds de la familia usan uno cada uno).
- La burbuja (42 px, con cola) sale después de que Clawd aterriza; en rounds, después del KO.

## Sincronía con la música
- Cada lámina son **3 compases** exactos (131 BPM con 5,5 s): el corte cae en el tiempo 1 y el tempo
  no se siente acelerado (con 4 compases por lámina sonaba apurado).
- Cuando Clawd salta se mueve entero, con sus patas.
- En `rounds`, cada cita choca a los 1,45 · 2,25 · 3,05 · 3,85 s, igual que los golpes del audio.
- En el final, Clawd choca la pinza a los 4,6 s, justo con el platillo.
