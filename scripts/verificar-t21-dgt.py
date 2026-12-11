#!/usr/bin/env python3
"""Cotejo LITERAL de las fichas del T21 con el Manual básico de rescate en accidentes de tráfico (DGT-APRAT, 2019)
(feat/t21-dgt, 02/11/2026). Solo lectura.

Uso:  python3 scripts/verificar-t21-dgt.py [--pdf RUTA] [--json SALIDA]

Para cada ficha de tema21 y tema21-lote02 toma la página N del enlace «manual_basico_rescate.pdf#page=N» y exige
que la respuesta aparezca ENTERA y seguida (misma normalización que verificar-fichas-literal.py, sin coincidencia
difusa) en el texto de esa página del PDF publicado en dgt.es (se admite que siga en la N+1). Además se excluyen
las fichas de reanimación cardiopulmonar (RCP fuera de Pro) aunque cuadren.
"""
from __future__ import annotations
import argparse, hashlib, importlib.util, json, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('vfl', ROOT / 'scripts' / 'verificar-fichas-literal.py')
vfl = importlib.util.module_from_spec(spec); spec.loader.exec_module(vfl)
MAZOS = {'tema21': 'src/data/tema21Recall.ts', 'tema21-lote02': 'src/data/tema21Lote02Recall.ts'}
URL = 'https://www.dgt.es/export/sites/web-DGT/.galleries/downloads/muevete-con-seguridad/accidente-trafico/manual_basico_rescate.pdf'
RCP = re.compile(r'\b(rcp|reanimaci[oó]n|cardiopulmonar|desfibril|compresiones tor[aá]cicas|masaje card)', re.I)


def pagina(pdf: str, n: int, layout: bool) -> str:
    args = ['pdftotext', '-f', str(n), '-l', str(n)] + (['-layout'] if layout else []) + [pdf, '-']
    return subprocess.run(args, capture_output=True, text=True, check=True).stdout


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument('--pdf', default='/workspace/fuentes_oficiales/tema21/DGT_rescate.pdf')
    ap.add_argument('--json')
    a = ap.parse_args()
    sha = hashlib.sha256(pathlib.Path(a.pdf).read_bytes()).hexdigest()
    cache: dict[int, str] = {}

    def texto(n: int) -> str:
        if n not in cache:
            cache[n] = vfl.norm(pagina(a.pdf, n, False)) + ' | ' + vfl.norm(pagina(a.pdf, n, True))
        return cache[n]

    res = {'pdf_sha256': sha, 'url': URL, 'mazos': {}}
    for mazo, ts in MAZOS.items():
        out = []
        for c in vfl.fichas(ROOT / ts):
            m = re.search(r'manual_basico_rescate\.pdf#page=(\d+)', c['fuente'])
            r = {'id': c['id']}
            if not m:
                r.update(ok=False, motivo='sin página citada del PDF de dgt.es')
            elif RCP.search(c['concepto'] + ' ' + c['respuesta']):
                r.update(ok=False, motivo='RCP: fuera de Pro')
            else:
                n = int(m.group(1)); resp = vfl.norm(c['respuesta'])
                seguido = vfl.norm(pagina(a.pdf, n, False) + ' ' + pagina(a.pdf, n + 1, False))
                ok = bool(resp) and (resp in texto(n) or resp in seguido)
                r.update(pagina=n, ok=ok, motivo='' if ok else 'la respuesta no está literal y seguida en la página citada')
            out.append(r)
        res['mazos'][mazo] = out
        print(f"{mazo}: {sum(x['ok'] for x in out)} de {len(out)} literales")
    if a.json:
        pathlib.Path(a.json).write_text(json.dumps(res, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    return 0


if __name__ == '__main__':
    sys.exit(main())
