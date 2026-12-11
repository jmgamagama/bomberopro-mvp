#!/usr/bin/env python3
"""Cotejo LITERAL de las fichas del Tema 24 «Intervenciones con himenópteros», lote 02 (feat/t24-velutina, 08/11/2026).

Fuentes (todas aceptadas: MITECO, DOE, INSST, BOE y EUR-Lex). Cada una tiene en data/fuentes/<ID>/ su meta.json (URL,
SHA-256 y vigencia):
  - PDF (MITECO-EEI-VVELUTINA-ESTRATEGIA, MITECO-EEI-VESPA-MTJ, DOE-2021050065, INSST-GT-AGENTES-BIOLOGICOS-2024): el repo
    NO guarda los PDF, solo el texto de las páginas citadas en paginas.json (pdftotext de poppler).
  - BOE-A-2002-5016 (RD 209/2002) y BOE-A-2007-21490 (Ley 42/2007): textos consolidados (bloques.json, scripts/fuente_boe.py).
  - BOE-A-2024-23935: Resolución de 7/11/2024 (apicultura), XML oficial del BOE (texto.xml).
  - EURLEX-02016R1141-20250807: texto consolidado del Reglamento de Ejecución (UE) 2016/1141 (texto.txt).

Uso:
  python3 scripts/verificar-t24-lote02.py [--online] [--json data/verificacion/t24-lote02.json]
  python3 scripts/verificar-t24-lote02.py --extraer DIR   (regenera paginas.json desde los PDF de DIR, tras comprobar su SHA-256)

Solo lectura (salvo --json y --extraer). Para cada ficha de src/data/tema24Lote02Recall.ts toma el texto de la página
citada (#page=N), del bloque citado del BOE (#id), del texto de la resolución del BOE o del texto de EUR-Lex y exige que la
respuesta esté ENTERA y seguida en él (NFC, espacios normalizados, ligaduras ﬁ/ﬂ desplegadas y guion blando de fin de línea
unido; sin coincidencia difusa ni quitar tildes). Comprueba además que ninguna respuesta repite la de otra ficha del
registro (src/data/*Recall.ts). Con --online: los PDF publicados son idénticos (SHA-256) y el texto de cada página citada
coincide con paginas.json; las normas consolidadas del BOE siguen vigentes y sin actualizaciones posteriores a la copia; el
XML publicado de la resolución es idéntico a texto.xml; y el texto consolidado vigente de EUR-Lex contiene las respuestas
citadas. Sale con código 1 si alguna no cuadra.
"""
from __future__ import annotations

import hashlib
import html
import json
import pathlib
import re
import subprocess
import sys
import tempfile
import unicodedata
import urllib.request
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent.parent
TS = ROOT / 'src/data/tema24Lote02Recall.ts'
PDFS = ['MITECO-EEI-VVELUTINA-ESTRATEGIA', 'MITECO-EEI-VESPA-MTJ', 'DOE-2021050065', 'INSST-GT-AGENTES-BIOLOGICOS-2024']
RES = 'BOE-A-2024-23935'
EUR = 'EURLEX-02016R1141-20250807'
API = 'https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/{id}/metadatos'
RE_PDF = re.compile(r' ((?:MITECO|DOE|INSST)-[A-Z0-9-]+) \(PDF oficial, sha256 [0-9a-f]{8}…\): \S+#page=(\d+)$')
RE_BOE = re.compile(r'act\.php\?id=(BOE-A-\d{4}-\d+)#([a-z0-9-]+)$')
RE_RES = re.compile(r' (BOE-A-2024-23935) \(BOE, XML oficial sha256 [0-9a-f]{8}…\): https://www\.boe\.es/diario_boe/txt\.php\?id=BOE-A-2024-23935$')
RE_EUR = re.compile(r' (EURLEX-02016R1141-20250807) \(EUR-Lex, texto consolidado\): https://eur-lex\.europa\.eu/\S+$')


def norm(s: str) -> str:
    s = unicodedata.normalize('NFC', s)
    s = re.sub(r'\u00ad\s*', '', s).replace('\ufb01', 'fi').replace('\ufb02', 'fl')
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


def paginas(fid: str) -> dict[str, str]:
    p = ROOT / f'data/fuentes/{fid}/paginas.json'
    return json.loads(p.read_text(encoding='utf8'))['paginas'] if p.exists() else {}


def citadas(cards: list[dict]) -> dict[str, list[int]]:
    out: dict[str, set[int]] = {f: set() for f in PDFS}
    for c in cards:
        m = RE_PDF.search(c['fuente'])
        if m:
            out[m.group(1)].add(int(m.group(2)))
    return {k: sorted(v) for k, v in out.items()}


def texto_pdf(pdf: pathlib.Path, n: int) -> str:
    return subprocess.run(['pdftotext', '-f', str(n), '-l', str(n), str(pdf), '-'], capture_output=True, text=True, check=True).stdout


def extraer(d: pathlib.Path, cards: list[dict]) -> int:
    por_sha = {sha(p.read_bytes()): p for p in d.iterdir() if p.is_file() and p.suffix.lower() == '.pdf'}
    for fid, pags in citadas(cards).items():
        m = meta(fid)
        pdf = por_sha.get(m['sha256_pdf'])
        if not pdf:
            print(f'ERROR: no hay en {d} un PDF con el SHA-256 de {fid}'); return 1
        out = {'id': fid, 'sha256_pdf': m['sha256_pdf'], 'herramienta': 'pdftotext (poppler), sin opciones de maquetación',
               'contenido': 'solo el texto de las páginas citadas por las fichas (sin imágenes)',
               'paginas': {str(n): texto_pdf(pdf, n) for n in pags}}
        (ROOT / f'data/fuentes/{fid}/paginas.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
        print(fid, 'páginas', pags)
    return 0


_BLOQUES: dict[str, dict[str, str]] = {}


def bloque(norma: str, ref: str) -> str:
    if norma not in _BLOQUES:
        data = json.loads((ROOT / f'data/fuentes/{norma}/bloques.json').read_text(encoding='utf8'))
        _BLOQUES[norma] = {b['id']: norm(' '.join(p['texto'] for p in b['parrafos'])) for b in data}
    return _BLOQUES[norma].get(ref, '')


def texto_res(xml: str) -> str:
    i = xml.index('<texto')
    return norm(html.unescape(re.sub(r'<[^>]+>', ' ', xml[i:xml.index('</texto>')])))


def texto_eur(h: str) -> str:
    return norm(html.unescape(re.sub(r'<[^>]+>', ' ', h)))


def curl(url: str) -> bytes:
    return subprocess.run(['curl', '-sSfL', '-m', '300', '-A', 'Mozilla/5.0', url], capture_output=True, check=True).stdout


def online(cards: list[dict], boes: set[str]) -> bool:
    ok = True
    with tempfile.TemporaryDirectory() as tmp:
        for fid, pags in citadas(cards).items():
            m = meta(fid)
            pdf = pathlib.Path(tmp) / f'{fid}.pdf'
            pdf.write_bytes(curl(m['url']))
            igual = sha(pdf.read_bytes()) == m['sha256_pdf']
            textos = paginas(fid)
            mismas = igual and all(texto_pdf(pdf, n) == textos.get(str(n)) for n in pags)
            ok &= igual and mismas
            print(f'PDF publicado {fid}:', 'idéntico a la copia (SHA-256)' if igual else 'DISTINTO',
                  '· texto de las páginas citadas idéntico a paginas.json' if mismas else '· TEXTO DISTINTO')
    for boe in sorted(boes):
        req = urllib.request.Request(API.format(id=boe), headers={'Accept': 'application/xml', 'User-Agent': 'BomberoPro-fuentes/1.0'})
        with urllib.request.urlopen(req, timeout=60) as r:
            root = ET.fromstring(r.read())
        m = {k: (root.findtext(f'.//{k}') or '').strip() for k in ('fecha_actualizacion', 'vigencia_agotada')}
        local = meta(boe)['fecha_actualizacion_boe']
        bien = m['vigencia_agotada'] == 'N' and m['fecha_actualizacion'] == local
        ok &= bien
        print(f'{boe}: vigente={m["vigencia_agotada"] == "N"} actualización BOE={m["fecha_actualizacion"]} copia={local}', 'OK' if bien else 'DISTINTA')
    igual = sha(curl(meta(RES)['xml'])) == meta(RES)['sha256_texto_xml']
    ok &= igual
    print(f'{RES}: XML publicado', 'idéntico a texto.xml' if igual else 'DISTINTO')
    vivo = texto_eur(curl(meta(EUR)['url']).decode('utf8'))
    resp = [c['respuesta'] for c in cards if RE_EUR.search(c['fuente'])]
    bien = all(norm(r) in vivo for r in resp)
    ok &= bien
    print(f'{EUR}: texto consolidado publicado', 'contiene las respuestas citadas' if bien else 'NO CONTIENE ALGUNA RESPUESTA')
    return ok


def main() -> int:
    cards = cards_of(TS)
    if '--extraer' in sys.argv:
        return extraer(pathlib.Path(sys.argv[sys.argv.index('--extraer') + 1]), cards)
    for fid in PDFS:
        p = ROOT / f'data/fuentes/{fid}/paginas.json'
        if json.loads(p.read_text(encoding='utf8'))['sha256_pdf'] != meta(fid)['sha256_pdf']:
            print(f'ERROR: el texto de {fid} no corresponde al PDF esperado'); return 1
    xml = (ROOT / f'data/fuentes/{RES}/texto.xml').read_bytes()
    if sha(xml) != meta(RES)['sha256_texto_xml']:
        print(f'ERROR: texto.xml de {RES} no es el esperado'); return 1
    eur = (ROOT / f'data/fuentes/{EUR}/texto.txt').read_bytes()
    if sha(eur) != meta(EUR)['sha256_texto']:
        print(f'ERROR: texto.txt de {EUR} no es el esperado'); return 1
    t_res, t_eur = texto_res(xml.decode('utf8')), norm(eur.decode('utf8'))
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
        f = c['fuente']
        if (m := RE_PDF.search(f)):
            texto, donde = norm(paginas(m.group(1)).get(m.group(2), '')), f'{m.group(1)} pág. {int(m.group(2))}'
        elif (m := RE_BOE.search(f)):
            boes.add(m.group(1))
            texto, donde = bloque(m.group(1), m.group(2)), f'{m.group(1)}#{m.group(2)}'
        elif RE_RES.search(f):
            texto, donde = t_res, f'{RES} (anexo, apdo. 4.1)'
        elif RE_EUR.search(f):
            texto, donde = t_eur, f'{EUR} (anexo)'
        else:
            texto, donde = '', '¿?'
        literal = bool(texto) and norm(c['respuesta']) in texto
        repetida = otras.get(norm(c['respuesta']).lower())
        ok = literal and not repetida
        malas += not ok
        informe.append({'id': c['id'], 'donde': donde, 'literal': literal, 'repite_respuesta_de': repetida})
        print('OK ' if ok else 'NO ', c['id'], donde, '·', c['apartado'], f'(repite {repetida})' if repetida else '')
    print(f'{sum(d["literal"] for d in informe)} de {len(cards)} literales en la página, el bloque o el texto citados; '
          f'{sum(bool(d["repite_respuesta_de"]) for d in informe)} respuestas repetidas en el registro')
    if '--online' in sys.argv and not online(cards, boes):
        return 1
    if '--json' in sys.argv:
        out = ROOT / sys.argv[sys.argv.index('--json') + 1]
        out.parent.mkdir(parents=True, exist_ok=True)
        por_fuente: dict[str, int] = {}
        for d in informe:
            k = d['donde'].split(' ')[0].split('#')[0]
            por_fuente[k] = por_fuente.get(k, 0) + 1
        out.write_text(json.dumps({'fichas': len(cards), 'literales': sum(d['literal'] for d in informe),
                                   'repetidas': sum(bool(d['repite_respuesta_de']) for d in informe),
                                   'por_fuente': dict(sorted(por_fuente.items())),
                                   'pdfs': {fid: {'url': meta(fid)['url'], 'sha256': meta(fid)['sha256_pdf']} for fid in PDFS},
                                   'normas_boe': sorted(boes),
                                   'boe_diario': {RES: {'url': meta(RES)['url'], 'sha256_xml': meta(RES)['sha256_texto_xml']}},
                                   'eurlex': {EUR: {'url': meta(EUR)['url'], 'sha256_html': meta(EUR)['sha256_html']}},
                                   'detalle': informe}, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    return 1 if malas else 0


if __name__ == '__main__':
    sys.exit(main())
