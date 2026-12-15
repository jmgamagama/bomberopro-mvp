#!/usr/bin/env python3
"""Cotejo LITERAL de las fichas del Tema 14 «Vehículos contra incendios y de servicios auxiliares», lote 02
(feat/t14-prioritarios, 08/11/2026).

Fuentes: textos consolidados VIGENTES del BOE descargados con scripts/fuente_boe.py en data/fuentes/<ID>/ (texto.xml
original del BOE, bloques.json con la versión vigente de cada bloque y meta.json con URL, fecha de actualización y SHA-256):
  - BOE-A-2015-11722  RDL 6/2015, Ley sobre Tráfico, Circulación de Vehículos a Motor y Seguridad Vial
  - BOE-A-2003-23514  RD 1428/2003, Reglamento General de Circulación
  - BOE-A-1999-1826   RD 2822/1998, Reglamento General de Vehículos
  - BOE-A-2021-4194   RD 159/2021, servicios de auxilio en las vías públicas
  - BOE-A-2009-9481   RD 818/2009, Reglamento General de Conductores

Uso:
  python3 scripts/verificar-t14-lote02.py [--online] [--json data/verificacion/t14-lote02.json]

Solo lectura (salvo --json). Para cada ficha de src/data/tema14Lote02Recall.ts toma el bloque citado (#ancla del enlace
act.php del BOE) y exige que la respuesta esté ENTERA y seguida en el texto VIGENTE de ese bloque (NFC y espacios
normalizados; sin coincidencia difusa, sin quitar tildes ni cambiar mayúsculas). Del bloque se descartan las notas del BOE
(«Téngase en cuenta… Redacción anterior», «Se modifica…»): una respuesta que solo esté en la redacción anterior NO cuenta.
Comprueba además que texto.xml es el descargado (SHA-256 de meta.json) y que ninguna respuesta repite la de otra ficha del
registro (src/data/*Recall.ts). Con --online: cada norma sigue vigente (vigencia_agotada = N) y sin actualizaciones
posteriores a la copia, y el texto consolidado publicado hoy es idéntico (SHA-256) a texto.xml. Sale con código 1 si
alguna no cuadra.
"""
from __future__ import annotations

import hashlib
import json
import pathlib
import re
import sys
import unicodedata
import urllib.request
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent.parent
TS = ROOT / 'src/data/tema14Lote02Recall.ts'
NORMAS = ['BOE-A-1999-1826', 'BOE-A-2003-23514', 'BOE-A-2009-9481', 'BOE-A-2015-11722', 'BOE-A-2021-4194']
API = 'https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/{id}/{part}'
RE_BOE = re.compile(r'\. (BOE-A-\d{4}-\d+), texto consolidado \(últ\. actualización publicada el (\d\d/\d\d/\d{4})\): '
                    r'https://www\.boe\.es/buscar/act\.php\?id=(BOE-A-\d{4}-\d+)#([A-Za-z0-9-]+)$')
NOTAS = {'soloTexto', ''}  # notas del BOE (redacción anterior, «Se modifica…»): no son texto vigente


def norm(s: str) -> str:
    s = unicodedata.normalize('NFC', s)
    return re.sub(r'\s+', ' ', s).strip()


def cards_of(path: pathlib.Path) -> list[dict]:
    src = path.read_text(encoding='utf8')
    i = src.index('_CARDS')
    a = src.index('[', src.index('=', i))
    return json.loads(re.sub(r',(\s*[\]}])', r'\1', src[a:src.rindex('];') + 1]))


def meta(fid: str) -> dict:
    return json.loads((ROOT / f'data/fuentes/{fid}/meta.json').read_text(encoding='utf8'))


def sha(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()


def fecha(m: dict) -> str:
    f = m['fecha_actualizacion_boe']
    return f'{f[6:8]}/{f[4:6]}/{f[0:4]}'


_BLOQUES: dict[str, dict[str, str]] = {}


def bloque(norma: str, ref: str) -> str:
    if norma not in _BLOQUES:
        data = json.loads((ROOT / f'data/fuentes/{norma}/bloques.json').read_text(encoding='utf8'))
        _BLOQUES[norma] = {b['id']: norm(' '.join(p['texto'] for p in b['parrafos'] if p.get('clase', '') not in NOTAS))
                           for b in data}
    return _BLOQUES[norma].get(ref, '')


def get(norma: str, part: str) -> bytes:
    req = urllib.request.Request(API.format(id=norma, part=part),
                                 headers={'Accept': 'application/xml', 'User-Agent': 'BomberoPro-fuentes/1.0'})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def online(boes: set[str]) -> bool:
    ok = True
    for boe in sorted(boes):
        root = ET.fromstring(get(boe, 'metadatos'))
        m = {k: (root.findtext(f'.//{k}') or '').strip() for k in ('fecha_actualizacion', 'vigencia_agotada', 'estado_consolidacion')}
        local = meta(boe)
        vigente = m['vigencia_agotada'] == 'N'
        misma = m['fecha_actualizacion'] == local['fecha_actualizacion_boe']
        igual = sha(get(boe, 'texto')) == local['sha256_texto_xml']
        ok &= vigente and misma and igual
        print(f'{boe}: vigente={vigente} actualización BOE={m["fecha_actualizacion"]} copia={local["fecha_actualizacion_boe"]} '
              f'texto publicado {"idéntico a texto.xml (SHA-256)" if igual else "DISTINTO"}', 'OK' if vigente and misma and igual else 'NO CUADRA')
    return ok


def main() -> int:
    cards = cards_of(TS)
    for n in NORMAS:
        if sha((ROOT / f'data/fuentes/{n}/texto.xml').read_bytes()) != meta(n)['sha256_texto_xml']:
            print(f'ERROR: texto.xml de {n} no es el descargado'); return 1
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
        m = RE_BOE.search(c['fuente'])
        if m and m.group(1) == m.group(3) and m.group(2) == fecha(meta(m.group(1))):
            boes.add(m.group(1))
            texto, donde = bloque(m.group(1), m.group(4)), f'{m.group(1)}#{m.group(4)}'
        else:
            texto, donde = '', '¿?'
        literal = bool(texto) and norm(c['respuesta']) in texto
        repetida = otras.get(norm(c['respuesta']).lower())
        ok = literal and not repetida
        malas += not ok
        informe.append({'id': c['id'], 'donde': donde, 'literal': literal, 'repite_respuesta_de': repetida})
        print('OK ' if ok else 'NO ', c['id'], donde, '·', c['apartado'], f'(repite {repetida})' if repetida else '')
    print(f'{sum(d["literal"] for d in informe)} de {len(cards)} literales en el bloque vigente citado; '
          f'{sum(bool(d["repite_respuesta_de"]) for d in informe)} respuestas repetidas en el registro')
    if '--online' in sys.argv and not online(boes):
        return 1
    if '--json' in sys.argv:
        out = ROOT / sys.argv[sys.argv.index('--json') + 1]
        out.parent.mkdir(parents=True, exist_ok=True)
        por_fuente: dict[str, int] = {}
        for d in informe:
            k = d['donde'].split('#')[0]
            por_fuente[k] = por_fuente.get(k, 0) + 1
        out.write_text(json.dumps({'fichas': len(cards), 'literales': sum(d['literal'] for d in informe),
                                   'repetidas': sum(bool(d['repite_respuesta_de']) for d in informe),
                                   'por_fuente': dict(sorted(por_fuente.items())),
                                   'normas_boe': {n: {'url': meta(n)['url'], 'fecha_actualizacion_boe': meta(n)['fecha_actualizacion_boe'],
                                                      'sha256_texto_xml': meta(n)['sha256_texto_xml']} for n in sorted(boes)},
                                   'detalle': informe}, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    return 1 if malas else 0


if __name__ == '__main__':
    sys.exit(main())
