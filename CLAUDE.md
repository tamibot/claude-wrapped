# Claude Wrapped · instrucciones para Claude

Este repo hace un video vertical (1080×1920, 60 fps, ~105 s) con el año de la persona en Claude Code,
estilo «wrapped», con Clawd como protagonista. Cuando la persona diga algo como **«haz mi video del
año»**, **«haz mi wrapped»**, **«make my year video»** o `/wrapped`, sigue este flujo completo.
Antes de empezar lee `referencias/COMO-SE-HACE.md` (el porqué de cada paso) y `referencias/DISENO.md`.

Habla en el idioma de la persona. Todo lo que leas de su máquina es **privado**: no lo subas a
ningún servicio, no lo pongas en URLs y no lo commitees (`datos/`, `public/wrapped.json`,
`public/logos/` y `GUION.md` ya están en `.gitignore`).

## 1 · Preparar (una vez)

1. Revisa que existan `node` (≥ 18), `python3`, `ffmpeg` y `gh`. Si falta algo, dile cómo instalarlo
   (`brew install node ffmpeg gh` en Mac) y espera.
2. `npm install` si no hay `node_modules/`. Antes, `df -h` del disco: si quedan < 5 GB, avisa.
3. `pip3 install numpy scipy` si `python3 -c "import numpy, scipy"` falla (sólo para la música).
4. `gh auth status`. Si no hay sesión, pídele que corra **él mismo** `gh auth login`.
   Nunca le pidas tokens ni contraseñas en el chat.

## 2 · Recolectar datos (sin red, salvo una consulta a GitHub)

```bash
python3 scripts/recolectar_claude.py --anio 2026
python3 scripts/recolectar_github.py --anio 2026
```

Quedan `datos/claude.json` y `datos/github.json`. Qué trae cada campo y sus límites: `referencias/DATOS.md`.

## 3 · Analizar a fondo (aquí está el valor)

No te quedes con los números crudos. Lee y cruza:

- **Memoria:** `~/.claude/CLAUDE.md`, cada `MEMORY.md` que liste `datos/claude.json → memoria.indices`
  y las notas que parezcan proyectos grandes, reglas que la persona repite o hitos con fecha.
- **Repos:** los 15 con más commits de `datos/github.json → repos` y `repos_locales`. Lee su README
  (`gh repo view dueño/repo` o el archivo local) y los últimos mensajes de commit para entender
  **qué** se construyó. Clasifica cada repo en una categoría general (automatizaciones, portales web,
  integraciones, e-commerce, salud, educación, contenido…). **Nunca muestres nombres de clientes**
  ni de repos privados en el video: sólo categorías.
- **Grandes proyectos:** 3 hitos del año (migraciones, lanzamientos, eventos) con una línea cada uno.
- **Frases:** de `frases_candidatas` elige 4-6 que suenen a la persona. La lista ya viene sin rutas,
  código ni frases cortadas, pero trae conectores («para poder», «que tenemos»): descártalos. Pregúntale si hay alguna frase suya que quiera sí o sí aunque salga poco.
- **Desacuerdos:** de `desacuerdos_candidatos` elige 4 citas cortas, graciosas y sin datos de clientes.
- **Familia de agentes:** si tiene agentes propios (`agentes`, skills, memoria con roles), dales
  nombre, rol de 3-4 palabras, color y accesorio. Si no tiene, salta esa lámina.
- **Herramientas:** de `servidores_mcp_usados`, `skills` y lo que veas en repos, elige 8-16 servicios
  reales (CRM, n8n, AWS, Google, Meta…). Para logos: `bash scripts/logos.sh n8n gmail github …`
  (slugs de simpleicons.org); los que no existan quedan con iniciales.
- **Horas:** el script mide sólo esta máquina y da el rango según la pausa tolerada
  (`horas_segun_pausa_min`: 5, 10, 15 y 30 min). Usa 10 salvo que haya motivo. Si la persona usó otras, pregúntale su cifra total y
  usa la suya, aclarando en el guion cuál es medida y cuál declarada. Compárala con algo concreto
  y divertido (jornadas de 8 h, maratones de una saga, vuelos Lima–Tokio).

## 4 · Guion → aprobación

Escribe `GUION.md` con una línea por lámina (pregunta → número → comentario de Clawd y su acción) y
al final **de dónde sale cada número**. Muéstraselo y espera su OK o sus cambios. No renderices antes.

## 5 · Datos del video

Escribe `public/wrapped.json` siguiendo `src/tipos.ts` (ejemplo completo: `public/ejemplo.json`,
guía de cada tipo: `referencias/ESQUEMA.md`). Reglas:

- 12 a 16 láminas, 7 s cada una. Una sola idea por lámina.
- **Todas las láminas llevan a Clawd** con una acción y una frase (`dice`, 2 a 5 palabras): `saludar`,
  `cafe`, `trotar`, `dormir`, `sudar`, `cargar`, `bailar`, `pensar`, `saltar`, `escribir` (kpis), `ko` en
  rounds, `linterna` en agenda, `chocar` en el final.
- Láminas con datos de GitHub (mes a mes, racha): `"icono": "github"`.
- Textos cortos: frases de 3 a 8 palabras. Nada de párrafos.

## 6 · Revisar antes de renderizar

```bash
npx tsc --noEmit
mkdir -p out/stills && for i in 0 3 6 9 12; do npx remotion still Wrapped out/stills/l$i.jpg --frame=$((i*420+300)) --scale=0.4; done
```

Mira las fotos achicadas (ahorra contexto) y sé autocrítico: ¿algo tapa un texto?, ¿hay huecos
vacíos?, ¿se lee en un celular?, ¿algún número no cuadra con su fuente? Corrige y repite.
`npm run studio` abre el editor de Remotion para que la persona lo vea en vivo.

## 7 · Render

```bash
bash scripts/render.sh --borrador   # media resolución: se ve borroso, sólo para revisar tiempos. Nunca lo entregues
bash scripts/render.sh              # final: out/mi-wrapped.mp4
```

`render.sh` corre solo `scripts/revisar_audio.py` (volumen, saturación, silencios y que los golpes
caigan en su cuadro); si marca algo, corrígelo. Revisa 3-4 cuadros del MP4 final (`ffmpeg -ss 10 -i out/mi-wrapped.mp4 -frames:v 1 -vf scale=360:-1 x.jpg`)
y entrega el archivo diciendo qué quedó medido, qué es aproximado y qué no se pudo verificar.
