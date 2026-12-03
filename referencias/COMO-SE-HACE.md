# Cómo se hizo el video original (y qué aprendimos)

Este repo salió de un wrapped hecho a mano para una persona real, en seis versiones. Aquí está el
proceso y cada corrección que pidió, para que tu video salga bien a la primera.

## El proceso

1. **Medir antes de diseñar.** Primero se sacaron los números (historial de Claude Code, calendario
   de GitHub, memoria). El guion se escribe con los números en la mano, no al revés.
2. **Guion de una línea por lámina**: pregunta → número grande → comentario de Clawd. Se aprueba
   antes de tocar una animación.
3. **Hojas de contacto**: cada lámina capturada en 3 momentos (1,2 s · 3,4 s · 6,6 s) en una sola
   imagen chica. Así se ven de un vistazo los huecos vacíos, los textos tapados y lo que entra tarde.
4. **Autocrítica explícita** en cada vuelta: qué falla, qué es aproximado, qué no se verificó.
5. **Render final + revisar cuadros del MP4**, no sólo la vista previa.

## Lo que pidió la persona en cada vuelta (y la regla que quedó)

| Pedido | Regla |
|---|---|
| «No pongas de abril a diciembre, sólo 2026» | El año completo, aunque haya meses flojos. Que se vea el crecimiento. |
| «Pon mis horas totales y compáralas con algo random» | Usa la cifra de la persona si la tuya es parcial, y tradúcela: jornadas, meses, maratones de una saga. |
| «Los Clawd más grandes y con mejores animaciones» | Clawd ocupa ~40 % del ancho. Aterriza con peso (cae, aplasta, rebota una vez). Una acción propia por lámina. |
| «Los gráficos más estables» | Las barras crecen una vez con curva de salida, sin rebote ni temblor. |
| «La racha desde enero» | El mapa de calor cubre todo el año; la racha va resaltada en dorado. |
| «Pon una lámina de mi familia de agentes, con nombre, carita y qué hace cada uno» | Mini Clawds de colores con accesorio, nombre y rol de 3-4 palabras. |
| «Una lámina con los conectores y sus logos» | Grilla de fichas blancas con logo real; 8-16 herramientas. |
| «No pongas nombres de clientes, pon categorías» | Inmobiliario, educación, automatizaciones, portales web… nunca el nombre de un cliente. |
| «Grandes proyectos en vez de la gran mudanza» | Tres hitos del año, una línea cada uno. |
| «Agrega mis frases: no te equivoques, sé autocrítico» | La persona sabe qué frases la representan; pregúntale. Si una sale pocas veces, muéstrala sin número («la regla de oro»). |
| «Mejora los ejemplos de desacuerdo y la animación» | Citas reales y cortas que entran como golpes; Clawd recibe cada uno y queda KO. Los golpes van sincronizados con la música. |
| «Mientras tanto: cuántos agentes en paralelo y cuántas horas» | Si un dato es parcial, dilo («al menos 44 horas»). |

## Lo que salió mal y cómo se arregló

- **Láminas con la mitad de abajo vacía mucho rato** → Clawd entra antes (~0,9 s), no al final.
- **Burbujas de diálogo lejos de Clawd** → la burbuja nace de Clawd, no de una posición fija.
- **Clawd KO saliéndose de la pantalla** → la caída rota hacia arriba, no hacia el borde.
- **Cosas latiendo en bucle** → se ve barato. Toda animación termina y queda quieta.
- **El haz de la linterna gris** → color cálido claro (`#FFE9A8`) con 50 % de opacidad.
- **Música sin escuchar** → la pista se genera por código con el mismo tempo que las láminas
  (137,14 BPM = 4 compases por lámina de 7 s), así los cortes caen en el tiempo fuerte. Igual,
  escúchala antes de publicar.

## Números: medidos, declarados y aproximados

Siempre separa las tres cosas en el guion:

- **Medido**: sale de un script y se puede repetir (horas en esta máquina, contribuciones).
- **Declarado**: lo dijo la persona (por ejemplo, horas sumando otra computadora).
- **Aproximado**: requirió criterio (clasificar repos por sector, horas de ayudantes que dejaron registro).
