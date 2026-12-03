# Diseño y animación

## Formato
- 1080×1920, 60 fps (se ve fluido en el celular). Borrador a media resolución con `render.sh --borrador`.
- Láminas de **7 s**, transición de **0,5 s** encima de la anterior. 15 láminas ≈ 105 s.
- Barras de progreso arriba, como historias de Instagram.

## Cada lámina, en tres tiempos
1. **0–0,6 s** pregunta corta arriba («¿Cuánto trabajamos juntos?»).
2. **0,6–2,5 s** el número grande o el gráfico (el número cuenta hasta su valor).
3. **0,9 s en adelante** Clawd aterriza; **2 s** hace su acción y dice su frase.
Una sola idea por lámina. Si necesitas dos, son dos láminas.

## Texto
- Una sans gruesa (Inter / SF / system-ui, peso 900), interletrado negativo en títulos.
- Pregunta 44 px · título 92 px · número 250 px · líneas 40 px.
- Frases de 3 a 8 palabras. Sin párrafos. Español neutro y cálido, tuteo.
- Colores de texto automáticos: oscuro sobre fondos claros, blanco sobre oscuros (`tinta()`).

## Color
- Fondos planos y saturados que se alternan (`PALETA` en `src/Wrapped.tsx`), un acento amarillo
  `#FFD23F` para lo que hay que mirar (la barra récord, la racha, la frase destacada).
- La lámina de familia va sobre fondo oscuro para que los Clawds de colores se vean.
- Ningún fondo puede ser del color de Clawd (`#D97757`): se pierde. Si lo quieres, cambia `clawd.color`.

## Movimiento
- **Nada en bucle.** Todo entra, hace su cosa y queda quieto. Lo que late todo el rato se ve barato.
- Texto: sube 28 px y aparece (0,55 s, curva de salida) o se destapa con máscara (títulos).
- Gráficos: crecen una vez, sin rebote (`crecer()`), escalonados 70 ms por barra.
- Fichas y caras: pop con resorte amortiguado (`pop()`).
- Cámara: acercamiento lento de 1,035 a 1 durante toda la lámina; da vida sin distraer.
- Transiciones rotan entre cinco: subir, iris (desde Clawd), lado, cortina y zoom.

## Clawd
- Pixel art en SVG (`viewBox -2 -3 18 13`), ~420 px de ancho, abajo a la izquierda.
- **Aterriza con peso**: cae, aplasta al tocar el suelo y rebota una vez.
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

- Accesorios: `gorro`, `audifonos`, `casco`, `vincha`, `lazo`, `corbata`, `lentes`, `celular`,
  `medalla`, `caja`, `linterna` (los mini Clawds de la familia usan uno cada uno).
- La burbuja de diálogo sale de Clawd con un pop, frase de 2 a 6 palabras.

## Sincronía con la música
- 137,14 BPM: cada lámina son 4 compases exactos, el corte cae en el tiempo 1.
- En `rounds`, cada cita choca a los 1,45 · 2,25 · 3,05 · 3,85 s, igual que los golpes del audio.
- En el final, Clawd choca la pinza a los 4,6 s, justo con el platillo.
