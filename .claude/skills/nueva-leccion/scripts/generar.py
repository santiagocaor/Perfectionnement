#!/usr/bin/env python3
"""Genera una lección a partir de su leccion.json.

Uso (desde la raíz del repositorio):
  python3 .claude/skills/nueva-leccion/scripts/generar.py "Materiales/<capítulo>/<lección>/leccion.json"
  ... --ruta 4         muestra el id y dónde va cada archivo de la lección 4 (o a-04)
  ... --validar FILE   solo valida, no escribe nada

Escribe el HTML, el Markdown, la tarjeta del portal, la tabla del README del
capítulo y los enlaces de las lecciones vecinas. Se puede repetir sin riesgo.
"""
import collections, html, json, os, re, subprocess, sys, unicodedata
from html.parser import HTMLParser

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, '..', '..', '..', '..'))
esc = lambda s: html.escape(s, quote=False)


# ------------------------------------------------------------------ temario
def leer(p):
    with open(os.path.join(RAIZ, p), encoding='utf-8', newline='') as f:
        return f.read()


def escribir(p, s):
    p = os.path.join(RAIZ, p)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8', newline='') as f:
        f.write(s)


def sin_tildes(s):
    s = unicodedata.normalize('NFD', s)
    return unicodedata.normalize('NFC', ''.join(c for c in s if not unicodedata.combining(c)))


def slugify(s):
    s = sin_tildes(s.lower().replace('œ', 'oe').replace('æ', 'ae'))
    s = re.sub(r'[^a-z0-9]+', '-', s).strip('-')
    return s if len(s) <= 60 else s[:60].rsplit('-', 1)[0]


def temario():
    """Lista ordenada de las lecciones y de los bilans (récréation + test), que cierran cada capítulo."""
    js = ('const fs=require("fs");console.log(JSON.stringify(new Function('
          'fs.readFileSync(process.argv[1],"utf8")+";return COURS_DATA")()))')
    datos = json.loads(subprocess.run(['node', '-e', js, os.path.join(RAIZ, 'js/temas-data.js')],
                                      check=True, capture_output=True, text=True).stdout)
    temas = []
    for i, sec in enumerate(datos['sections'], 1):
        for t in sec['topics']:
            bilan = re.fullmatch(r'[a-z]-rec-(\d+)', t['id'])
            if t['num'].isdigit() or bilan:
                t.update(capitulo=sec['title'], n_cap=i, letra=t['id'][0], orden=len(temas) + 1, bilan=bilan and int(bilan[1]))
                temas.append(t)
    return temas


def carpeta(padre, prefijo):
    c = [d for d in sorted(os.listdir(os.path.join(RAIZ, padre))) if d.startswith(prefijo)]
    if len(c) != 1:
        sys.exit(f'ERROR: no encuentro una única carpeta «{prefijo}…» en {padre}/')
    return f'{padre}/{c[0]}'


def rutas(t, slug=None):
    if t['status'] == 'ready' and t['url'].count('/') == 3:
        pagina = t['url']
    else:
        s = f"recreation-et-test-{t['bilan']}" if t['bilan'] else f"{int(t['num']):02}-{slug or slugify(t['title'])}"
        pagina = f"{carpeta('Clases', t['letra'] + '-')}/{s}/{s}.html"
    nombre = re.sub(r'\s*[/\\:*?"<>|]+\s*', ' - ', t['title'] if t['bilan'] else f"{t['num']}. {t['title']}").strip(' -.')
    base = f"{carpeta('Materiales', str(t['n_cap']) + '. ')}/{nombre}"
    return dict(html=pagina, md=f'{base}/{nombre}.md', json=f'{base}/leccion.json')


# ------------------------------------------------------------------ texto
HUECO = re.compile(r'\[\[(.*?)\]\]')
huecos = HUECO.findall


def voz(s):
    """Texto que lee la voz: sin marcas ni símbolos que se leerían mal."""
    s = re.sub(r'[()«»]|//|(?<!\w)-(?=\w)', ' ', plano(s))
    s = re.sub(r'\s*(?:[/→…]|\.\.\.)\s*', ', ', s)
    return re.sub(r'\s+', ' ', s).strip(' ,')


def oible(texto, tag='span'):
    """Francés que suena al tocarlo (js/lecon.js). `texto` llega ya escapado."""
    limpio = html.unescape(re.sub(r'<[^>]+>', '', texto))
    dato = '' if voz(limpio) == limpio else f' data-speak="{html.escape(voz(limpio))}"'
    return f'<{tag} class="fr" lang="fr"{dato}>{texto}</{tag}>'


def fmt(s):
    s = esc(s)
    s = re.sub(r'__(.+?)__', lambda m: oible(m[1], 'strong'), s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
    s = re.sub(r'\*(.+?)\*', lambda m: oible(m[1], 'em'), s)
    return re.sub(r'~~(.+?)~~', r'<del>\1</del>', s)


plano = lambda s: re.sub(r'\*+|~~|__', '', s)
resuelto = lambda s, k=0: HUECO.sub(lambda m: (m[1].split('|') + [m[1].split('|')[0]] * 9)[k], s)
resuelto_negrita = lambda s: HUECO.sub(lambda m: f"**{m[1].split('|')[0]}**", s)


def norm(s):
    return re.sub(r'\s+', ' ', plano(s).lower().replace('’', "'")).strip()


def contiene(patron, texto):
    return re.search(r'(?<!\w)' + re.escape(norm(patron)) + (r'(?!\w)' if patron[-1].isalnum() else ''), norm(texto))


# ------------------------------------------------------------------ validación
ESPANOL = re.compile(r'[¿¡ñáíóú]|\b(el|los|las|una|con|para|del|donde|entre los|entre las)\b', re.I)


es_bilan = lambda d: '-rec-' in d.get('id', '')


class Validador:
    def __init__(self, d):
        self.d, self.err, self.avisos = d, [], []
        self.frances = []      # (lugar, frase correcta en francés)
        self.erroneo = []      # formas mostradas como incorrectas

    def campos(self, o, lugar, *claves):
        falta = [k for k in claves if not o.get(k)]
        if falta:
            self.err.append(f'{lugar}: falta {", ".join(falta)}')
        return not falta

    def marcas(self, o, lugar=''):
        if isinstance(o, dict):
            for k, v in o.items():
                self.marcas(v, f'{lugar}.{k}' if lugar else k)
        elif isinstance(o, list):
            for i, v in enumerate(o, 1):
                self.marcas(v, f'{lugar}[{i}]')
        elif isinstance(o, str):
            if '***' in o:
                self.err.append(f'{lugar}: «***» se dibuja mal; separa la negrita de la cursiva')
            resto = o.replace('**', '')
            if o.count('**') % 2 or resto.count('*') % 2 or o.count('~~') % 2 or o.count('__') % 2 or o.count('[[') != o.count(']]'):
                self.err.append(f'{lugar}: marca sin cerrar → {o[:70]}')
            for x in re.findall(r'\*(.+?)\*|__(.+?)__', o.replace('**', '')):
                if ESPANOL.search(''.join(x)):
                    self.err.append(f'{lugar}: «{"".join(x)}» parece español y sonaría con voz francesa; usa «…» o negrita')

    def ejemplo(self, e, lugar):
        if self.campos(e, lugar, 'fr', 'es'):
            self.frances.append((lugar, e['fr']))

    def ejercicio(self, e, lugar, del_libro):
        if not self.campos(e, lugar, 'tipo', 'titulo'):
            return
        tipo = e['tipo']
        if tipo == 'frases':
            self.campos(e, lugar, 'consigna', 'items')
            for i, it in enumerate(e.get('items', []), 1):
                l = f'{lugar} ítem {i}'
                if not self.campos(it, l, 'fr', 'es', 'por_que'):
                    continue
                g = huecos(it['fr'])
                if len(g) != 1:
                    self.err.append(f'{l}: debe tener exactamente un hueco [[…]]')
                    continue
                if it.get('opciones'):
                    ops = [norm(x) for x in it['opciones'].split(' / ')]
                    if not any(norm(r) in ops for r in g[0].split('|')):
                        self.err.append(f'{l}: ninguna opción «{it["opciones"]}» coincide con la respuesta')
                    self.erroneo += [x for x in ops if x not in [norm(r) for r in g[0].split('|')]]
                for k in range(len(g[0].split('|'))):
                    self.frances.append((l, resuelto(it['fr'], k)))
                if del_libro and len(HUECO.sub('', it['fr'])) > 70:
                    self.avisos.append(f'{l}: parece un enunciado completo del libro; deja solo una pista breve')
        elif tipo == 'texto':
            if self.campos(e, lugar, 'consigna', 'fr', 'es', 'por_que'):
                g = huecos(e['fr'])
                if len(g) != len(e['por_que']):
                    self.err.append(f'{lugar}: {len(g)} huecos y {len(e["por_que"])} justificaciones')
                for k in range(max((len(x.split('|')) for x in g), default=0)):
                    self.frances.append((lugar, resuelto(e['fr'], k)))
                if del_libro:
                    self.err.append(f'{lugar}: no se transcriben textos del libro; usa «frases» con pistas breves')
        elif tipo == 'lectura':
            if self.campos(e, lugar, 'fr', 'es', 'fuente', 'nota'):
                self.frances.append((lugar, e['fr']))
        elif tipo == 'redaccion':
            if self.campos(e, lugar, 'fr', 'es', 'modelo_fr', 'modelo_es'):
                self.frances += [(lugar, e['fr']), (lugar, e['modelo_fr'])]
        else:
            self.err.append(f'{lugar}: tipo desconocido «{tipo}» (frases, texto, lectura o redaccion)')

    def todo(self):
        d = self.d
        bilan = es_bilan(d)
        self.campos(d, 'lección', 'id', 'subtitulo_es', 'intro', 'libro', 'graduados',
                    *(['repaso', 'test'] if bilan else ['regla', 'tabla', 'modulos', 'pares', 'alertas']))
        for i, x in enumerate(d.get('repaso', []), 1):
            self.campos(x, f'repaso[{i}]', 'leccion', 'clave')
            self.ejemplo(x, f'repaso[{i}]')
        if bilan and self.campos(d.get('test', {}), 'test', 'pagina', 'puntos', 'ejercicio'):
            e = d['test']['ejercicio']
            self.ejercicio(e, 'test', True)
            repasadas = {x.get('leccion') for x in d.get('repaso', [])}
            for i, it in enumerate(e.get('items', []), 1):
                if it.get('leccion') not in repasadas:
                    self.err.append(f'test ítem {i}: «leccion» debe ser una de las del repaso')
            if len(e.get('items', [])) != d['test']['puntos']:
                self.err.append(f"test: {len(e.get('items', []))} huecos y {d['test']['puntos']} puntos")
        if 'tachados' not in d and not bilan:
            self.err.append('lección: falta «tachados» (usa [] solo si el libro no tacha nada)')
        self.marcas(d)
        for i, f in enumerate(d.get('tabla', []), 1):
            self.campos(f, f'tabla[{i}]', 'caso', 'estructura', 'criterio')
            self.ejemplo(f, f'tabla[{i}]')
        for i, m in enumerate(d.get('modulos', []), 1):
            self.campos(m, f'modulos[{i}]', 'titulo', 'grupos')
            for g in m.get('grupos', []):
                self.campos(g, f'modulos[{i}]', 'idea', 'ejemplos')
                for e in g.get('ejemplos', []):
                    self.ejemplo(e, f'modulos[{i}]')
        for i, p in enumerate(d.get('pares', []), 1):
            self.campos(p, f'pares[{i}]', 'titulo', 'a', 'b')
            for l in 'ab':
                self.ejemplo(p.get(l, {}), f'pares[{i}].{l}')
        for i, e in enumerate(d.get('extra', []), 1):
            self.ejemplo(e, f'extra[{i}]')
        for i, a in enumerate(d.get('alertas', []), 1):
            if self.campos(a, f'alertas[{i}]', 'titulo', 'mal', 'bien', 'es', 'por_que'):
                self.frances.append((f'alertas[{i}]', a['bien']))
                self.erroneo += a['mal']
        for i, f in enumerate(d.get('formulas', []), 1):
            for e in f.get('items', []):
                self.ejemplo(e, f'formulas[{i}]')
        for grupo in ('libro', 'graduados'):
            for i, e in enumerate(d.get(grupo, {}).get('ejercicios', []), 1):
                self.ejercicio(e, f'{grupo} ejercicio {i}', grupo == 'libro')
        self.campos(d.get('libro', {}), 'libro', 'pagina', 'ejercicios')
        self.campos(d.get('graduados', {}), 'graduados', 'ejercicios')

        self.erroneo += re.findall(r'~~(.+?)~~', json.dumps(d, ensure_ascii=False))
        for t in d.get('tachados', []):
            if not self.campos(t, 'tachados', 'libro'):
                continue
            pats = t.get('patrones', [])
            for p in pats:
                for lugar, frase in self.frances:
                    if contiene(p, frase):
                        self.err.append(f'{lugar}: usa «{p}», que el libro tacha → {frase[:80]}')
            if pats and not any(contiene(p, x) for p in pats for x in self.erroneo):
                self.err.append(f'tachados: «{t["libro"]}» no aparece como error en ninguna alerta')
            if not pats:
                self.avisos.append(f'tachados: «{t["libro"]}» sin patrones; compruébalo a mano ({t.get("nota", "")})')
        return self


# ------------------------------------------------------------------ piezas HTML
ic = lambda n, st='': f'<span class="material-symbols-outlined"{st}>{n}</span>'


def js_texto(s):
    s = re.sub(r'\s+', ' ', plano(s)).replace('\\', '\\\\').replace("'", "\\'")
    return html.escape(s, quote=True).replace('&#x27;', "'")


def oir(s):
    return (f'<button class="audio-icon-btn" onclick="speakText(\'{js_texto(s)}\')" '
            f'title="Écouter" aria-label="Écouter">{ic("volume_up")}</button>')


def frases_oibles(h):
    """Texto francés largo: cada frase suena por separado al tocarla."""
    partes = re.split(r'(?<=[.!?…»])\s+(?=(?:<strong>)?[«A-ZÀÂÇÉÈÊÎÔŒ])', h.strip())
    return ' '.join(oible(p).replace('class="fr"', 'class="fr fr-phrase"', 1) for p in partes)


def consigna(e):
    """Con consigna_es, la consigna está en francés: lleva altavoz y cada palabra propuesta suena."""
    if not e.get('consigna_es'):
        return fmt(e['consigna'])
    lista = lambda m: ', '.join(f'__{x}__' for x in m[1].split(', '))
    return f"{fmt(re.sub(r'[*]{2}(.+?)[*]{2}', lista, e['consigna']))} {oir(e['consigna'])}"


def oir_todo(s, etiqueta):
    return f'<button class="btn-audio-full" onclick="speakText(\'{js_texto(s)}\')">{ic("volume_up")} {etiqueta}</button>'


def pildoras(fr):
    letras, negrita = [], False
    for trozo in re.split(r'(\*\*)', re.sub(r' ([?!:;»%])', '\u00a0\\1', fr).replace('« ', '«\u00a0').replace('– ', '–\u00a0')):
        if trozo == '**':
            negrita = not negrita
        else:
            letras += [(c, negrita) for c in trozo.replace('*', '')]
    palabras, actual = [], []
    for c, n in letras + [(' ', False)]:
        if c == ' ':
            if actual:
                palabras.append(actual)
            actual = []
        else:
            actual.append((c, n))
    return ''.join('<span class="word-pill{}">{}</span>'.format(
        ' target-word' if any(n for _, n in p) else '', esc(''.join(c for c, _ in p))) for p in palabras)


def ejemplo(e, ind):
    nota = f" → {fmt(e['nota'])}" if e.get('nota') else ''
    return (f'<div class="word-pills-group">{pildoras(e["fr"])}</div>\n{ind}{oir(e["fr"])}\n'
            f'{ind}<span class="translation-text">({fmt(e["es"])}{nota})</span>')


def respuestas(a):
    return '|'.join(dict.fromkeys(a.split('|')))


def campo(a, pista, n):
    w = max([90, len(pista) * 9 + 30] + [len(x) * 9 + 34 for x in a.split('|')])
    return (f'<input type="text" class="input-profrance" data-answers="{html.escape(respuestas(a))}" '
            f'placeholder="{html.escape(pista)}" aria-label="Réponse {n}" autocomplete="off" autocapitalize="off" '
            f'spellcheck="false" style="min-width: 0; width: {w}px; max-width: 100%;">')


def comentario(t):
    b = '=' * 65
    return f'\n    <!-- {b} -->\n    <!-- {t:<65} -->\n    <!-- {b} -->'


def tarjeta(tag, id, icono, t):
    return (f'    <{tag} class="m3-card" id="{id}">\n      <div class="card-header">\n'
            f'        <span class="material-symbols-outlined card-header-icon">{icono}</span>\n'
            f'        <h2 class="card-title">{t}</h2>\n      </div>\n      <hr class="card-divider">\n')


def h3(t, id=None, top=28):
    i = f' id="{id}"' if id else ''
    return f'      <h3 class="section-topic-title"{i} style="margin-top: {top}px;">{fmt(t)}</h3>'


def teoria(d, w, O):
    """Pasos 1 y 2 de una lección. Devuelve su índice."""
    indice = [('sec-theorie', 'psychology', 'Regla y error raíz'), ('sec-tableau', 'table_chart', 'Tabla de decisión'),
              ('sec-contrastes', 'compare_arrows', 'Pares mínimos'),
              ('sec-alertes', 'warning', 'Alertas y fonética' if d.get('fonetica') else 'Alertas')]

    # Paso 1
    w(comentario('PASO 1 Y 2 : TEORÍA'))
    w(tarjeta('main', 'sec-theorie', 'psychology', 'Paso 1: Comprensión Lógica Rápida'))
    w(h3('1. Deconstrucción del error raíz', top=0))
    for p in d['intro']:
        w(f'      <p style="font-size: 1.02rem; margin-bottom: 14px;">{fmt(p)}</p>')
    w(f'''
      <div class="profrance-box box-info" style="margin-bottom: 20px;">
        <div class="box-title">{ic("lightbulb")}<span>{fmt(d["regla"]["titulo"])}</span></div>
        <ol style="padding-left: 20px; display: flex; flex-direction: column; gap: 8px;">''')
    O.extend(f'          <li>{fmt(r)}</li>' for r in d['regla']['puntos'])
    w('        </ol>\n      </div>\n')
    if d.get('contraste_raiz'):
        c = d['contraste_raiz']
        w(f'      <p style="font-size: 1.02rem; margin-bottom: 14px;">{fmt(c["texto"])}</p>\n      <ul class="example-sentences-list">')
        for p in c['pares']:
            w(f'        <li class="example-sentence-row"><span class="bullet-square">▪</span><span><strong>Español:</strong> {fmt(p["es"])} → <strong>Francés:</strong></span><div class="word-pills-group">{pildoras(p["fr"])}</div>{oir(p["fr"])}</li>')
        w('      </ul>\n')
    w(h3('2. Tabla de decisión conceptual', 'sec-tableau'))
    w('''      <div class="table-container">
        <table class="profrance-table">
          <thead>
            <tr>
              <th>Caso o contexto de uso</th>
              <th>Estructura</th>
              <th>Criterio mental rápido</th>
              <th>Ejemplo en francés y traducción</th>
            </tr>
          </thead>
          <tbody>''')
    for f in d['tabla']:
        dicho = f.get('audio') or voz(f['estructura'])
        clase = 'adv' if f.get('color') == 2 else 'prep'
        w(f'''            <tr>
              <td><strong>{fmt(f["caso"])}</strong></td>
              <td><span class="table-pill-{clase}" onclick="speakText('{js_texto(dicho)}')">{esc(f["estructura"])}</span></td>
              <td>{fmt(f["criterio"])}</td>
              <td>
                <em>{fmt(f["fr"])}</em>
                {oir(f["fr"])}
                <div class="translation-text">{fmt(f["es"])}</div>
              </td>
            </tr>''')
    w('          </tbody>\n        </table>\n      </div>\n')

    # Paso 2
    w('      <h2 class="card-title" style="margin-top: 36px;">Paso 2: Teoría por Módulos Contrastados</h2>\n      <hr class="card-divider">')
    for i, m in enumerate(d['modulos'], 1):
        w(h3(f'Módulo {i}: {m["titulo"]}') + '\n      <ul class="concept-list">')
        for g in m['grupos']:
            w(f'        <li>\n          {fmt(g["idea"])}\n          <ul class="example-sentences-list">')
            for e in g['ejemplos']:
                w(f'            <li class="example-sentence-row">\n              <span class="bullet-square">▪</span>\n              {ejemplo(e, " " * 14)}\n            </li>')
            w('          </ul>\n        </li>')
        w('      </ul>\n')
    w(h3('Pares Mínimos y Contrastes', 'sec-contrastes') + '\n      <div class="exercise-items-list">')
    for i, p in enumerate(d['pares'], 1):
        w(f'        <div class="exercise-row-item">\n          <div style="font-weight: 700; color: var(--md-sys-color-primary);">Par Mínimo {i} : {fmt(p["titulo"])}</div>')
        for l in 'ab':
            w(f'          <div class="example-sentence-row">\n            <strong>Phrase {l.upper()} :</strong>\n            {ejemplo(p[l], " " * 12)}\n          </div>')
        w('        </div>')
    w('      </div>\n')
    if d.get('extra'):
        w(h3('Ejemplos de la vida diaria y profesional') + '\n      <ul class="example-sentences-list">')
        for e in d['extra']:
            w(f'        <li class="example-sentence-row">\n          <span class="bullet-square">▪</span>\n          {ejemplo(e, " " * 10)}\n        </li>')
        w('      </ul>\n')
    w(h3('Alertas para Hispanohablantes', 'sec-alertes'))
    w(f'      <div class="profrance-box box-warning">\n        <div class="box-title">{ic("warning")}<span>¡Cuidado con estos {len(d["alertas"])} errores frecuentes!</span></div>\n        <ul>')
    for i, a in enumerate(d['alertas'], 1):
        mal = ''.join(f'            ✗ <del>{fmt(b)}</del><br>\n' for b in a['mal'])
        w(f'          <li>\n            <strong>{i}. {fmt(a["titulo"])}</strong><br>\n{mal}            ✓ <strong>{fmt(a["bien"])}</strong> {oir(a["bien"])} <span class="translation-text">({fmt(a["es"])})</span><br>\n            {fmt(a["por_que"])}\n          </li>')
    w('        </ul>\n      </div>\n')
    if d.get('fonetica'):
        f = d['fonetica']
        w(f'      <div class="profrance-box box-phonetics">\n        <div class="box-title">{ic("record_voice_over")}<span>{fmt(f["titulo"])}</span></div>\n        <p style="font-size: 0.95rem; margin-bottom: 8px;">{fmt(f["intro"])}</p>\n        <ul style="padding-left: 20px;">')
        for x in f['items']:
            w(f'          <li><strong>{oible(esc(x["texto"]))} {x["ipa"]}</strong> ({fmt(x["es"])}): {fmt(x["nota"])} {oir(x["texto"])}</li>')
        w('        </ul>\n      </div>\n')
    return indice


def formulas(d, w):
    w(h3('Casos Particulares y Fórmulas Fijas', 'sec-particuliers') + '\n      <div class="exercise-items-list">')
    for f in d['formulas']:
        w(f'        <div class="exercise-row-item">\n          <strong>{f.get("emoji", "")} {fmt(f["titulo"])}</strong>')
        for x in f['items']:
            nota = f' → {fmt(x["nota"])}' if x.get('nota') else ''
            w(f'          <div>• <em><strong>{fmt(x["fr"])}</strong></em> {oir(x["fr"])} ({fmt(x["es"])}){nota}.</div>')
        w('        </div>')
    w('      </div>')


def enlace_leccion(n, temas, dir_pagina):
    v = next(x for x in temas if x['num'] == str(n))
    return f'<a href="{os.path.relpath(v["url"], dir_pagina)}" style="color: var(--md-sys-color-primary); font-weight: 700;">Lección {n}: {esc(v["title"])}</a>'


def repaso(d, w, temas, dir_pagina):
    """Teoría de un bilan: una idea por lección, con su enlace. Devuelve su índice."""
    w(comentario('REPASO DE LAS LECCIONES'))
    w(tarjeta('main', 'sec-repaso', 'psychology', 'Repaso rápido antes de empezar'))
    for p in d['intro']:
        w(f'      <p style="font-size: 1.02rem; margin-bottom: 14px;">{fmt(p)}</p>')
    w('      <div class="exercise-items-list">')
    for x in d['repaso']:
        w(f'        <div class="exercise-row-item">\n          <div>{enlace_leccion(x["leccion"], temas, dir_pagina)}</div>\n          <div>{fmt(x["clave"])}</div>\n'
          f'          <div class="example-sentence-row">\n            {ejemplo(x, " " * 12)}\n          </div>\n        </div>')
    w('      </div>\n')
    return [('sec-repaso', 'psychology', 'Repaso rápido')]


def pagina(d, t, temas, dir_pagina):
    O = []
    w = O.append
    indice = repaso(d, w, temas, dir_pagina) if t['bilan'] else teoria(d, w, O)
    if d.get('formulas'):
        indice.append(('sec-particuliers', 'forum', 'Fórmulas fijas'))
        formulas(d, w)
    w('    </main>')

    # Recursos (solo si existen)
    if d.get('recursos'):
        indice.append(('sec-recursos', 'attachment', 'Infographie & PDF'))
        w(comentario('RECURSOS COMPLEMENTARIOS'))
        w(tarjeta('section', 'sec-recursos', 'attachment', 'Ressources & Supports Pédagogiques'))
        for r in d['recursos']:
            a, pdf = r['archivo'], r['archivo'].lower().endswith('.pdf')
            if not os.path.exists(os.path.join(RAIZ, dir_pagina, a)):
                sys.exit(f'ERROR: falta el recurso {dir_pagina}/{a}')
            vista = (f'<iframe src="{a}" class="resource-pdf-iframe" title="{html.escape(r["titulo"])}" loading="lazy"></iframe>' if pdf
                     else f'<img src="{a}" alt="{html.escape(r["titulo"])}" class="resource-img" loading="lazy">')
            icono, color, insignia = (('picture_as_pdf', '#B3261E', '<span class="resource-badge pdf-badge">Document PDF</span>') if pdf
                                      else ('image', 'var(--md-sys-color-primary)', '<span class="resource-badge">Infographie</span>'))
            estilo = f' style="color: {color}; font-size: 26px;"'
            w(f'''      <details class="profrance-details resource-collapsible-details" style="margin-bottom: 14px;">
        <summary class="profrance-summary resource-summary">
          <div style="display: flex; align-items: center; gap: 12px; flex: 1;">
            {ic(icono, estilo)}
            <div>
              <span class="resource-summary-title">{fmt(r["titulo"])}</span>
              <span class="resource-summary-desc">{fmt(r.get("descripcion", ""))}</span>
            </div>
          </div>
          {insignia}
        </summary>
        <div class="profrance-details-content resource-content">
          <div class="resource-preview-container">
            {vista}
          </div>
          <div class="resource-actions-bar">
            <a href="{a}" target="_blank" rel="noopener noreferrer" class="resource-btn">{ic("open_in_new")}<span>Ouvrir dans un nouvel onglet</span></a>
            <a href="{a}" download class="resource-btn">{ic("download")}<span>Télécharger</span></a>
          </div>
        </div>
      </details>''')
        w('    </section>')

    # Ejercicios
    todos = d['libro']['ejercicios'] + ([d['test']['ejercicio']] if t['bilan'] else []) + d['graduados']['ejercicios']
    total = sum(len(huecos(e.get('fr', ''))) + sum(len(huecos(i['fr'])) for i in e.get('items', [])) for e in todos)
    w(comentario('PROGRESO DE LOS EJERCICIOS'))
    w(f'''    <div class="progress-tracker-card" id="sec-exercices">
      <div class="progress-header">
        <span class="progress-title">Progression des exercices interactifs</span>
        <span class="progress-score-badge" id="globalProgressScore">0 / {total} complétés (0%)</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" id="globalProgressBar" style="width: 0%;"></div>
      </div>
    </div>''')

    def bloque(e, id):
        audio = ''
        if e['tipo'] == 'texto':
            audio = '\n          ' + oir_todo(resuelto(e['fr']), 'Écouter le texte')
        elif e['tipo'] == 'lectura':
            audio = '\n          ' + oir_todo(e['fr'], 'Écouter le texte')
        elif e['tipo'] == 'frases' and id.startswith('ex-grad'):
            audio = '\n          ' + oir_todo(' '.join(resuelto(i['fr']) for i in e['items']), 'Écouter les solutions')
        w(f'''
      <div class="exercise-block" id="{id}">
        <div class="exercise-title-bar">
          <div class="exercise-main-title">
            {ic(e.get("icono", "edit_note"))} {oible(esc(plano(e["titulo"])))}
          </div>{audio}
        </div>
''')
        if e['tipo'] == 'redaccion':
            return redaccion(e, id)
        if e['tipo'] == 'lectura':
            return lectura(e)
        ces = f'\n          <span style="font-size: 0.85rem; color: var(--text-muted);">{fmt(e["consigna_es"])}</span>' if e.get('consigna_es') else ''
        w(f'        <div class="exercise-consigna">\n          <span>{consigna(e)}</span>{ces}\n        </div>\n')
        soluciones = []
        if e['tipo'] == 'frases':
            w('        <div class="exercise-items-list">')
            for i, it in enumerate(e['items'], 1):
                n, trozos = str(it.get('n', i)), HUECO.split(it['fr'])
                h = ''
                for k, x in enumerate(trozos):
                    if k % 2:
                        h += f'\n              {campo(x, "(" + it["opciones"] + ")" if it.get("opciones") else "...", n)}'
                    elif x.strip():
                        h += f'\n              <span>{fmt(x.strip())}</span>'
                dicho = it.get('audio') or resuelto(it['fr']).split(' → ')[-1]
                if it.get('grupo'):
                    w(f'          <div style="font-weight: 700; margin-top: 10px; color: var(--md-sys-color-primary);">{oible(esc(it["grupo"]))}</div>')
                if it.get('leccion'):
                    h = h.replace('data-answers=', f'data-lecon="{it["leccion"]}" data-answers=')
                w(f'          <div class="exercise-row-item">\n            <div class="exercise-row-q">\n              <span class="item-num">{n}.</span>{h}\n              {oir(dicho)}\n            </div>\n            <div class="translation-text">({fmt(it["es"])})</div>\n          </div>')
                soluciones.append((n, trozos[1], it['por_que']))
            w('        </div>')
        else:
            cuenta = [0]

            def poner(m):
                cuenta[0] += 1
                return f'\n          {campo(html.unescape(m[1]), f"{cuenta[0]}...", cuenta[0])}\n          '
            cuerpo = re.sub(r'>\s+(?=[,.])', '>', HUECO.sub(poner, re.sub(r' ([?!:;»])', '\u00a0\\1', esc(e['fr'])).replace('« ', '«\u00a0'))).replace('\n\n', '<br><br>\n          ')
            w(f'''        <div style="background-color: var(--md-sys-color-surface-container-low); padding: 20px; border-radius: 14px; line-height: 2.2; font-size: 1rem; border: 1px solid var(--md-sys-color-surface-variant); margin-bottom: 18px;">
          {cuerpo}
        </div>
        <details class="profrance-details" style="margin-bottom: 18px;">
          <summary class="profrance-summary">{ic("translate")} Ver la traducción de apoyo</summary>
          <div class="profrance-details-content"><p style="line-height: 1.7;">{fmt(e["es"])}</p></div>
        </details>''')
            soluciones = list(zip(range(1, 99), huecos(e['fr']), e['por_que']))
        filas = '\n'.join(f'            <div class="solution-item-row"><strong>{n}. {oible(esc(" / ".join(a.split("|"))))} :</strong> {fmt(y)}</div>' for n, a, y in soluciones)
        w(f'''
        <div class="exercise-actions">
          <button class="btn-verify-m3" onclick="checkExercise('{id}')">
            {ic("check_circle")} Vérifier mes réponses
          </button>
          <button class="btn-reset-m3" onclick="resetExercise('{id}')">
            {ic("refresh")} Recommencer
          </button>
          <span class="feedback-badge" id="{id}-score" style="display: none;"></span>
        </div>{diagnostico(e, id)}

        <details class="profrance-details">
          <summary class="profrance-summary">
            {ic("lightbulb")} Voir les solutions détaillées &amp; explications
          </summary>
          <div class="profrance-details-content">
{filas}
          </div>
        </details>
      </div>''')

    def diagnostico(e, id):
        """Nota del test y lecciones que conviene repasar (js/lecon.js la rellena al corregir)."""
        lecciones = sorted({i['leccion'] for i in e.get('items', []) if i.get('leccion')})
        if not lecciones:
            return ''
        filas = '\n'.join(f'            <li data-lecon="{n}">{enlace_leccion(n, temas, dir_pagina)} <span></span></li>' for n in lecciones)
        return f'''
        <div class="profrance-box box-info test-bilan" id="{id}-bilan" style="margin-top: 16px;" aria-live="polite" hidden>
          <div class="box-title">{ic("school")}<span class="test-note"></span></div>
          <p class="test-conseil" style="font-size: 0.96rem;"></p>
          <ul style="padding-left: 20px; margin-top: 8px;">
{filas}
          </ul>
        </div>'''

    def lectura(e):
        versos = '<br><br>\n          '.join('<br>\n          '.join(oible(esc(v)).replace('class="fr"', 'class="fr fr-phrase"', 1) for v in x.split('\n')) for x in e['fr'].split('\n\n'))
        w(f'''        <div style="background-color: var(--md-sys-color-surface-container-low); padding: 20px; border-radius: 14px; line-height: 2; border: 1px solid var(--md-sys-color-surface-variant); margin-bottom: 18px;">
          {versos}
          <p style="margin-top: 12px; font-size: 0.88rem; color: var(--text-secondary);">{fmt(e["fuente"])}</p>
        </div>
        <details class="profrance-details" style="margin-bottom: 18px;">
          <summary class="profrance-summary">{ic("translate")} Ver la traducción de apoyo</summary>
          <div class="profrance-details-content"><p style="line-height: 1.7;">{fmt(e["es"]).replace(chr(10), "<br>")}</p></div>
        </details>
        <div style="display: flex; flex-direction: column; gap: 6px;">
{chr(10).join("          <p>• " + fmt(x) + "</p>" for x in e["nota"])}
        </div>
      </div>''')

    def redaccion(e, id):
        clave = f'french_grammar_{d["id"]}_{id}'
        w(f'''        <div class="exercise-consigna">
          <span><strong>{fmt(e["fr"])}</strong></span>
          {oir(e["fr"])}
        </div>
        <p style="font-size: 0.88rem; color: var(--text-secondary); margin-bottom: 12px;">({fmt(e["es"])})</p>

        <textarea id="{id}-input" data-essay-key="{clave}" data-word-count="{id}-count" aria-label="{html.escape(plano(e["titulo"]))}" class="input-profrance" style="width: 100%; min-height: 120px; padding: 12px; line-height: 1.6; border-radius: 14px; text-align: left;" placeholder="{html.escape(e.get("ayuda", "Rédigez ici votre texte..."))}"></textarea>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px; font-size: 0.84rem; color: var(--text-secondary);">
          <span id="{id}-count">0 mots rédigés</span>
          <button class="btn-reset-m3" style="padding: 4px 14px; font-size: 0.82rem;" onclick="saveEssay('{id}-input', '{clave}')">
            <span class="material-symbols-outlined" style="font-size: 18px;">save</span> Sauvegarder
          </button>
        </div>

        <details class="profrance-details">
          <summary class="profrance-summary">
            {ic("lightbulb")} Voir un modèle de réponse et sa traduction
          </summary>
          <div class="profrance-details-content">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <strong>Modèle de réponse :</strong>
              {oir_todo(e["modelo_fr"], "Écouter")}
            </div>
            <p style="line-height: 1.8; color: var(--text-primary);">{frases_oibles(fmt(e["modelo_fr"]))}</p>
            <div style="font-size: 0.9rem; color: var(--text-secondary); border-top: 1px dashed var(--md-sys-color-outline-variant); padding-top: 10px; line-height: 1.7;">
              <strong>Traducción del modelo :</strong><br>
              {fmt(e["modelo_es"])}
            </div>
          </div>
        </details>
      </div>''')

    pag = d['libro']['pagina']
    nombre = f"Récréation n° {t['bilan']}" if t['bilan'] else 'Exercices du Livre'
    indice.append(('sec-exercices-livre', 'auto_stories', nombre))
    w(comentario('EJERCICIOS DEL LIBRO (PISTAS Y CORRECCIÓN)'))
    w(tarjeta('section', 'sec-exercices-livre', 'auto_stories', oible(f'{nombre} (Manuel de Référence, p. {pag})')))
    donde = f'las **páginas {pag}**' if '-' in str(pag) else f'la **página {pag}**'
    w(f'      <div class="profrance-box box-info" style="margin-bottom: 20px;">\n        <div class="box-title">{ic("menu_book")}<span>Cómo usar esta sección</span></div>\n        <p style="font-size: 0.96rem;">{fmt(f"Abre tu manual en {donde}. Aquí tienes el número de cada hueco y una pista breve; escribe tu respuesta y compruébala. Los enunciados completos están en el libro.")}</p>\n      </div>')
    for i, e in enumerate(d['libro']['ejercicios'], 1):
        bloque(e, f'ex-livre-{i}')
    w('    </section>')
    if t['bilan']:
        x, nombre = d['test'], f"Sondage-test n° {t['bilan']}"
        indice.append(('sec-test', 'quiz', nombre))
        w(comentario('TEST DEL LIBRO (PISTAS, NOTA Y DIAGNÓSTICO)'))
        w(tarjeta('section', 'sec-test', 'quiz', oible(f'{nombre} (Manuel de Référence, p. {x["pagina"]})')))
        bloque(x['ejercicio'], 'ex-test-1')
        w('    </section>')
    indice.append(('sec-exercices-gradues', 'fitness_center', 'Entraînement' if t['bilan'] else 'Exercices Gradués'))
    w(comentario('EJERCICIOS GRADUADOS ADICIONALES'))
    w(tarjeta('section', 'sec-exercices-gradues', 'fitness_center', oible('Entraînement : toutes les leçons du chapitre') if t['bilan'] else 'Paso 3: ' + oible("Exercices d'Entraînement Gradués")))
    for i, e in enumerate(d['graduados']['ejercicios'], 1):
        bloque(e, f'ex-grad-{i}')
    w('    </section>')

    n_ej = sum('(suite)' not in e['titulo'] and e['tipo'] != 'lectura' for e in todos)
    valores = dict(
        ID=d['id'], TITULO=esc(t['title']), OIR_TITULO=oir(t['title'].replace(' et ', ', ')), SUBTITULO_FR=esc(t['subtitle']), SUBTITULO_OIBLE=oible(esc(t['subtitle'])), SUBTITULO_ES=fmt(d['subtitulo_es']),
        DESCRIPCION=html.escape(f"{t['title']} - {t['subtitle']}. Explicación en español, ejemplos con audio y ejercicios interactivos B2/C1/C2."),
        MINUTOS=str(d.get('minutos', 35)), UNIDAD=esc(f"Unité {t['n_cap']} : {t['capitulo']}"), EJERCICIOS=str(n_ej),
        CUERPO='\n'.join(O), NAV=navegacion(t, temas, dir_pagina),
        INDICE=''.join(f'      <a href="#{i}" class="mini-sommaire-link" onclick="closeMiniSommaire()">\n        {ic(c)}\n        <span>{n}. {x}</span>\n      </a>\n' for n, (i, c, x) in enumerate(indice, 1)))
    with open(os.path.join(AQUI, '..', 'assets', 'plantilla.html'), encoding='utf-8') as f:
        plantilla = f.read()
    return re.sub(r'\{\{(\w+)\}\}', lambda m: valores[m[1]], plantilla), total, n_ej


def navegacion(t, temas, dir_pagina):
    def tarjeta_nav(v, sig):
        flecha = f'        <div class="bottom-nav-icon">\n          {ic("arrow_forward" if sig else "arrow_back")}\n        </div>\n'
        listo = v['status'] == 'ready'
        que = 'Bilan' if v['bilan'] else 'Leçon'
        nombre = esc(v['title']) if v['bilan'] else f"{int(v['num']):02}. {esc(v['title'])}"
        etiqueta = (f"{que} {'suivant' if sig else 'précédent'}{'' if v['bilan'] else 'e'}") + ('' if listo else ' · À venir')
        texto = (f'        <div class="bottom-nav-text"{" style=" + chr(34) + "text-align: right;" + chr(34) if sig else ""}>\n'
                 f'          <span class="bottom-nav-tag">{etiqueta}</span>\n'
                 f'          <span class="bottom-nav-title">{nombre}</span>\n        </div>\n')
        cuerpo = texto + flecha if sig else flecha + texto
        if not listo:
            return f'      <div class="bottom-nav-card disabled" title="{que} à venir">\n{cuerpo}      </div>\n'
        titulo = ('Passer au bilan' if sig else 'Retourner au bilan') if v['bilan'] else 'Passer à la leçon suivante' if sig else 'Retourner à la leçon précédente'
        return f'      <a href="{os.path.relpath(v["url"], dir_pagina)}" class="bottom-nav-card" title="{titulo}">\n{cuerpo}      </a>\n'
    i = t['orden'] - 1
    antes = tarjeta_nav(temas[i - 1], False) if i else (
        '      <a href="../../../index.html" class="bottom-nav-card" title="Retourner au sommaire">\n'
        f'        <div class="bottom-nav-icon">\n          {ic("home")}\n        </div>\n        <div class="bottom-nav-text">\n'
        '          <span class="bottom-nav-tag">Sommaire</span>\n          <span class="bottom-nav-title">Toutes les leçons</span>\n        </div>\n      </a>\n')
    luego = tarjeta_nav(temas[i + 1], True) if i + 1 < len(temas) else ''
    lecciones = sum(not x['bilan'] for x in temas)
    donde = f"Bilan {t['bilan']}" if t['bilan'] else f"Leçon {int(t['num']):02} / {lecciones}"
    estilo = ' style="font-size: 18px; color: var(--md-sys-color-primary);"'
    return (f'    <nav class="bottom-lesson-nav" aria-label="Navigation entre leçons">\n{antes}\n'
            f'      <div class="bottom-nav-status">\n        {ic("school", estilo)}\n'
            f'        <span>{donde}</span>\n      </div>\n\n{luego}    </nav>')


# ------------------------------------------------------------------ Markdown
def markdown_teoria(d, t, M, m, ej):
    celda = lambda s: s.replace('|', '\\|')
    m(f"# {t['title']}\n\n*{t['subtitle']} — {d['subtitulo_es']}*\n\n## PASO 1: Comprensión Lógica Rápida y Deconstrucción del Español\n\n### 1. Deconstrucción del error raíz\n")
    for p in d['intro']:
        m(p + '\n')
    m(f"**{d['regla']['titulo']}:**\n")
    M.extend(f'{i}. {r}' for i, r in enumerate(d['regla']['puntos'], 1))
    if d.get('contraste_raiz'):
        m('\n' + d['contraste_raiz']['texto'] + '\n')
        M.extend(f"- {p['es']} → {p['fr']}" for p in d['contraste_raiz']['pares'])
    m('\n### 2. Tabla de decisión conceptual\n\n| Caso o contexto de uso | Estructura | Criterio mental rápido | Ejemplo en francés con traducción |\n| :--- | :--- | :--- | :--- |')
    M.extend(celda(f"{f['caso']}¦**{f['estructura']}**¦{f['criterio']}¦{f['fr']} ({f['es']})").replace('¦', ' | ').join(('| ', ' |')) for f in d['tabla'])
    m('\n## PASO 2: Teoría por Módulos Contrastados y Expansión de Ejemplos\n')
    for i, x in enumerate(d['modulos'], 1):
        m(f"### Módulo {i}: {x['titulo']}\n")
        for g in x['grupos']:
            m('- ' + g['idea'])
            M.extend('  - ' + ej(e) for e in g['ejemplos'])
        m('')
    m('### Pares mínimos y contrastes\n')
    for i, p in enumerate(d['pares'], 1):
        m(f"**Par mínimo {i}: {plano(p['titulo'])}**\n\n- Phrase A: {ej(p['a'])}\n- Phrase B: {ej(p['b'])}\n")
    if d.get('extra'):
        m('### Ejemplos de la vida diaria y profesional\n')
        M.extend('- ' + ej(e) for e in d['extra'])
        m('')
    m('### Alertas para hispanohablantes\n')
    for i, a in enumerate(d['alertas'], 1):
        m(f"{i}. **{plano(a['titulo'])}**")
        M.extend(f'   - ✗ {b}' for b in a['mal'])
        m(f"   - ✓ {a['bien']} ({a['es']})\n   - {a['por_que']}")
    if d.get('fonetica'):
        f = d['fonetica']
        m(f"\n### {f['titulo']}\n\n{f['intro']}\n")
        M.extend(f"- **{x['texto']}** {x['ipa']} ({x['es']}): {x['nota']}" for x in f['items'])


def markdown(d, t):
    M = []
    m = M.append
    ej = lambda e: f"{e['fr']} ({e['es']})" + (f" → {e['nota']}" if e.get('nota') else '')
    if t['bilan']:
        m(f"# {t['title']}\n\n*{t['subtitle']} — {d['subtitulo_es']}*\n\n## Repaso rápido\n")
        for p in d['intro']:
            m(p + '\n')
        M.extend(f"- **Lección {x['leccion']}**: {x['clave']}\n  - {ej(x)}" for x in d['repaso'])
    else:
        markdown_teoria(d, t, M, m, ej)
    if d.get('formulas'):
        m('\n### Casos particulares y fórmulas fijas\n')
        for f in d['formulas']:
            m(f"**{plano(f['titulo'])}**\n")
            M.extend(f"- *{plano(e['fr'])}* ({e['es']})" + (f" → {e['nota']}" if e.get('nota') else '') for e in f['items'])
            m('')

    def enunciado(e):
        m(f"### {e['titulo']}\n")
        if e['tipo'] == 'redaccion':
            return m(f"{e['fr']} ({e['es']})\n")
        if e['tipo'] == 'lectura':
            notas = '\n'.join(f'- {x}' for x in e['nota'])
            return m('> ' + re.sub(r'\n(?!>|\n)', '\n> ', e['fr'].replace('\n\n', '\n>\n')).replace('\n', '  \n') + f"\n\n{e['fuente']}\n\n{e['es']}\n\n{notas}\n")
        m(e['consigna'] + (f"\n\n{e['consigna_es']}" if e.get('consigna_es') else '') + '\n')
        if e['tipo'] == 'frases':
            for i, it in enumerate(e['items'], 1):
                op = f" ({it['opciones']})" if it.get('opciones') else ''
                m(f"- **{it.get('n', i)}.** {HUECO.sub('________', it['fr'])}{op}\n  - {it['es']}")
        else:
            c = [0]

            def num(_):
                c[0] += 1
                return f'({c[0]}) ________'
            m(f"{HUECO.sub(num, e['fr'])}\n\nTraducción de apoyo: {e['es']}")
        m('')

    def solucion(e):
        if e['tipo'] == 'lectura':
            return
        m(f"### {e['titulo']}\n")
        if e['tipo'] == 'redaccion':
            return m(f"**Modelo de respuesta:** {e['modelo_fr']}\n\n**Traducción:** {e['modelo_es']}\n")
        if e['tipo'] == 'frases':
            for i, it in enumerate(e['items'], 1):
                g = huecos(it['fr'])[0].split('|')
                tb = f" (también: {', '.join(g[1:])})" if g[1:] else ''
                m(f"- **{it.get('n', i)}.** {resuelto_negrita(it['fr'])}{tb}\n  - {it['por_que']}")
        else:
            m(resuelto_negrita(e['fr']) + '\n')
            M.extend(f"{i}. **{' / '.join(g.split('|'))}**: {y}" for i, (g, y) in enumerate(zip(huecos(e['fr']), e['por_que']), 1))
        m('')
    m(f"\n## EJERCICIOS DEL LIBRO (p. {d['libro']['pagina']})\n\nLos enunciados completos están en el manual; aquí figura solo una pista breve por hueco.\n")
    for e in d['libro']['ejercicios']:
        enunciado(e)
    m('## SOLUCIONARIO DE LOS EJERCICIOS DEL LIBRO\n')
    for e in d['libro']['ejercicios']:
        solucion(e)
    if t['bilan']:
        m(f"## SONDAGE-TEST (p. {d['test']['pagina']}, {d['test']['puntos']} puntos)\n")
        enunciado(d['test']['ejercicio'])
        m('## SOLUCIONARIO DEL TEST\n')
        solucion(d['test']['ejercicio'])
    m('## PASO 3: Hoja de Ejercicios Graduada Adicional (Sin resolver)\n')
    for e in d['graduados']['ejercicios']:
        enunciado(e)
    m('## PASO 4: Solucionario Pedagógico de los Ejercicios Adicionales\n')
    for e in d['graduados']['ejercicios']:
        solucion(e)
    return re.sub(r'\n{3,}', '\n\n', '\n'.join(M)).rstrip() + '\n'


# ------------------------------------------------------------------ portal
def activar_en_portal(t, url, tags):
    s = leer('js/temas-data.js')
    i = s.index(f'id: "{t["id"]}"')
    j = s.index('}', i)
    b = s[i:j]
    b = re.sub(r'status: "\w+"', 'status: "ready"', b, count=1)
    b = re.sub(r'url: "[^"]*"', lambda _: f'url: "{url}"', b, count=1)
    if tags:
        juntas = list(dict.fromkeys(t.get('tags', []) + tags))
        b = re.sub(r'tags: \[[^\]]*\]', lambda _: 'tags: ' + json.dumps(juntas, ensure_ascii=False), b, count=1)
    escribir('js/temas-data.js', s[:i] + b + s[j:])
    t.update(status='ready', url=url)


num_readme = lambda t: '✦' if t['bilan'] else f"{int(t['num']):02}"


def fila_readme(t, d):
    a = os.path.basename(t['url'])
    rec = ' · '.join(f"[{'Blueprint PDF' if r['archivo'].lower().endswith('.pdf') else 'Infographie'}]({a[:-5]}/{r['archivo']})" for r in d.get('recursos', [])) or '—'
    return f"| **{num_readme(t)}** | **{t['title']}** | [`{a}`]({a[:-5]}/{a}) | {rec} | ✅ Prêt |"


def actualizar_readme(t, d, temas):
    ruta = f"{os.path.dirname(os.path.dirname(t['url']))}/README.md"
    s = leer(ruta)
    eol = '\r\n' if '\r\n' in s else '\n'
    fila = fila_readme(t, d)
    s, n = re.subn(rf"(?m)^\| \*\*{num_readme(t)}\*\* \|[^\r\n]*", lambda _: fila, s)
    if not n and t['bilan'] and '| N° |' in s:
        s = s.rstrip() + eol + fila + eol
    elif not n:
        filas = ['| N° | Sujet | Fichier interactif | Ressources complémentaires | Statut |', '| :--- | :--- | :--- | :--- | :---: |']
        filas += [fila if x is t else f"| **{num_readme(x)}** | {x['title']} | *À venir* | — | ⏳ Planifié |" for x in temas if x['n_cap'] == t['n_cap']]
        s = s.rstrip() + eol * 2 + eol.join(filas) + eol
    escribir(ruta, s)


def enlazar_vecinas(t, temas):
    i = t['orden'] - 1
    for v in temas[max(0, i - 1):i] + temas[i + 1:i + 2]:
        if v['status'] == 'ready' and os.path.exists(os.path.join(RAIZ, v['url'])):
            s = leer(v['url'])
            if os.path.basename(t['url']) not in s:
                nav = navegacion(v, temas, os.path.dirname(v['url']))
                nuevo = re.sub(r' *<nav class="bottom-lesson-nav".*?</nav>', lambda _: nav, s, flags=re.S)
                escribir(v['url'], nuevo)
                print('  enlazada', v['url'])


# ------------------------------------------------------------------ control final
class Estructura(HTMLParser):
    VACIAS = set('area base br col embed hr img input link meta source track wbr'.split())

    def __init__(self):
        super().__init__()
        self.pila, self.ids, self.enlaces, self.err = [], collections.Counter(), [], []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.ids[a.get('id')] += 1
        self.enlaces += [a[k] for k in ('href', 'src') if k in a]
        if tag not in self.VACIAS:
            self.pila.append(tag)

    def handle_endtag(self, tag):
        if self.pila and self.pila[-1] == tag:
            self.pila.pop()
        elif tag not in self.VACIAS:
            self.err.append(f'etiqueta </{tag}> mal cerrada en la línea {self.getpos()[0]}')


def revisar_html(ruta):
    p = Estructura()
    s = leer(ruta)
    p.feed(s)
    e = p.err + [f'id repetido: {k}' for k, v in p.ids.items() if k and v > 1]
    for l in p.enlaces:
        if l.startswith('#') and l[1:] not in p.ids:
            e.append(f'ancla rota: {l}')
        elif not re.match(r'https?:|#', l) and not os.path.exists(os.path.join(RAIZ, os.path.dirname(ruta), l)):
            e.append(f'enlace roto: {l}')
    return e


def pdf_sin_declarar(d, dir_pagina):
    """El PDF del libro no debe acabar en el repositorio, que es público."""
    r = subprocess.run(['git', '-c', 'core.quotePath=false', 'status', '--porcelain', '-uall'], cwd=RAIZ, capture_output=True, text=True).stdout
    ok = {f"{dir_pagina}/{x['archivo']}" for x in d.get('recursos', [])}
    nuevos = [l[3:].strip('"') for l in r.splitlines() if l[:2].strip() in ('??', 'A', 'AM') and l.strip('"').lower().endswith('.pdf')]
    return [f'PDF nuevo sin declarar en «recursos» (¿es el libro?): {p}' for p in nuevos if p not in ok]


def main():
    args = sys.argv[1:]
    if not args or args[0] in ('-h', '--help'):
        return print(__doc__)
    temas = temario()
    por_id = {t['id']: t for t in temas}
    por_num = {t['num']: t for t in temas if not t['bilan']}
    if args[0] == '--ruta':
        t = por_id.get(args[-1]) or por_num.get(args[-1].lstrip('0'))
        if not t:
            sys.exit('ERROR: usa el número del libro (1 a 85) o el id de js/temas-data.js (a-04, a-rec-1…).')
        print(f"{t['id']} · {t['title']} · {t['subtitle']} · p. {t['page']} · {t['status']}")
        return print('\n'.join(f'{k:5} {v}' for k, v in rutas(t).items()))
    solo_validar = args[0] == '--validar'
    with open(args[-1], encoding='utf-8') as f:
        d = json.load(f)
    if d.get('id') not in por_id:
        sys.exit(f"ERROR: el id «{d.get('id')}» no es una lección ni un bilan de js/temas-data.js")
    v = Validador(d).todo()
    for a in v.avisos:
        print('AVISO:', a)
    if v.err:
        sys.exit('\n'.join(f'ERROR: {e}' for e in v.err))
    if solo_validar:
        return print('Contenido válido.')
    t = por_id[d['id']]
    r = rutas(t, d.get('slug'))
    if os.path.abspath(args[-1]) != os.path.join(RAIZ, r['json']):
        sys.exit(f"ERROR: guarda el contenido en {r['json']}")
    dir_pagina = os.path.dirname(r['html'])
    t.update(status='ready', url=r['html'])
    s, total, n = pagina(d, t, temas, dir_pagina)
    escribir(r['html'], s)
    escribir(r['md'], markdown(d, t))
    activar_en_portal(t, r['html'], d.get('tags', []))
    actualizar_readme(t, d, temas)
    print(f'{n} ejercicios, {total} huecos\n  {r["html"]}\n  {r["md"]}')
    enlazar_vecinas(t, temas)
    e = revisar_html(r['html']) + pdf_sin_declarar(d, dir_pagina)
    if e:
        sys.exit('\n'.join(f'ERROR: {x}' for x in e))
    print('Correcto. Siguiente paso: probar.js')


if __name__ == '__main__':
    main()
