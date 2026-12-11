#!/usr/bin/env python3
"""Cotejo LITERAL de las fichas del Tema 17 «Socorrismo», lote 02 (feat/t17-primeros-auxilios, 08/11/2026).

Fuentes (INSST, aceptado por José), copias en data/fuentes/<ID>/ con su meta.json (URL y SHA-256):
  - INSST-NTP524: NTP 524 «Primeros auxilios: quemaduras» (1999).
  - INSST-NTP469: NTP 469 «Primeros auxilios: hemorragias y shock» (1997).
  - INSST-NTP546: NTP 546 «Primeros auxilios: fracturas, luxaciones y esguinces» (2000).
  - INSST-NTP568: NTP 568 «Primeros auxilios: contusiones y heridas» (2000).

Uso:  python3 scripts/verificar-t17-lote02.py [--online] [--json data/verificacion/t17-lote02.json]

Solo lectura (salvo el informe --json). Para cada ficha de src/data/tema17Lote02Recall.ts lee la(s) página(s) citada(s) del
PDF (pdftotext; «pág. N» o «págs. A-B» de la localización, unidas con un espacio) y exige que la respuesta esté ENTERA y
seguida en ese texto. Normalización: NFC, espacios, ligaduras ﬁ/ﬂ y guion blando; se descartan los símbolos de viñeta «●»
del PDF (marcas de lista, no texto). Sin coincidencia difusa ni quitar tildes ni cambiar mayúsculas. Comprueba además que
ninguna respuesta repite la de otra ficha del registro (src/data/*Recall.ts) y que cada PDF es el descargado (SHA-256).
Con --online comprueba que los PDF publicados son idénticos a las copias (SHA-256). Sale con código 1 si alguna no cuadra.
"""
from __future__ import annotations

import hashlib
import json
import pathlib
import re
import subprocess
import sys
import unicodedata

ROOT = pathlib.Path(__file__).resolve().parent.parent
TS = ROOT / 'src/data/tema17Lote02Recall.ts'
PDFS = ('INSST-NTP524', 'INSST-NTP469', 'INSST-NTP546', 'INSST-NTP568')


def norm(s: str) -> str:
    s = unicodedata.normalize('NFC', s).replace('\u00ad', '').replace('\ufb01', 'fi').replace('\ufb02', 'fl').replace('●', ' ')
    return re.sub(r'\s+', ' ', s).strip()


def cards_of(path: pathlib.Path) -> list[dict]:
    src = path.read_text(encoding='utf8')
    i = src.index('_CARDS')
    a = src.index('[', src.index('=', i))
    return json.loads(re.sub(r',(\s*[\]}])', r'\1', src[a:src.rindex('];') + 1]))


def meta(fid: str) -> dict:
    return json.loads((ROOT / f'data/fuentes/{fid}/meta.json').read_text(encoding='utf8'))


def pdf_path(fid: str) -> pathlib.Path:
    return ROOT / f'data/fuentes/{fid}' / meta(fid)['archivo']


_PAG: dict[tuple[str, int], str] = {}


def pagina(fid: str, n: int) -> str:
    if (fid, n) not in _PAG:
        out = subprocess.run(['pdftotext', '-f', str(n), '-l', str(n), str(pdf_path(fid)), '-'],
                             capture_output=True, text=True, check=True).stdout
        _PAG[(fid, n)] = norm(out)
    return _PAG[(fid, n)]


def curl(url: str) -> bytes:
    return subprocess.run(['curl', '-sSfL', '-m', '180', '-A', 'Mozilla/5.0', '-e', 'https://www.insst.es/', url],
                          capture_output=True, check=True).stdout


def online() -> bool:
    ok = True
    for fid in PDFS:
        m = meta(fid)
        igual = hashlib.sha256(curl(m['url_descarga'])).hexdigest() == m['sha256_pdf']
        ok &= igual
        print(f'PDF publicado {fid}:', 'idéntico a la copia' if igual else 'DISTINTO')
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
    malas, informe = 0, []
    for c in cards:
        f = re.search(r' (INSST-NTP\d+) \(PDF oficial.*#page=(\d+)$', c['fuente'])
        pg = re.search(r'págs?\. (\d+)(?:-(\d+))?$', c['localizacion'])
        if f and pg and int(pg.group(1)) == int(f.group(2)):
            a, b = int(pg.group(1)), int(pg.group(2) or pg.group(1))
            texto = ' '.join(pagina(f.group(1), n) for n in range(a, b + 1))
            donde = f'{f.group(1)} pág. {a}' + (f'-{b}' if b != a else '')
        else:
            texto, donde = '', '¿?'
        literal = bool(texto) and norm(c['respuesta']) in texto
        repetida = otras.get(norm(c['respuesta']).lower())
        ok = literal and not repetida
        malas += not ok
        informe.append({'id': c['id'], 'donde': donde, 'literal': literal, 'repite_respuesta_de': repetida})
        print('OK ' if ok else 'NO ', c['id'], donde, '·', c['apartado'], f'(repite {repetida})' if repetida else '')
    print(f'{sum(d["literal"] for d in informe)} de {len(cards)} literales en la(s) página(s) citada(s); '
          f'{sum(bool(d["repite_respuesta_de"]) for d in informe)} respuestas repetidas en el registro')
    if '--online' in sys.argv and not online():
        return 1
    if '--json' in sys.argv:
        out = ROOT / sys.argv[sys.argv.index('--json') + 1]
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(json.dumps({'fichas': len(cards), 'literales': sum(d['literal'] for d in informe),
                                   'repetidas': sum(bool(d['repite_respuesta_de']) for d in informe),
                                   'pdfs': {fid: {'url': meta(fid)['url'], 'sha256': meta(fid)['sha256_pdf']} for fid in PDFS},
                                   'detalle': informe}, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    return 1 if malas else 0


if __name__ == '__main__':
    sys.exit(main())
