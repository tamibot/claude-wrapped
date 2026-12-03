# Cómo se hizo el video original (y qué aprendimos)

Este repo salió de un wrapped hecho a mano para una persona real, en ocho versiones. Aquí está el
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
| «Para quién: es más inmobiliarias… te lo estás inventando» | Los sectores salen de **todos** los repos con cambios en el año (`repos_del_anio`, incluye privados), clasificados uno por uno por el rubro del cliente. Si un repo no se entiende, se lee su README o se deja fuera; nunca se adivina. |
| «Arriba qué hicimos, abajo para quién» | Lámina `barras` con `chips` (automatizaciones, portales…) y debajo la lista por rubro. |
| «Nunca conectamos Stripe» | Cada logo de «Lo que conectamos» tiene que aparecer en sus repos, su portal o su memoria. Más logos sólo si son reales. |
| «Pon el ícono de GitHub en las contribuciones» | `"icono": "github"` en mes a mes y en la racha. |
| «Todas las láminas deben tener a Clawd» | Si a una lámina le falta, sale el de su tipo, siempre con una frase. |
| «Que salte con sus patitas, no lo partas» | Cuando Clawd salta se mueve entero (cuerpo y patas), nunca el cuerpo solo. |
| «Hazlo un poco más rápido» | Láminas más cortas (de 7 s a 5,5 s). La música se recalcula sola para que cada lámina sean compases exactos. |
| «La música la siento acelerada» | 3 compases por lámina en vez de 4: el tempo baja de 160 a ~131 BPM. |
| «Una versión de máximo 59 s, que en el primer cuadro diga Claude Wrapped 2026» | Formato por defecto para IG: 10 láminas de 5,5 s y portada en el primer segundo. |

## Lo que salió mal y cómo se arregló

- **Láminas con la mitad de abajo vacía mucho rato** → Clawd entra antes (~0,9 s), no al final.
- **Burbujas de diálogo lejos de Clawd** → la burbuja nace de Clawd, no de una posición fija.
- **Clawd KO saliéndose de la pantalla** → la caída rota hacia arriba, no hacia el borde.
- **Cosas latiendo en bucle** → se ve barato. Toda animación termina y queda quieta.
- **El haz de la linterna gris** → amarillo claro (`#FFF3B0`) al 80 %.
- **«Se ve borroso»** → era el borrador a media resolución. El borrador sólo sirve para revisar tiempos;
  lo que se entrega es el render completo (JPEG 100, crf 16). Revisa un recorte del MP4 a tamaño real.
- **Transiciones invisibles, todo «desfasado»** → la lámina nueva no se dibujaba mientras entraba y
  aparecía de golpe. Ahora cada lámina se pinta durante su transición (`Desfase` en `src/anim.ts`).
- **Burbujas tapando texto o saliendo antes que Clawd** → la burbuja sale después de que aterriza, sube
  si lleva gorro, y en la pelea sale después del KO.
- **La lámina que sale se vaciaba en la transición** → mientras entra la nueva, la anterior queda
  congelada en su estado final (textos, Clawd, comando tipeado), no vuelve al inicio.
- **Confundir el ejemplo con los datos reales** → al mostrar un render con `ejemplo.json`, dilo. Los
  datos de ejemplo son inventados a propósito; los tuyos no pueden serlo.
- **Música sin escuchar** → la pista se genera por código con el mismo tempo que las láminas
  (4 compases por lámina: 160 BPM con láminas de 6 s), así los cortes caen en el tiempo fuerte.
  `revisar_audio.py` comprueba volumen y golpes; igual, escúchala antes de publicar.

## Números: medidos, declarados y aproximados

Siempre separa las tres cosas en el guion:

- **Medido**: sale de un script y se puede repetir (horas en esta máquina, contribuciones).
- **Declarado**: lo dijo la persona (por ejemplo, horas sumando otra computadora).
- **Aproximado**: requirió criterio (clasificar repos por sector, horas de ayudantes que dejaron registro).
- **Inventado**: nunca. Si no hay fuente, la lámina cambia o se quita.
