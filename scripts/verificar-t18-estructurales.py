#!/usr/bin/env python3
"""Cotejo LITERAL de las fichas del Tema 18 «Incendios estructurales» (feat/t18-estructurales, 02/11/2026).

Fuentes (todas aceptadas: CTE de codigotecnico.org e INSST):
  - CTE DB SI «Seguridad en caso de incendio», versión de 4 de marzo de 2025 (RD 164/2025), PDF oficial de
    codigotecnico.org, copia en data/fuentes/CTE-DBSI/DBSI.pdf: SI 1, SI 2, SI 3 apdo. 8 y anejo SI A.
  - INSST, Enciclopedia de Salud y Seguridad en el Trabajo (OIT), Tomo II, cap. 41 «Incendios» (PDF de insst.es,
    copia en data/fuentes/INSST-OIT-CAP41/capitulo41-incendios.pdf): págs. 41.3, 41.6, 41.7, 41.20-41.23 y 41.27.

Uso:  python3 scripts/verificar-t18-estructurales.py [--online] [--json data/verificacion/t18-estructurales.json]

Solo lectura (salvo el informe --json). Para cada ficha de src/data/tema18Recall.ts lee la página citada del PDF
(#page=N del DB SI o #pNN del capítulo 41; pdftotext, espacios normalizados) y exige que la respuesta esté ENTERA y
seguida en el texto de esa página. Sin coincidencia difusa ni quitar tildes. Con --online comprueba además que los
PDF publicados son idénticos a las copias (SHA-256), que el portal del CTE sigue enlazando ese DB SI como vigente y
que el consolidado del RD 314/2006 en el BOE no tiene actualizaciones posteriores a la copia del repo.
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
TS = ROOT / 'src/data/tema18Recall.ts'
PDFS = {
    'SI': (ROOT / 'data/fuentes/CTE-DBSI/DBSI.pdf', 'https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf',
           '0a2e78cd62471d9cc5cfe2efbc6aa39fdbad73c124aea7b039f9de96c141e105'),
    'OIT': (ROOT / 'data/fuentes/INSST-OIT-CAP41/capitulo41-incendios.pdf',
            'https://www.insst.es/documents/94886/162520/Cap%C3%ADtulo%2041.%20Incendios.pdf',
            '5c847211ddb87c8a27e28321b53dadd3b8261196205ed5b2c786e153b974bebd'),
}
CTE_INDICE = 'https://www.codigotecnico.org/DocumentosCTE/SeguridadEnCasoDeIncendio.html'
CTE_BOE = 'BOE-A-2006-5515'
API = 'https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/{id}/metadatos'


def norm(s: str) -> str:
    s = unicodedata.normalize('NFC', s).replace('\u00ad', '')
    return re.sub(r'\s+', ' ', s).strip()


def fichas() -> list[dict]:
    src = TS.read_text(encoding='utf8')
    i = src.index('_CARDS')
    a = src.index('[', src.index('=', i))
    return json.loads(src[a:src.rindex('];') + 1])


_PAG: dict[tuple[str, int], str] = {}


def pagina(src: str, n: int) -> str:
    if (src, n) not in _PAG:
        out = subprocess.run(['pdftotext', '-f', str(n), '-l', str(n), str(PDFS[src][0]), '-'],
                             capture_output=True, text=True, check=True).stdout
        _PAG[(src, n)] = norm(out)
    return _PAG[(src, n)]


def curl(url: str) -> bytes:
    return subprocess.run(['curl', '-sSfL', '-m', '120', '-A', 'Mozilla/5.0', url], capture_output=True, check=True).stdout


def online() -> bool:
    ok = True
    for src, (_, url, sha) in PDFS.items():
        igual = hashlib.sha256(curl(url)).hexdigest() == sha
        ok &= igual
        print(f'PDF publicado {src}:', 'idéntico a la copia' if igual else 'DISTINTO')
    indice = curl(CTE_INDICE).decode('utf8', 'replace')
    enlazado = 'href="/pdf/Documentos/SI/DBSI.pdf"' in indice and 'RD 164/2025' in indice
    ok &= enlazado
    print('Portal del CTE: DB-SI vigente enlazado (DBSI.pdf, modificaciones del RD 164/2025):', 'sí' if enlazado else 'NO')
    req = urllib.request.Request(API.format(id=CTE_BOE), headers={'Accept': 'application/xml', 'User-Agent': 'BomberoPro-fuentes/1.0'})
    with urllib.request.urlopen(req, timeout=60) as r:
        root = ET.fromstring(r.read())
    m = {k: (root.findtext(f'.//{k}') or '').strip() for k in ('fecha_actualizacion', 'vigencia_agotada')}
    local = json.loads((ROOT / f'data/fuentes/{CTE_BOE}/meta.json').read_text(encoding='utf8'))['fecha_actualizacion_boe']
    bien = m['vigencia_agotada'] == 'N' and m['fecha_actualizacion'] == local
    ok &= bien
    print(f'{CTE_BOE} (RD 314/2006, CTE): vigente={m["vigencia_agotada"] == "N"} actualización BOE={m["fecha_actualizacion"]} copia={local}',
          'OK' if bien else 'DISTINTA')
    return ok


def main() -> int:
    for src, (pdf, _, sha) in PDFS.items():
        if hashlib.sha256(pdf.read_bytes()).hexdigest() != sha:
            print(f'ERROR: la copia del PDF {src} no es la esperada'); return 1
    cards = fichas()
    malas, informe = 0, []
    for c in cards:
        m = re.search(r'DBSI\.pdf#page=(\d+)$', c['fuente'])
        p = re.search(r'Incendios\.pdf#p(\d+)$', c['fuente'])
        if m:
            texto, donde = pagina('SI', int(m.group(1))), f'CTE-DBSI pág. {int(m.group(1))}'
        elif p:
            texto, donde = pagina('OIT', int(p.group(1))), f'INSST-OIT-CAP41 pág. {int(p.group(1))}'
        else:
            texto, donde = '', '¿?'
        ok = bool(texto) and norm(c['respuesta']) in texto
        malas += not ok
        informe.append({'id': c['id'], 'donde': donde, 'literal': ok})
        print('OK ' if ok else 'NO ', c['id'], donde, '·', c['localizacion'].split(', ', 1)[-1])
    print(f'{len(cards) - malas} de {len(cards)} literales en la página citada')
    if '--online' in sys.argv and not online():
        return 1
    if '--json' in sys.argv:
        out = ROOT / sys.argv[sys.argv.index('--json') + 1]
        out.write_text(json.dumps({'fichas': len(cards), 'literales': len(cards) - malas,
                                   'pdfs': {k: {'url': v[1], 'sha256': v[2]} for k, v in PDFS.items()},
                                   'detalle': informe}, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    return 1 if malas else 0


if __name__ == '__main__':
    sys.exit(main())
