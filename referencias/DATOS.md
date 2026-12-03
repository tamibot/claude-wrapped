# De dónde sale cada número

## datos/claude.json (scripts/recolectar_claude.py)

Lee los archivos de sesión de Claude Code en `~/.claude/projects/`. Sin red.

| Campo | Cómo se calcula | Límite |
|---|---|---|
| `horas_activas` | suma de los tramos entre mensajes seguidos separados por menos de `--pausa` min (10 por defecto). Sesiones en paralelo cuentan una vez. | Sólo esta máquina. No cuenta tiempo pensando sin escribir. Subir `--pausa` da más horas. |
| `horas_por_mes`, `horas_por_hora_del_dia`, `horas_de_madrugada_0_a_6` | el mismo tiempo, repartido | hora local de la máquina |
| `dias_activos`, `racha_mas_larga` | días con al menos un tramo | |
| `dia_mas_largo` | día con más horas + carpetas trabajadas ese día | |
| `sesiones`, `mensajes_tuyos` | sesiones distintas y mensajes escritos por ti (sin textos pegados largos) | |
| `herramientas` | veces que Claude usó cada herramienta (Bash, Read, Edit…) | |
| `servidores_mcp_usados` / `_configurados` | prefijo `mcp__<servidor>__` / claves de `~/.claude.json` (sólo nombres) | algunos servidores tienen nombres internos raros: tradúcelos o sáltalos |
| `ayudantes` | subagentes con archivo propio: cantidad, horas (del primer al último mensaje), máximo a la vez | versiones viejas de Claude Code no guardaban subagentes: el total real puede ser mayor |
| `frases_candidatas` | grupos de 2-4 palabras que más repites (sin acentos, sin palabras vacías) | cuenta mensajes, no veces dentro de un mensaje |
| `desacuerdos_candidatos` | mensajes cortos que empiezan con «no…», «nada que ver», «no me gusta»… | revisa a mano: muchos son pedidos normales |
| `memoria` | rutas de `MEMORY.md` y nombre + descripción de cada nota | Claude lee el contenido en el paso 3 |
| `agentes`, `skills` | `~/.claude/agents/*.md`, `~/.claude/skills/*/SKILL.md` | |
| `tareas_programadas` | `~/.claude/scheduled-tasks`, `~/Library/LaunchAgents`, líneas de `crontab` | LaunchAgents incluye los de otras apps: filtra |

## datos/github.json (scripts/recolectar_github.py)

Una consulta GraphQL con `gh` (tu sesión) + `git log` local.

| Campo | Cómo | Límite |
|---|---|---|
| `por_mes`, `total_contribuciones`, `calendario` | `contributionCalendar` de GitHub, hasta hoy | igual que tu perfil: incluye privados sólo si tienes activadas las contribuciones privadas |
| `racha_mas_larga`, `racha_actual` | días seguidos con contribuciones | |
| `repos` | top 100 por commits del año, con descripción y lenguaje | puede omitir privados si no compartes contribuciones privadas |
| `repos_del_anio` | `gh repo list` de tu cuenta y tus organizaciones: todos los repos (sin forks) con push en el año, con descripción y si es privado | **base para «¿Para quién?»**: clasifícalos todos; los sin descripción, por su README |
| `repos_locales` | repos git de las carpetas donde usaste Claude: tus commits del año (todas las ramas), los últimos mensajes y la ruta del README | 8 repos a la vez, tope de 30 s por repo (carpetas en iCloud pueden tardar) |
