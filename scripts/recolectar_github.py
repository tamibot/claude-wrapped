#!/usr/bin/env python3
"""Tu actividad de GitHub del año y tus repos locales, en datos/github.json.

    python3 scripts/recolectar_github.py [--anio 2026]

Necesita `gh` con sesión (`gh auth login`, lo haces tú). Hace una consulta GraphQL (calendario de
contribuciones + commits por repo) y un `gh repo list` por cuenta y organización (todos los repos con
cambios en el año, también los privados, para clasificar sectores sin inventar). Pocos requests en total.
Además cuenta tus commits del año en las carpetas donde trabajaste con Claude (git local, sin red).
"""
import argparse, collections, datetime as dt, json, subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ap = argparse.ArgumentParser()
ap.add_argument('--anio', type=int, default=dt.date.today().year)
ap.add_argument('--out', default='datos/github.json')
ap.add_argument('--claude', default='datos/claude.json', help='para saber qué carpetas locales revisar')
a = ap.parse_args()

Q = '''query($from: DateTime!, $to: DateTime!) { viewer { login name
  contributionsCollection(from: $from, to: $to) {
    totalCommitContributions totalPullRequestContributions totalIssueContributions totalRepositoriesWithContributedCommits
    contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
    commitContributionsByRepository(maxRepositories: 100) {
      repository { nameWithOwner description isPrivate primaryLanguage { name } createdAt }
      contributions { totalCount } } } } }'''

out = {'anio': a.anio}
r = subprocess.run(['gh', 'api', 'graphql', '-f', f'query={Q}',
                    '-f', f'from={a.anio}-01-01T00:00:00Z', '-f', f'to={a.anio}-12-31T23:59:59Z'],
                   capture_output=True, text=True)
if r.returncode:
    out['error'] = 'gh no respondió: corre `gh auth login` y vuelve a intentar. ' + r.stderr.strip()[:200]
else:
    v = json.loads(r.stdout)['data']['viewer']
    c = v['contributionsCollection']
    dias = [d for w in c['contributionCalendar']['weeks'] for d in w['contributionDays']]
    hoy = dt.date.today().isoformat()
    dias = [d for d in dias if d['date'] <= hoy]
    por_mes = collections.Counter()
    for d in dias:
        por_mes[int(d['date'][5:7])] += d['contributionCount']
    # rachas
    mejor = act = 0; ini = ini_mejor = None
    for d in dias:
        if d['contributionCount']:
            act += 1
            ini = ini or d['date']
            if act > mejor:
                mejor, ini_mejor = act, ini
        else:
            act, ini = 0, None
    actual = 0
    for d in reversed(dias):
        if d['contributionCount']:
            actual += 1
        elif d['date'] != hoy:  # hoy todavía puede sumar
            break
    out.update({
        'usuario': v['login'],
        'total_contribuciones': c['contributionCalendar']['totalContributions'],
        'commits': c['totalCommitContributions'], 'pull_requests': c['totalPullRequestContributions'],
        'repos_con_commits': c['totalRepositoriesWithContributedCommits'],
        'por_mes': {m: por_mes[m] for m in range(1, 13)},
        'dias_activos': sum(1 for d in dias if d['contributionCount']), 'dias_del_anio_hasta_hoy': len(dias),
        'racha_mas_larga': {'dias': mejor, 'desde': ini_mejor},
        'racha_actual': {'dias': actual, 'desde': (dt.date.fromisoformat(hoy) - dt.timedelta(days=actual - 1)).isoformat() if actual else None},
        'calendario': {'inicio': dias[0]['date'] if dias else None, 'dias': [d['contributionCount'] for d in dias]},
        'repos': [{'repo': x['repository']['nameWithOwner'], 'commits': x['contributions']['totalCount'],
                   'privado': x['repository']['isPrivate'], 'lenguaje': (x['repository']['primaryLanguage'] or {}).get('name'),
                   'descripcion': x['repository']['description'], 'creado': x['repository']['createdAt'][:10]}
                  for x in sorted(c['commitContributionsByRepository'], key=lambda x: -x['contributions']['totalCount'])],
    })

# Todos los repos con push en el año, de tu cuenta y tus organizaciones (incluye privados).
# El calendario de contribuciones a veces no muestra los privados: esta lista es la base para
# «¿Para quién?» y «¿Qué hicimos?». Uno por dueño, secuencial.
def repo_list(dueno):
    r = subprocess.run(['gh', 'repo', 'list', dueno, '--limit', '1000', '--json', 'nameWithOwner,description,pushedAt,isPrivate,isFork'],
                       capture_output=True, text=True)
    return json.loads(r.stdout) if r.returncode == 0 and r.stdout.strip() else []

if out.get('usuario'):
    duenos = [out['usuario']]
    r = subprocess.run(['gh', 'api', 'user/orgs', '-q', '.[].login'], capture_output=True, text=True)
    duenos += [x for x in r.stdout.split() if x]
    vistos = {}
    for d in duenos:
        for x in repo_list(d):
            if x['pushedAt'][:4] >= str(a.anio) and not x['isFork']:
                vistos[x['nameWithOwner']] = {'repo': x['nameWithOwner'], 'descripcion': x['description'],
                                              'privado': x['isPrivate'], 'ultimo_push': x['pushedAt'][:10]}
    out['repos_del_anio'] = sorted(vistos.values(), key=lambda x: x['ultimo_push'], reverse=True)

# repos locales donde trabajaste con Claude
locales = []
try:
    carpetas = [p['carpeta'] for p in json.load(open(a.claude))['proyectos_por_mensajes']]
except Exception:
    carpetas = []
def git(*args):
    # tope por comando: carpetas en iCloud o repos enormes pueden tardar minutos
    try:
        return subprocess.run(['git', *args], capture_output=True, text=True, timeout=30).stdout
    except subprocess.TimeoutExpired:
        return ''


def raiz(cdir):
    return git('-C', cdir, 'rev-parse', '--show-toplevel').strip() if Path(cdir).is_dir() else ''


def commits(top):
    yo = git('-C', top, 'config', 'user.email').strip()
    log = git('-C', top, 'log', '--branches', f'--since={a.anio}-01-01', f'--until={a.anio}-12-31',
              '--pretty=%s', *([f'--author={yo}'] if yo else [])).splitlines()
    readme = next((str(r) for r in Path(top).glob('README*')), None)
    return {'carpeta': top, 'commits': len(log), 'ultimos_mensajes': log[:8], 'readme': readme}


# git local no tiene límite de tasa: 8 a la vez acorta mucho las carpetas en iCloud
with ThreadPoolExecutor(8) as ex:
    tops = sorted({t for t in ex.map(raiz, carpetas) if t})
    locales = [r for r in ex.map(commits, tops) if r['commits']]
out['repos_locales'] = sorted(locales, key=lambda x: -x['commits'])

Path(a.out).parent.mkdir(parents=True, exist_ok=True)
json.dump(out, open(a.out, 'w'), ensure_ascii=False, indent=1)
print(a.out + ':', out.get('error') or f"{out['total_contribuciones']} contribuciones · racha {out['racha_mas_larga']['dias']} · {len(out['repos'])} repos con commits · {len(out.get('repos_del_anio', []))} repos con cambios en el año · {len(locales)} repos locales")
