#!/usr/bin/env python3
"""Lee TU historial local de Claude Code y deja un resumen en datos/claude.json.

    python3 scripts/recolectar_claude.py [--anio 2026] [--pausa 10]

Todo queda en tu máquina: no hace ningún request. Sólo usa la biblioteca estándar.

Qué lee:
  ~/.claude/projects/*/*.jsonl            sesiones (mensajes, horas, herramientas)
  ~/.claude/projects/*/*/subagents/*.jsonl ayudantes (subagentes) y cuántos a la vez
  ~/.claude/projects/*/memory/*.md        memoria (sólo nombre y descripción; Claude lee el resto)
  ~/.claude/CLAUDE.md, ~/.claude/agents, ~/.claude/skills, ~/.claude/scheduled-tasks
  ~/.claude.json                          nombres de servidores MCP (nunca sus claves)
  ~/Library/LaunchAgents y crontab        tareas programadas de la máquina

Horas activas: se suman los tramos entre mensajes seguidos que estén a menos de --pausa minutos.
Si dos sesiones corren a la vez, el tiempo cuenta una sola vez (es tiempo de reloj, no de sesiones).
"""
import argparse, collections, datetime as dt, json, os, re, subprocess, unicodedata
from pathlib import Path

HOME = Path.home()
CL = HOME / '.claude'

ap = argparse.ArgumentParser()
ap.add_argument('--anio', type=int, default=dt.date.today().year)
ap.add_argument('--pausa', type=float, default=10, help='minutos sin mensajes que cortan un tramo activo')
ap.add_argument('--out', default='datos/claude.json')
a = ap.parse_args()

STOP = set('''a al algo como con de del el en es esa ese eso esta este esto la las le lo los me mi mas más ni no o
para pero por que qué se si sí su sus te tu tú un una uno y ya yo hay ha he the to of and is it in for on you i
this that be with are can do me my your'''.split())


def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn')


def ts(s):
    try:
        return dt.datetime.fromisoformat(s.replace('Z', '+00:00')).astimezone()
    except Exception:
        return None


def texto_usuario(m):
    c = m.get('content')
    if isinstance(c, str):
        t = c
    elif isinstance(c, list):
        t = ' '.join(x.get('text', '') for x in c if isinstance(x, dict) and x.get('type') == 'text')
    else:
        return ''
    t = t.strip()
    # fuera mensajes del sistema, recordatorios y comandos
    if not t or t.startswith(('<', 'Caveat', '[Request interrupted', 'This session is being continued')):
        return ''
    return t


momentos, sesiones, proyectos = [], set(), collections.Counter()
herr, mcp, msgs = collections.Counter(), collections.Counter(), []
titulos_por_dia = collections.defaultdict(set)

for f in CL.glob('projects/*/*.jsonl'):
    for linea in open(f, errors='ignore'):
        try:
            d = json.loads(linea)
        except Exception:
            continue
        tipo = d.get('type')
        if tipo not in ('user', 'assistant'):
            continue
        t = ts(d.get('timestamp', ''))
        if not t or t.year != a.anio:
            continue
        momentos.append(t)
        sesiones.add(d.get('sessionId'))
        if d.get('cwd'):
            proyectos[d['cwd']] += 1
        m = d.get('message') or {}
        if tipo == 'assistant' and isinstance(m.get('content'), list):
            for c in m['content']:
                if isinstance(c, dict) and c.get('type') == 'tool_use':
                    n = c.get('name', '')
                    herr[n] += 1
                    if n.startswith('mcp__'):
                        mcp[n.split('__')[1]] += 1
        if tipo == 'user' and not d.get('isSidechain') and not d.get('isMeta'):
            tx = texto_usuario(m)
            # fuera textos largos pegados o inyectados (skills, documentos): no son frases tuyas
            if len(tx) > 1500 or 'Base directory for this' in tx or tx.startswith('#'):
                tx = ''
            if tx:
                msgs.append((t, tx))
                if d.get('cwd'):
                    titulos_por_dia[t.date().isoformat()].add(Path(d['cwd']).name)

# --- horas activas (tiempo de reloj, sin doble conteo)
momentos.sort()


def horas_con_pausa(minutos):
    lim = dt.timedelta(minutes=minutos)
    return sum((y - x).total_seconds() for x, y in zip(momentos, momentos[1:]) if y - x <= lim and x.date() == y.date()) / 3600


# las horas dependen de cuánta pausa se tolera: se da el rango para elegir con criterio
horas_segun_pausa = {m: round(horas_con_pausa(m), 1) for m in (5, 10, 15, 30)}
pausa = dt.timedelta(minutes=a.pausa)
por_dia, por_mes, por_hora = collections.Counter(), collections.Counter(), collections.Counter()
madrugada = 0.0
for x, y in zip(momentos, momentos[1:]):
    if y - x <= pausa and x.date() == y.date():
        h = (y - x).total_seconds() / 3600
        por_dia[x.date().isoformat()] += h
        por_mes[x.month] += h
        por_hora[x.hour] += h
        if x.hour < 6:
            madrugada += h
total = sum(por_dia.values())

dias = sorted(por_dia)
racha = mejor = 0
ini_mejor = ini = None
prev = None
for d_ in dias:
    d = dt.date.fromisoformat(d_)
    if prev and (d - prev).days == 1:
        racha += 1
    else:
        racha, ini = 1, d
    if racha > mejor:
        mejor, ini_mejor = racha, ini
    prev = d
dia_largo = max(por_dia.items(), key=lambda kv: kv[1]) if por_dia else (None, 0)

# --- frases que más repites (n-gramas de 2 a 4 palabras)
# Fuera rutas, URLs, código y nombres de archivo: no son frases tuyas.
RUIDO = re.compile(r"https?://\S+|`[^`]*`|\S*[/\\]\S+|\S+\.[a-z0-9]{1,5}\b|\S+@\S+")
grams = collections.Counter()
for _, tx in msgs:
    w = re.findall(r"[a-zñ]+", RUIDO.sub(' ', norm(tx)))
    vistos = set()
    for n in (2, 3, 4):
        for i in range(len(w) - n + 1):
            g = tuple(w[i:i + n])
            # una frase no termina en palabra vacía («todo lo», «debes de») ni es sólo palabras vacías
            if g[-1] in STOP or all(x in STOP for x in g) or g in vistos:
                continue
            vistos.add(g)
            grams[' '.join(g)] += 1
# Si «o algo similar» sale casi tanto como «algo similar», queda sólo la versión larga.
top = grams.most_common(400)
frases = []
for g, c in top:
    if any(g in h and g != h and ch >= 0.75 * c for h, ch in top):
        continue
    frases.append([g, c])

# --- desacuerdos: mensajes cortos que corrigen o rechazan
# Puntaje: rechazos de gusto o de resultado suman; preguntas y pedidos técnicos restan.
SUMA = [r"nada que ver", r"no me gusta", r"no me convence", r"no me genera", r"se ve (muy |demasiado )?(mal|feo|raro|pobre|simple|generico)",
        r"demasiado", r"hecho por ia", r"sigue igual", r"otra vez", r"no es lo que", r"horrible", r"\bfeo\b", r"fatal",
        r"no se (ve|entiende|lee)", r"no sirve", r"aburrid", r"^no[ ,.!]"]
RESTA = [r"\?", r"\.env|credencial|token|clave|password", r"archivo|carpeta|servidor|deploy|sql|tabla|columna"]


def puntaje(tx):
    n = norm(tx)
    return sum(2 if i < len(SUMA) - 1 else 1 for i, r in enumerate(SUMA) if re.search(r, n)) - sum(2 for r in RESTA if re.search(r, n))


cand = {tx.strip(): puntaje(tx) for _, tx in msgs if 12 <= len(tx) <= 110}
desacuerdos = [tx for tx, p in sorted(cand.items(), key=lambda kv: -kv[1]) if p >= 2]

# --- ayudantes (subagentes): cuántos, horas y máximo a la vez
eventos, horas_ayud, n_ayud = [], 0.0, 0
for f in CL.glob('projects/*/*/subagents/*.jsonl'):
    tt = []
    for linea in open(f, errors='ignore'):
        try:
            t = ts(json.loads(linea).get('timestamp', ''))
        except Exception:
            continue
        if t and t.year == a.anio:
            tt.append(t)
    if len(tt) > 1:
        n_ayud += 1
        horas_ayud += (max(tt) - min(tt)).total_seconds() / 3600
        eventos += [(min(tt), 1), (max(tt), -1)]
max_par = cur = 0
for _, s in sorted(eventos):
    cur += s
    max_par = max(max_par, cur)


# --- contexto: memoria, agentes, skills, tareas programadas, MCP
def frontmatter(p):
    try:
        t = p.read_text(errors='ignore')
    except Exception:
        return {}
    m = re.match(r'---\n(.*?)\n---', t, re.S)
    out = {}
    if m:
        for l in m.group(1).splitlines():
            if ':' in l and not l.startswith(' '):
                k, v = l.split(':', 1)
                out[k.strip()] = v.strip().strip('"')
    return out


memoria = [{'archivo': str(p), **{k: v for k, v in frontmatter(p).items() if k in ('name', 'description')}}
           for p in sorted(CL.glob('projects/*/memory/*.md')) if p.name != 'MEMORY.md']
indices = [str(p) for p in CL.glob('projects/*/memory/MEMORY.md')]
agentes = [{'archivo': p.name, **{k: v for k, v in frontmatter(p).items() if k in ('name', 'description')}}
           for p in sorted((CL / 'agents').glob('*.md'))]
skills = sorted(p.parent.name for p in (CL / 'skills').glob('*/SKILL.md'))
programadas = sorted(p.parent.name for p in (CL / 'scheduled-tasks').glob('*/SKILL.md'))
launch = sorted(p.stem for p in (HOME / 'Library/LaunchAgents').glob('*.plist'))
try:
    cron = [l for l in subprocess.run(['crontab', '-l'], capture_output=True, text=True).stdout.splitlines()
            if l.strip() and not l.startswith('#')]
except Exception:
    cron = []
try:
    mcp_conf = sorted(json.load(open(HOME / '.claude.json')).get('mcpServers', {}).keys())
except Exception:
    mcp_conf = []

out = {
    'anio': a.anio,
    'horas_activas': round(total, 1),
    'horas_segun_pausa_min': horas_segun_pausa,
    'nota_horas': f'tiempo de reloj con mensajes a menos de {a.pausa:g} min; sólo esta máquina',
    'sesiones': len(sesiones),
    'mensajes_tuyos': len(msgs),
    'dias_activos': len(por_dia),
    'racha_mas_larga': {'dias': mejor, 'desde': ini_mejor.isoformat() if ini_mejor else None},
    'horas_por_mes': {m: round(por_mes[m], 1) for m in range(1, 13)},
    'horas_por_hora_del_dia': {h: round(por_hora[h], 1) for h in range(24)},
    'horas_de_madrugada_0_a_6': round(madrugada, 1),
    'dia_mas_largo': {'fecha': dia_largo[0], 'horas': round(dia_largo[1], 2),
                      'carpetas': sorted(titulos_por_dia.get(dia_largo[0] or '', []))},
    'herramientas': dict(herr.most_common(25)),
    'servidores_mcp_usados': dict(mcp.most_common(40)),
    'servidores_mcp_configurados': mcp_conf,
    'ayudantes': {'cantidad_con_registro': n_ayud, 'horas': round(horas_ayud, 1), 'max_a_la_vez': max_par},
    'proyectos_por_mensajes': [{'carpeta': k, 'mensajes': v} for k, v in proyectos.most_common(60)],
    'frases_candidatas': frases[:80],
    'desacuerdos_candidatos': desacuerdos[:40],
    'memoria': {'indices': indices, 'notas': memoria, 'global': str(CL / 'CLAUDE.md') if (CL / 'CLAUDE.md').exists() else None},
    'agentes': agentes,
    'skills': skills,
    'tareas_programadas': {'claude': programadas, 'launchd': launch, 'cron': len(cron)},
}
Path(a.out).parent.mkdir(parents=True, exist_ok=True)
json.dump(out, open(a.out, 'w'), ensure_ascii=False, indent=1)
print(f"{a.out}: {out['horas_activas']} h · {out['sesiones']} sesiones · {out['dias_activos']} días · "
      f"{n_ayud} ayudantes · {len(memoria)} notas de memoria")
