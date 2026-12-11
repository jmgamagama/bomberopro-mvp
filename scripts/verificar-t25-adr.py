#!/usr/bin/env python3
"""Cotejo LITERAL de las fichas del T25 con el ADR 2025 publicado en el BOE (feat/t25-adr, 02/11/2026). Solo lectura.

Uso:  python3 scripts/verificar-t25-adr.py [--pdf RUTA] [--json SALIDA]

Edición vigente en 2026: «Texto enmendado de los Anejos A y B del ADR 2025», BOE nº 3 de 03/01/2025 (BOE-A-2025-77,
en vigor desde el 01/01/2025), con su corrección de errores (BOE nº 109 de 06/05/2025, BOE-A-2025-8910). Única otra
referencia posterior en boe.es: BOE-A-2025-12309 (acuerdo multilateral sobre documentos de a bordo), que no cambia el texto.

Para cada ficha de tema25 y tema25-lote02 toma la página N del enlace «BOE-A-2025-77.pdf#page=N» y exige que la
respuesta aparezca ENTERA y seguida (misma normalización que verificar-fichas-literal.py, sin coincidencia difusa) en
el texto de esa página del PDF oficial (se admite que siga en la N+1).
Los capítulos 2.1 y 2.2 (págs. 97 a 256 del PDF, lote 02) están publicados COMO IMAGEN, sin capa de texto: para esas
páginas la respuesta tiene que estar entera y seguida en la transcripción literal del párrafo, leída a mano de la
imagen ampliada de la página citada (data/verificacion/t25-adr-transcripciones.json, como las fórmulas transcritas
del T9; en tablas y listas, campo «fragmentos»: cada fragmento literal y seguido, y la respuesta es su unión exacta, sin palabras
añadidas, feat/t25-ocultas 08/11/2026); el script comprueba además que la página citada no tiene capa de texto y que la ficha no está en OCULTAS. Además, si la página citada (BOE pág. = 1067 + N)
es una de las rectificadas por BOE-A-2025-8910, la ficha se marca para revisión manual (no se abre sin leerla).
"""
from __future__ import annotations
import argparse, hashlib, importlib.util, json, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('vfl', ROOT / 'scripts' / 'verificar-fichas-literal.py')
vfl = importlib.util.module_from_spec(spec); spec.loader.exec_module(vfl)
MAZOS = {'tema25': 'src/data/tema25Recall.ts', 'tema25-lote02': 'src/data/tema25Lote02Recall.ts'}
URL = 'https://www.boe.es/boe/dias/2025/01/03/pdfs/BOE-A-2025-77.pdf'
OFFSET = 1067  # página del PDF N = página BOE 1067 + N (pág. 1 del PDF = pág. 1068 del BOE nº 3)
# Páginas del BOE nº 3 rectificadas por la corrección de errores BOE-A-2025-8910 (BOE nº 109, 06/05/2025).
CORREGIDAS = {1068, 1105, 1108, 1247, 1298, 1300, 1360, 1586, 1598, 1610, 1619, 1624, 1632, 1636, 1701, 1702, 1703,
              1704, 1705, 1706, 1758, 1782, 1787, 1808, 1809, 1813, 1814, 1815, 1816, 1817, 1818, 1819, 1820, 1821,
              1837, 1888, 1890, 1894, 1915, 2147, 2195, 2202, 2217, 2245}


def pagina(pdf: str, n: int, layout: bool) -> str:
    args = ['pdftotext', '-f', str(n), '-l', str(n)] + (['-layout'] if layout else []) + [pdf, '-']
    return subprocess.run(args, capture_output=True, text=True, check=True).stdout


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument('--pdf', default=str(ROOT / 'data/fuentes/BOE-A-2025-77/BOE-A-2025-77.pdf'))
    ap.add_argument('--json')
    a = ap.parse_args()
    sha = hashlib.sha256(pathlib.Path(a.pdf).read_bytes()).hexdigest()
    cache: dict[int, str] = {}

    def texto(n: int) -> str:
        if n not in cache:
            cache[n] = vfl.norm(pagina(a.pdf, n, False)) + ' | ' + vfl.norm(pagina(a.pdf, n, True))
        return cache[n]

    tr = json.loads((ROOT / 'data/verificacion/t25-adr-transcripciones.json').read_text(encoding='utf8'))
    res = {'pdf_sha256': sha, 'url': URL, 'correccion_errores': 'BOE-A-2025-8910', 'mazos': {}}
    for mazo, ts in MAZOS.items():
        out = []
        for c in vfl.fichas(ROOT / ts):
            m = re.search(r'BOE-A-2025-77\.pdf#page=(\d+)', c['fuente'])
            r = {'id': c['id']}
            if not m:
                r.update(ok=False, motivo='sin página citada del PDF del BOE')
            else:
                n = int(m.group(1)); resp = vfl.norm(c['respuesta'])
                capa = vfl.norm(pagina(a.pdf, n, False)).replace('cve boe a 2025 77', '')
                imagen = len(capa) < 200  # solo cabecera del BOE: página publicada como imagen
                corr = (OFFSET + n) in CORREGIDAS or (OFFSET + n + 1) in CORREGIDAS
                if c['id'] in tr['OCULTAS']:
                    ok, motivo, via = False, tr['OCULTAS'][c['id']], 'oculta'
                elif imagen:
                    t = tr['T'].get(c['id'])
                    ok = bool(t) and t['pagina'] == n and bool(resp)
                    if ok and t.get('fragmentos'):
                        # Tablas y listas (feat/t25-ocultas, 08/11/2026): cada fragmento literal y seguido en la transcripción
                        # y la respuesta es exactamente la unión de los fragmentos, sin palabras añadidas.
                        fr = [vfl.norm(x) for x in t['fragmentos']]
                        ok = all(x and x in vfl.norm(t['transcripcion']) for x in fr) and resp == ' '.join(fr)
                    else:
                        ok = ok and resp in vfl.norm(t['transcripcion'])
                    motivo = '' if ok else 'página como imagen y respuesta no literal en la transcripción'
                    via = 'transcripcion_fragmentos' if t and t.get('fragmentos') else 'transcripcion'
                else:
                    seguido = vfl.norm(pagina(a.pdf, n, False) + ' ' + pagina(a.pdf, n + 1, False))
                    ok = bool(resp) and (resp in texto(n) or resp in seguido)
                    motivo, via = ('' if ok else 'la respuesta no está literal y seguida en la página citada'), 'capa_texto'
                r.update(pagina=n, pagina_boe=OFFSET + n, ok=ok, via=via, pagina_corregida=corr, motivo=motivo)
            out.append(r)
        res['mazos'][mazo] = out
        print(f"{mazo}: {sum(x['ok'] for x in out)} de {len(out)} literales; "
              f"en páginas corregidas: {[x['id'] for x in out if x.get('pagina_corregida')]}")
    if a.json:
        pathlib.Path(a.json).write_text(json.dumps(res, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    return 0


if __name__ == '__main__':
    sys.exit(main())
