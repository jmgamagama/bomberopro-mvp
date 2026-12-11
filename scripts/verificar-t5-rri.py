#!/usr/bin/env python3
"""Cotejo LITERAL de las fichas del Tema 5 con el RRI del CPEI (feat/t5-rri, 02/11/2026).

Fuente: BOP de Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único del Reglamento de Régimen Interno),
copia en data/fuentes/BOP-BA-2012-5370 (texto.html idéntico al publicado; bloques.json troceado por artículos).
La modificación puntual aprobada inicialmente el 21/06/2022 (BOP nº 145, 01/08/2022, anuncio 3393/2022) no tiene
texto publicado: no se puede cotejar y la app muestra un aviso de revisión en el tema 5.

Uso:  python3 scripts/verificar-t5-rri.py [--online]

Solo lectura. Con --online descarga el anuncio publicado y comprueba que es idéntico (SHA-256) a la copia.
Para cada ficha de src/data/tema5Recall.ts toma el artículo de su `localizacion` («art. N» o «art. N.M») y exige
que la respuesta y la cita de la fuente aparezcan ENTERAS y seguidas en el texto de ese artículo (espacios
normalizados; solo se admite la mayúscula inicial de la respuesta; sin coincidencia difusa ni quitar tildes). Sale con código 1 si alguna no cuadra.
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
DIR = ROOT / 'data/fuentes/BOP-BA-2012-5370'
URL = 'https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06'
SHA256 = '8770a1940db035d906c34ab426a2fc365a2717c79711e7b35905dc9a5670de2e'
TS = ROOT / 'src/data/tema5Recall.ts'


def norm(s: str) -> str:
    s = unicodedata.normalize('NFC', s).replace('\u00ad', '').replace('\u00a0', ' ')
    return re.sub(r'\s+', ' ', s).strip()


def fichas() -> list[dict]:
    src = TS.read_text(encoding='utf8')
    i = src.index('_CARDS')
    a = src.index('[', src.index('=', i))
    return json.loads(src[a:src.rindex('];') + 1])


def articulos() -> dict[str, str]:
    out = {}
    for b in json.loads((DIR / 'bloques.json').read_text(encoding='utf8')):
        # Las viñetas de lista («* ») son formato del HTML, no texto del artículo.
        out[b['id']] = norm(' '.join(re.sub(r'^\* ', '', p['texto']) for p in b['parrafos']))
    return out


def main() -> int:
    if hashlib.sha256((DIR / 'texto.html').read_bytes()).hexdigest() != SHA256:
        print('ERROR: la copia del anuncio no es la esperada'); return 1
    if '--online' in sys.argv:
        data = subprocess.run(['curl', '-sSfL', '-m', '60', URL], capture_output=True, check=True).stdout
        igual = hashlib.sha256(data).hexdigest() == SHA256
        print('Anuncio publicado:', 'idéntico a la copia' if igual else 'DISTINTO')
        if not igual:
            return 1
    arts = articulos()
    malas = 0
    cards = fichas()
    for c in cards:
        m = re.search(r', art\. (\d+)(?:\.[0-9a-z]+\)?)?(?:,|$)', c['localizacion'])
        texto = arts.get(f'a{m.group(1)}', '') if m else ''
        cita = c['localizacion'][len('RRI del CPEI, '):m.start()] if m else ''
        r = norm(c['respuesta'])
        # Solo se admite poner en mayúscula la primera letra de la respuesta.
        r_ok = bool(texto) and (r in texto or (r[:1].lower() + r[1:]) in texto)
        c_ok = bool(texto) and norm(cita) in texto
        a_ok = bool(m) and c['fuente'].endswith(f'#a{m.group(1)}')
        ok = r_ok and c_ok and a_ok
        if not ok:
            malas += 1
        motivo = '' if ok else (' (respuesta no literal)' if not r_ok else ' (cita no literal)' if not c_ok else ' (enlace a otro artículo)')
        print('OK ' if ok else 'NO ', c['id'], 'art.', m.group(1) if m else '?', motivo)
    print(f'{len(cards) - malas} de {len(cards)} literales en el artículo citado')
    return 1 if malas else 0


if __name__ == '__main__':
    sys.exit(main())
