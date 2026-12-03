# Claude Wrapped

Tu año con Claude Code en un video vertical de 55 segundos, listo para historias y reels de Instagram,
estilo «wrapped» de Spotify:
horas trabajadas, mes a mes, racha, tu mejor hora, tus frases más repetidas, los proyectos grandes,
las herramientas que conectaste, tu familia de agentes… con **Clawd** (el cangrejito de Claude Code)
haciendo algo distinto en cada lámina.

No hay que programar nada: clonas el repo, abres Claude Code adentro y le dices
**«haz mi video del año»**. Claude lee tu historial, tu memoria y tus repos, te propone un guion,
lo apruebas y renderiza el MP4.

> Proyecto de la comunidad, no oficial de Anthropic. Clawd es la mascota de Claude Code.

## Qué necesitas

| Qué | Para qué | Cómo |
|---|---|---|
| Claude Code | hace todo el trabajo | [claude.com/claude-code](https://claude.com/claude-code) |
| Node 18+ | Remotion (el motor del video) | `brew install node` |
| Python 3 + numpy + scipy | leer tus datos y crear la música | `pip3 install numpy scipy` |
| ffmpeg | juntar video y audio | `brew install ffmpeg` |
| GitHub CLI con sesión | tu calendario de contribuciones | `brew install gh` y `gh auth login` |
| ~1 GB libre | dependencias + Chrome de Remotion | |

En Windows: `winget install OpenJS.NodeJS Gyan.FFmpeg GitHub.cli Python.Python.3.12`.

## Uso

```bash
git clone https://github.com/tamibot/claude-wrapped.git
cd claude-wrapped
claude
```

Y dentro de Claude Code: `haz mi video del año` (o `/wrapped`).

Claude va a:

1. **Preparar**: revisar dependencias e instalar Remotion (`npm install`).
2. **Recolectar** tus datos con dos scripts que corren en tu máquina:
   - `scripts/recolectar_claude.py` lee `~/.claude` (sesiones, horas, herramientas, ayudantes,
     frases, memoria, agentes, tareas programadas). **No hace ningún request.**
   - `scripts/recolectar_github.py` hace **una** consulta a GitHub (calendario + commits por repo) y
     cuenta tus commits del año en las carpetas donde trabajaste con Claude.
3. **Analizar**: lee tu memoria y los README de tus repos para entender qué construiste y agruparlo
   en categorías (sin nombres de clientes).
4. **Proponerte un guion** (`GUION.md`) con cada número y su fuente. Lo ajustas a tu gusto.
5. **Renderizar** `out/mi-wrapped.mp4` con música hecha por código (sin licencias).

¿Quieres verlo antes? `npm install && npm run studio` usa `public/ejemplo.json`: una persona ficticia
(«Ana») con datos inventados a propósito. Tu video sale sólo de tus datos.

## Hacerlo a mano

```bash
npm install
python3 scripts/recolectar_claude.py --anio 2026
python3 scripts/recolectar_github.py --anio 2026
# escribe public/wrapped.json a partir de datos/*.json (formato: src/tipos.ts y referencias/ESQUEMA.md)
bash scripts/logos.sh n8n gmail github         # opcional: logos a public/logos/
npm run studio                                  # previsualizar
bash scripts/render.sh                          # → out/mi-wrapped.mp4
```

## Privacidad

Todo se procesa en tu máquina. Tus datos quedan en `datos/` y `public/wrapped.json`, que están en
`.gitignore`: si haces fork y push, no se suben. Revisa el video antes de publicarlo: puede
mencionar proyectos o frases que prefieras no mostrar.

## Estructura

```
CLAUDE.md                 el flujo completo que sigue Claude («haz mi video del año»)
.claude/commands/         el comando /wrapped
src/
  Clawd.tsx               Clawd en pixel art y sus 12 acciones
  Laminas.tsx             un diseño por tipo de lámina
  Wrapped.tsx             la película: orden, transiciones, barras de progreso
  tipos.ts                el formato de public/wrapped.json
  anim.ts                 curvas y ayudas de movimiento
scripts/
  recolectar_claude.py    tu historial de Claude Code → datos/claude.json
  recolectar_github.py    tu GitHub y repos locales → datos/github.json
  musica.py               la pista, sincronizada con las láminas
  logos.sh                logos desde simpleicons.org
  render.sh               video + música → out/mi-wrapped.mp4
  revisar_audio.py        volumen, saturación y golpes sincronizados, sin escuchar
public/ejemplo.json       un wrapped completo con datos de mentira
referencias/
  COMO-SE-HACE.md         el proceso y las lecciones del video original
  DISENO.md               reglas de diseño y animación
  ESQUEMA.md              cada tipo de lámina con ejemplo
  DATOS.md                de dónde sale cada número y sus límites
```

## Personalizar

- **Colores:** `paleta` en `public/wrapped.json`, o `fondo` por lámina.
- **Formato:** por defecto 10 láminas de 5,5 s (55 s) con portada «Claude Wrapped» en el primer cuadro,
  para IG. ¿Lo quieres largo? Pídele a Claude «hazlo largo» (15 láminas, ~83 s, ver `public/ejemplo-largo.json`).
- **Duración por lámina:** `CARD_S` en `src/anim.ts`; `render.sh` ajusta la música sola.
- **Sin portada:** `"portada": false` en `public/wrapped.json`.
- **Nuevas acciones de Clawd:** agrega un `case` en `src/Clawd.tsx`.
- **Nuevo tipo de lámina:** agrégalo a `src/tipos.ts` y su diseño en `src/Laminas.tsx`.
