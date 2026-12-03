# public/wrapped.json, tipo por tipo

La fuente de verdad es `src/tipos.ts`; el ejemplo completo, `public/ejemplo.json`.

```json
{ "anio": 2026, "nombre": "Ana", "portada": true, "laminas": [ … ] }
```

`portada` (por defecto `true`): el primer segundo muestra «Claude Wrapped {anio}», la miniatura del reel.
`paleta`: colores que se alternan si una lámina no trae `fondo`.

Campos comunes de toda lámina (todos opcionales):

| Campo | Qué es |
|---|---|
| `pregunta` | texto chico arriba |
| `fondo` | color hex; si falta, sale de la paleta |
| `clawd` | `{ "accion": "cafe", "dice": "Y sin horas extra.", "acc": ["lentes"], "color": "#D97757" }`. Si falta, sale el Clawd típico del tipo: **todas las láminas lo llevan**. Ponle siempre `dice`. |
| `icono` | `"github"` (incluido) o una ruta de `public/`: va junto a la pregunta. Úsalo en las láminas con datos de GitHub. |
| `transicion` | `subir`, `iris`, `lado`, `cortina` o `zoom` |

## Tipos

| `tipo` | Para | Campos propios |
|---|---|---|
| `intro` | portada | `titulo` (`\n` parte la línea; la segunda va en coral), `sub`, `comando` (se escribe en verde) |
| `numero` | horas, día más largo | `numero`, `unidad`, `lineas[]` |
| `barras` | mes a mes, hora del día, sectores | `orientacion` (`vertical`/`horizontal`), `items[{etiqueta, valor, resaltar, mostrarValor}]`, `titulo`, `nota`, `chips[]` (fichas arriba: «¿Qué hicimos?») |
| `calendario` | racha | `numero`, `unidad`, `lineas[]`, `inicio` (YYYY-MM-DD), `dias[]` (un número por día), `racha{desde,hasta}`, `nota` |
| `lista` | frases | `filas[{texto, valor, resaltar}]` (`valor` número → «N veces»; texto → tal cual), `titulo`, `pie` |
| `proyectos` | grandes proyectos | `titulo`, `items[{titulo, detalle}]` (3 ideal) |
| `logos` | herramientas | `titulo`, `items[{nombre, logo}]` (`logo`: `"logos/n8n.svg"`, de `scripts/logos.sh`) |
| `familia` | agentes | `titulo`, `agentes[{nombre, rol, color, acc[]}]` (4-8), `pie` |
| `rounds` | desacuerdos | `titulo`, `citas[]` (4), `cierre` |
| `kpis` | «mientras tanto, yo» | `items[{valor, etiqueta}]` (4), `titulo`, `pie` |
| `agenda` | tareas programadas | `numero`, `unidad`, `filas[{cuando, que}]` (3-5) |
| `final` | cierre | `titulo` (tu personalidad), `frase`, `comando` |

## De datos/*.json a láminas (receta)

| Lámina | Sale de |
|---|---|
| Horas | `claude.horas_activas` (o la cifra que diga la persona) |
| Mes a mes | `github.por_mes` (contribuciones) o `claude.horas_por_mes` |
| Racha | `github.racha_actual` / `racha_mas_larga` + `github.calendario` |
| Mejor hora | `claude.horas_por_hora_del_dia`, `horas_de_madrugada_0_a_6` |
| Día más largo | `claude.dia_mas_largo` (fecha y horas) + memoria/commits de ese día para describir qué se hizo |
| ¿Qué hicimos? / ¿Para quién? | `chips`: tipos de trabajo; barras: `github.repos_del_anio` clasificados uno por uno por rubro del cliente |
| Proyectos | memoria + repos con más commits |
| Herramientas | `claude.servidores_mcp_usados`, `skills`, repos, memoria. Sólo las que aparezcan en alguna fuente |
| Familia | `claude.agentes`, memoria |
| Frases | `claude.frases_candidatas` + lo que pida la persona |
| Rounds | `claude.desacuerdos_candidatos` |
| KPIs | `claude.herramientas` (Bash = comandos, Read = lecturas, Edit = ediciones), `ayudantes` |
| Agenda | `claude.tareas_programadas` |
| Final | inventa un título que la resuma («El Orquestador de Madrugada») + su frase más suya |
