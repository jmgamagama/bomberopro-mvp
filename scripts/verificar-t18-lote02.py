#!/usr/bin/env python3
"""Cotejo LITERAL de las fichas del Tema 18, lote 02: flashover, backdraft, explosión de humo e inflamabilidad
(feat/t18-flashover, 08/11/2026).

Fuente: Manual de incendios (Manual 1) del CEIS Guadalajara y Grupo Tragsa, versión 6 (PDF de 13/10/2015), licencia
CC BY-NC-SA 4.0. El aviso de los manuales prohíbe distribuir sus imágenes sin autorización, así que el repo NO guarda los
PDF: data/fuentes/<ID>/meta.json lleva la URL y el SHA-256 del PDF publicado y data/fuentes/<ID>/paginas.json el texto
(pdftotext de poppler) de las páginas citadas.
  - CEIS-M1-P1: parte 1 «Teoría del fuego».
  - CEIS-M1-P3: parte 3 «Incendios de interior. Ventilación de incendios».

Uso:
  python3 scripts/verificar-t18-lote02.py [--online] [--json data/verificacion/t18-lote02.json]
  python3 scripts/verificar-t18-lote02.py --extraer DIR   (regenera paginas.json desde los PDF de DIR, tras comprobar su SHA-256)

Solo lectura (salvo --json y --extraer). Para cada ficha de src/data/tema18Lote02Recall.ts toma el texto de la página
citada (#page=N; espacios normalizados y ligaduras ﬁ/ﬂ desplegadas) y exige que la respuesta esté ENTERA y seguida en ese
texto. Sin coincidencia difusa ni quitar tildes. Comprueba además que ninguna respuesta repite la de otra ficha del registro
(src/data/*Recall.ts). Con --online descarga los PDF publicados, comprueba que su SHA-256 es el de meta.json y que el texto
de cada página citada coincide con paginas.json. Sale con código 1 si alguna no cuadra.
"""
from __future__ import annotations

import hashlib
import json
import pathlib
import re
import subprocess
import sys
import tempfile
import unicodedata

ROOT = pathlib.Path(__file__).resolve().parent.parent
TS = ROOT / 'src/data/tema18Lote02Recall.ts'
PDFS = ('CEIS-M1-P1', 'CEIS-M1-P3')
RE_FUENTE = re.compile(r' (CEIS-M1-P\d) \(PDF oficial.*#page=(\d+)$')


def norm(s: str) -> str:
    s = unicodedata.normalize('NFC', s).replace('\u00ad', '').replace('\ufb01', 'fi').replace('\ufb02', 'fl')
    return re.sub(r'\s+', ' ', s).strip()


def cards_of(path: pathlib.Path) -> list[dict]:
    src = path.read_text(encoding='utf8')
    i = src.index('_CARDS')
    a = src.index('[', src.index('=', i))
    return json.loads(re.sub(r',(\s*[\]}])', r'\1', src[a:src.rindex('];') + 1]))


def meta(fid: str) -> dict:
    return json.loads((ROOT / f'data/fuentes/{fid}/meta.json').read_text(encoding='utf8'))


def paginas(fid: str) -> dict[str, str]:
    p = ROOT / f'data/fuentes/{fid}/paginas.json'
    return json.loads(p.read_text(encoding='utf8'))['paginas'] if p.exists() else {}


def citadas(cards: list[dict]) -> dict[str, list[int]]:
    out: dict[str, set[int]] = {f: set() for f in PDFS}
    for c in cards:
        m = RE_FUENTE.search(c['fuente'])
        if m:
            out[m.group(1)].add(int(m.group(2)))
    return {k: sorted(v) for k, v in out.items()}


def texto_pdf(pdf: pathlib.Path, n: int) -> str:
    return subprocess.run(['pdftotext', '-f', str(n), '-l', str(n), str(pdf), '-'], capture_output=True, text=True, check=True).stdout


def sha(p: pathlib.Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def extraer(d: pathlib.Path, cards: list[dict]) -> int:
    for fid, pags in citadas(cards).items():
        m = meta(fid)
        pdf = d / m['url'].rsplit('/', 1)[1]
        if sha(pdf) != m['sha256_pdf']:
            print(f'ERROR: {pdf} no es el PDF esperado'); return 1
        out = {'id': fid, 'sha256_pdf': m['sha256_pdf'], 'herramienta': 'pdftotext (poppler), sin opciones de maquetación',
               'licencia': 'CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara (solo texto de las páginas citadas; sin imágenes)',
               'paginas': {str(n): texto_pdf(pdf, n) for n in pags}}
        (ROOT / f'data/fuentes/{fid}/paginas.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
        print(fid, 'páginas', pags)
    return 0


def online(cards: list[dict]) -> bool:
    ok = True
    with tempfile.TemporaryDirectory() as tmp:
        for fid, pags in citadas(cards).items():
            m = meta(fid)
            pdf = pathlib.Path(tmp) / f'{fid}.pdf'
            pdf.write_bytes(subprocess.run(['curl', '-sSfL', '-m', '300', '-A', 'Mozilla/5.0', m['url']], capture_output=True, check=True).stdout)
            igual = sha(pdf) == m['sha256_pdf']
            textos = paginas(fid)
            mismas = igual and all(texto_pdf(pdf, n) == textos.get(str(n)) for n in pags)
            ok &= igual and mismas
            print(f'PDF publicado {fid}:', 'idéntico a la copia (SHA-256)' if igual else 'DISTINTO',
                  '· texto de las páginas citadas idéntico a paginas.json' if mismas else '· TEXTO DISTINTO')
    return ok


def main() -> int:
    cards = cards_of(TS)
    if '--extraer' in sys.argv:
        return extraer(pathlib.Path(sys.argv[sys.argv.index('--extraer') + 1]), cards)
    for fid in PDFS:
        p = ROOT / f'data/fuentes/{fid}/paginas.json'
        if json.loads(p.read_text(encoding='utf8'))['sha256_pdf'] != meta(fid)['sha256_pdf']:
            print(f'ERROR: el texto de {fid} no corresponde al PDF esperado'); return 1
    otras = {}
    for p in sorted((ROOT / 'src/data').glob('*Recall.ts')):
        if p == TS:
            continue
        try:
            for c in cards_of(p):
                otras[norm(c['respuesta']).lower()] = c['id']
        except ValueError:
            pass
    malas, informe = 0, []
    for c in cards:
        m = RE_FUENTE.search(c['fuente'])
        if m:
            texto, donde = norm(paginas(m.group(1)).get(m.group(2), '')), f'{m.group(1)} pág. {int(m.group(2))}'
        else:
            texto, donde = '', '¿?'
        literal = bool(texto) and norm(c['respuesta']) in texto
        repetida = otras.get(norm(c['respuesta']).lower())
        ok = literal and not repetida
        malas += not ok
        informe.append({'id': c['id'], 'donde': donde, 'literal': literal, 'repite_respuesta_de': repetida})
        print('OK ' if ok else 'NO ', c['id'], donde, '·', c['apartado'], f'(repite {repetida})' if repetida else '')
    print(f'{sum(d["literal"] for d in informe)} de {len(cards)} literales en la página citada; '
          f'{sum(bool(d["repite_respuesta_de"]) for d in informe)} respuestas repetidas en el registro')
    if '--online' in sys.argv and not online(cards):
        return 1
    if '--json' in sys.argv:
        out = ROOT / sys.argv[sys.argv.index('--json') + 1]
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(json.dumps({'fichas': len(cards), 'literales': sum(d['literal'] for d in informe),
                                   'repetidas': sum(bool(d['repite_respuesta_de']) for d in informe),
                                   'pdfs': {fid: {'url': meta(fid)['url'], 'sha256': meta(fid)['sha256_pdf']} for fid in PDFS},
                                   'licencia': 'CC BY-NC-SA 4.0 (Grupo Tragsa y CEIS Guadalajara)',
                                   'detalle': informe}, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    return 1 if malas else 0


if __name__ == '__main__':
    sys.exit(main())
