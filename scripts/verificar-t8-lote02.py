#!/usr/bin/env python3
"""Cotejo LITERAL de las fichas del Tema 8 «Teoría del fuego», lote 02 (feat/t8-fuego-lote02, 08/11/2026).

Fuentes (todas aceptadas: INSST, BOE y MITECO), copias en data/fuentes/<ID>/ con su meta.json (URL y SHA-256):
  - INSST-T33: Tema 33 «El riesgo de incendio (I)» del temario de Titulados Superiores del INSST (v. abril 2025).
  - INSST-T41: Tema 41 «Explosiones» del mismo temario (PDF de 22/03/2026).
  - INSST-OIT-CAP41: Enciclopedia OIT, Tomo II, cap. 41 «Incendios», págs. 41.2-41.5.
  - INSST-NTP379 y INSST-NTP599: Notas Técnicas de Prevención del INSST.
  - MITECO-EVITA-FUEGO: manual «Evita el fuego... la diversidad es vida» (MITECO).
  - BOE-A-2017-8755 (RD 656/2017, ITC MIE APQ-0 y APQ-1) y BOE-A-2003-21339 (Ley 43/2003, de Montes), texto consolidado.

Uso:  python3 scripts/verificar-t8-lote02.py [--online] [--json data/verificacion/t8-fuego-lote02.json]

Solo lectura (salvo el informe --json). Para cada ficha de src/data/tema8Lote02Recall.ts lee la página citada del PDF
(#page=N; pdftotext, espacios normalizados y ligaduras tipográficas ﬁ/ﬂ desplegadas) o el bloque citado del BOE
(#id de bloque) y exige que la respuesta esté ENTERA y seguida en ese texto. Sin coincidencia difusa ni quitar tildes.
Comprueba además que ninguna respuesta repite la de otra ficha del registro (src/data/*Recall.ts).
Con --online comprueba que los PDF publicados son idénticos a las copias (SHA-256) y que las normas del BOE siguen
vigentes y sin actualizaciones posteriores a la copia del repo. Sale con código 1 si alguna no cuadra.
"""
from __future__ import annotations

import hashlib
import json
import pathlib
import re
import subprocess
import sys
import unicodedata
import urllib.request
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent.parent
TS = ROOT / 'src/data/tema8Lote02Recall.ts'
PDFS = ('INSST-T33', 'INSST-T41', 'INSST-OIT-CAP41', 'INSST-NTP379', 'INSST-NTP599', 'MITECO-EVITA-FUEGO')
API = 'https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/{id}/metadatos'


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


def pdf_path(fid: str) -> pathlib.Path:
    m = meta(fid)
    return ROOT / f'data/fuentes/{fid}' / m.get('archivo', 'capitulo41-incendios.pdf')


_PAG: dict[tuple[str, int], str] = {}


def pagina(fid: str, n: int) -> str:
    if (fid, n) not in _PAG:
        out = subprocess.run(['pdftotext', '-f', str(n), '-l', str(n), str(pdf_path(fid)), '-'],
                             capture_output=True, text=True, check=True).stdout
        _PAG[(fid, n)] = norm(out)
    return _PAG[(fid, n)]


_BLOQUES: dict[str, dict[str, str]] = {}


def bloque(boe: str, ref: str) -> str:
    if boe not in _BLOQUES:
        data = json.loads((ROOT / f'data/fuentes/{boe}/bloques.json').read_text(encoding='utf8'))
        _BLOQUES[boe] = {b['id']: norm(' '.join(p['texto'] for p in b['parrafos'])) for b in data}
    return _BLOQUES[boe].get(ref, '')


def curl(url: str) -> bytes:
    return subprocess.run(['curl', '-sSfL', '-m', '180', '-A', 'Mozilla/5.0', url], capture_output=True, check=True).stdout


def online(boes: set[str]) -> bool:
    ok = True
    for fid in PDFS:
        m = meta(fid)
        url = m.get('url_descarga', m['url'])
        igual = hashlib.sha256(curl(url)).hexdigest() == m['sha256_pdf']
        ok &= igual
        print(f'PDF publicado {fid}:', 'idéntico a la copia' if igual else 'DISTINTO')
    for boe in sorted(boes):
        req = urllib.request.Request(API.format(id=boe), headers={'Accept': 'application/xml', 'User-Agent': 'BomberoPro-fuentes/1.0'})
        with urllib.request.urlopen(req, timeout=60) as r:
            root = ET.fromstring(r.read())
        m = {k: (root.findtext(f'.//{k}') or '').strip() for k in ('fecha_actualizacion', 'vigencia_agotada')}
        local = meta(boe)['fecha_actualizacion_boe']
        bien = m['vigencia_agotada'] == 'N' and m['fecha_actualizacion'] == local
        ok &= bien
        print(f'{boe}: vigente={m["vigencia_agotada"] == "N"} actualización BOE={m["fecha_actualizacion"]} copia={local}', 'OK' if bien else 'DISTINTA')
    return ok


def main() -> int:
    for fid in PDFS:
        if hashlib.sha256(pdf_path(fid).read_bytes()).hexdigest() != meta(fid)['sha256_pdf']:
            print(f'ERROR: la copia del PDF {fid} no es la esperada'); return 1
    cards = cards_of(TS)
    otras = {}
    for p in sorted((ROOT / 'src/data').glob('*Recall.ts')):
        if p == TS:
            continue
        try:
            for c in cards_of(p):
                otras[norm(c['respuesta']).lower()] = c['id']
        except ValueError:
            pass
    boes: set[str] = set()
    malas, informe = 0, []
    for c in cards:
        b = re.search(r'act\.php\?id=(BOE-A-\d{4}-\d+)#([a-z0-9-]+)$', c['fuente'])
        p = re.search(r' (INSST-[A-Z0-9-]+|MITECO-[A-Z-]+) \(PDF oficial.*#page=(\d+)$', c['fuente'])
        if b:
            boes.add(b.group(1))
            texto, donde = bloque(b.group(1), b.group(2)), f'{b.group(1)}#{b.group(2)}'
        elif p:
            texto, donde = pagina(p.group(1), int(p.group(2))), f'{p.group(1)} pág. {int(p.group(2))}'
        else:
            texto, donde = '', '¿?'
        literal = bool(texto) and norm(c['respuesta']) in texto
        repetida = otras.get(norm(c['respuesta']).lower())
        ok = literal and not repetida
        malas += not ok
        informe.append({'id': c['id'], 'donde': donde, 'literal': literal, 'repite_respuesta_de': repetida})
        print('OK ' if ok else 'NO ', c['id'], donde, '·', c['localizacion'].split(', ')[-1], f'(repite {repetida})' if repetida else '')
    print(f'{sum(d["literal"] for d in informe)} de {len(cards)} literales en la página o el bloque citados; '
          f'{sum(bool(d["repite_respuesta_de"]) for d in informe)} respuestas repetidas en el registro')
    if '--online' in sys.argv and not online(boes):
        return 1
    if '--json' in sys.argv:
        out = ROOT / sys.argv[sys.argv.index('--json') + 1]
        out.write_text(json.dumps({'fichas': len(cards), 'literales': sum(d['literal'] for d in informe),
                                   'repetidas': sum(bool(d['repite_respuesta_de']) for d in informe),
                                   'pdfs': {fid: {'url': meta(fid)['url'], 'sha256': meta(fid)['sha256_pdf']} for fid in PDFS},
                                   'normas_boe': sorted(boes), 'detalle': informe}, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    return 1 if malas else 0


if __name__ == '__main__':
    sys.exit(main())
