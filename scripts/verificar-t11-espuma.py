#!/usr/bin/env python3
"""Cotejo LITERAL de las fichas del Tema 11 «Instalaciones de extinción con espuma» (feat/t11-espuma, 02/11/2026).

Fuentes (todas aceptadas: BOE e INSST):
  - RD 513/2017, RIPCI (BOE-A-2017-6606): anexo I sección 1.ª ap. 9, apéndice del anexo I, anexo II tabla II y anexo IV.
  - RD 656/2017, ITC MIE APQ-1 (BOE-A-2017-8755): arts. 17, 24, 25 (cuadro V-1), 26, 27 y 51.
  - RD 164/2025, RSCIEI (BOE-A-2025-7190): anexo III, 7.3.
  - INSST, Enciclopedia de Salud y Seguridad en el Trabajo (OIT), Tomo II, cap. 41 «Incendios» (PDF de insst.es,
    copia en data/fuentes/INSST-OIT-CAP41/capitulo41-incendios.pdf): págs. 41.5 y 41.24.

Uso:  python3 scripts/verificar-t11-espuma.py [--online] [--json data/verificacion/t11-espuma.json]

Solo lectura (salvo el informe --json). Para cada ficha de src/data/tema11Recall.ts:
  - si cita el BOE, toma el bloque del ancla (#s1-2, #ar-40…) de data/fuentes/<ID>/bloques.json (versión vigente
    descargada con scripts/fuente_boe.py) y exige que la respuesta esté ENTERA y seguida en el texto del bloque;
  - si cita el INSST, lee la página #pNN del PDF (pdftotext, espacios normalizados) y exige lo mismo.
Sin coincidencia difusa ni quitar tildes. Con --online comprueba además en la API del BOE que cada norma sigue
vigente y que su última actualización es la descargada, y que el PDF publicado en insst.es es idéntico (SHA-256).
Sale con código 1 si alguna no cuadra.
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
TS = ROOT / 'src/data/tema11Recall.ts'
PDF = ROOT / 'data/fuentes/INSST-OIT-CAP41/capitulo41-incendios.pdf'
PDF_URL = 'https://www.insst.es/documents/94886/162520/Cap%C3%ADtulo%2041.%20Incendios.pdf'
PDF_SHA256 = '5c847211ddb87c8a27e28321b53dadd3b8261196205ed5b2c786e153b974bebd'
API = 'https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/{id}/metadatos'


def norm(s: str) -> str:
    s = unicodedata.normalize('NFC', s).replace('\u00ad', '')
    return re.sub(r'\s+', ' ', s).strip()


def fichas() -> list[dict]:
    src = TS.read_text(encoding='utf8')
    i = src.index('_CARDS')
    a = src.index('[', src.index('=', i))
    return json.loads(src[a:src.rindex('];') + 1])


_BLOQUES: dict[str, dict[str, str]] = {}


def bloque(boe: str, ref: str) -> str:
    if boe not in _BLOQUES:
        data = json.loads((ROOT / f'data/fuentes/{boe}/bloques.json').read_text(encoding='utf8'))
        _BLOQUES[boe] = {b['id']: norm(' '.join(p['texto'] for p in b['parrafos'])) for b in data}
    return _BLOQUES[boe].get(ref, '')


def pagina(n: int) -> str:
    out = subprocess.run(['pdftotext', '-f', str(n), '-l', str(n), str(PDF), '-'],
                         capture_output=True, text=True, check=True).stdout
    return norm(out)


def online(boes: set[str]) -> bool:
    ok = True
    for boe in sorted(boes):
        req = urllib.request.Request(API.format(id=boe), headers={'Accept': 'application/xml', 'User-Agent': 'BomberoPro-fuentes/1.0'})
        with urllib.request.urlopen(req, timeout=60) as r:
            root = ET.fromstring(r.read())
        m = {k: (root.findtext(f'.//{k}') or '').strip() for k in ('fecha_actualizacion', 'vigencia_agotada', 'estado_consolidacion')}
        local = json.loads((ROOT / f'data/fuentes/{boe}/meta.json').read_text(encoding='utf8'))['fecha_actualizacion_boe']
        bien = m['vigencia_agotada'] == 'N' and m['estado_consolidacion'] == 'Finalizado' and m['fecha_actualizacion'] == local
        ok &= bien
        print(f'{boe}: vigente={m["vigencia_agotada"] == "N"} consolidación={m["estado_consolidacion"]} '
              f'actualización BOE={m["fecha_actualizacion"]} copia={local}', 'OK' if bien else 'DISTINTA')
    data = subprocess.run(['curl', '-sSfL', '-m', '90', '-A', 'Mozilla/5.0', PDF_URL], capture_output=True, check=True).stdout
    igual = hashlib.sha256(data).hexdigest() == PDF_SHA256
    print('PDF INSST publicado:', 'idéntico a la copia' if igual else 'DISTINTO')
    return ok and igual


def main() -> int:
    if hashlib.sha256(PDF.read_bytes()).hexdigest() != PDF_SHA256:
        print('ERROR: la copia del PDF del INSST no es la esperada'); return 1
    cards = fichas()
    boes = set()
    malas, informe = 0, []
    for c in cards:
        m = re.search(r'act\.php\?id=(BOE-A-\d{4}-\d+)#([a-z0-9-]+)', c['fuente'])
        if m:
            boes.add(m.group(1))
            texto, donde = bloque(m.group(1), m.group(2)), f'{m.group(1)}#{m.group(2)}'
        else:
            p = re.search(r'\.pdf#p(\d+)$', c['fuente'])
            texto, donde = (pagina(int(p.group(1))), f'INSST-OIT-CAP41 pág. {int(p.group(1))}') if p else ('', '¿?')
        ok = bool(texto) and norm(c['respuesta']) in texto
        malas += not ok
        informe.append({'id': c['id'], 'donde': donde, 'literal': ok})
        print('OK ' if ok else 'NO ', c['id'], donde, '·', c['localizacion'].split(', ', 1)[-1])
    print(f'{len(cards) - malas} de {len(cards)} literales en el bloque o la página citados')
    if '--online' in sys.argv and not online(boes):
        return 1
    if '--json' in sys.argv:
        out = ROOT / sys.argv[sys.argv.index('--json') + 1]
        out.write_text(json.dumps({'fichas': len(cards), 'literales': len(cards) - malas, 'pdf_insst': {'url': PDF_URL, 'sha256': PDF_SHA256},
                                   'normas_boe': sorted(boes), 'detalle': informe}, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    return 1 if malas else 0


if __name__ == '__main__':
    sys.exit(main())
