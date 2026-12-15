#!/usr/bin/env python3
"""Comprobación LITERAL de fichas ocultas contra su fuente oficial o aceptada (feat/abrir-t32-t9-t15, 01/11/2026).

Uso:  python3 scripts/verificar-fichas-literal.py [--pdf-dir DIR] [--json SALIDA]

Para cada ficha de los mazos configurados lee la URL de su campo `fuente` y:
  - BOE (boe.es/buscar/act.php?id=<ID>#<bloque>): busca la respuesta en el bloque VIGENTE de
    data/fuentes/<ID>/bloques.json (descargado con scripts/fuente_boe.py).
  - CTE (codigotecnico.org/pdf/Documentos/.../<DB>.pdf#page=N): busca la respuesta en el texto de la
    página N del PDF oficial (pdftotext, con y sin -layout); se admite que siga en la página N+1.
  - INSST (insst.es/documents/.../<pdf>#page=N), NTP 221, 362, 400, 841 y 842, Guía técnica de equipos de trabajo y Tema 33 del temario del INSST (#pNN),
    aceptadas como fuente oficial por el propietario (feat/fichas-insst, 01/11/2026): como el CTE, la respuesta
    en la página N del PDF oficial descargado de insst.es (se admite que siga en la N+1).
  - UIT (search.itu.int/.../1.49.48.es.301.pdf#page=N), Reglamento de Radiocomunicaciones, ed. 2024, vol. 1, aceptado
    como fuente oficial por José (feat/t16-abrir-uit, 02/11/2026): la respuesta en la página N del PDF oficial (o en la N+1).
  - IDAE/MITECO (miteco.gob.es/.../Guia_Bombas_Ventiladores.pdf#page=N), guía técnica de bombas y ventiladores del IDAE
    (documento reconocido del RITE), aceptada por José solo si el texto se verifica al pie de la letra (feat/t9-fuentes-ue,
    02/11/2026): la respuesta en la página N del PDF descargado de miteco.gob.es (o en la N+1).
  - EUR-Lex (eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=CELEX:<celex>), aceptado por José (feat/t9-fuentes-ue,
    02/11/2026): la respuesta en el texto consolidado vigente (XHTML de la Oficina de Publicaciones, mismo CELEX).
  - Fórmulas transcritas a mano desde la imagen del PDF (TRANSCRITAS, NTP 362 del T9): la respuesta tiene que ser
    exactamente la transcripción registrada y su forma aplanada tiene que estar en la capa de texto de la página citada.
  - Fórmulas y celdas de tabla de la guía del IDAE transcritas a mano desde la imagen del PDF (TRANSCRITAS_IDAE, T9,
    feat/t9-ocultas, 08/11/2026): la respuesta tiene que ser exactamente la transcripción registrada y CADA forma aplanada
    registrada (líneas de la capa de texto, con los símbolos griegos y exponentes como los deja el PDF) tiene que estar en la
    página citada.
  - Listas y filas de tabla (FRAGMENTOS, T9, feat/t9-ocultas, 08/11/2026; mismo criterio que feat/t25-ocultas): cada fragmento
    tiene que estar entero y seguido en el bloque BOE o en la página IDAE citada, la fila de tabla (si se da) también, y la
    respuesta normalizada tiene que ser exactamente la unión de los fragmentos normalizados, sin palabras añadidas.
  - Cualquier otra fuente (otros documentos del INSST…): no aceptada, la ficha sigue oculta.
La respuesta tiene que aparecer ENTERA y seguida tras normalizar (minúsculas, sin tildes, comillas ni
puntuación). No hay coincidencia difusa: lo que no cuadra al pie de la letra queda oculto.
Además, si la pregunta cita un artículo («art. 11.2»), tiene que ser el del bloque enlazado.
"""
from __future__ import annotations

import argparse
import json
import pathlib
import re
import subprocess
import sys
import unicodedata

ROOT = pathlib.Path(__file__).resolve().parent.parent
MAZOS = {
    'tema32': 'src/data/tema32Recall.ts',
    'tema9': 'src/data/tema9Recall.ts',
    'tema15': 'src/data/tema15Recall.ts',
    'tema16-lote02': 'src/data/tema16Lote02Recall.ts',
}
UIT = {'1.49.48.es.301.pdf': 'RR2024_vol1'}  # RR de la UIT, ed. 2024, vol. 1 (PDF oficial en español)
INSST = {'ntp_221.pdf': 'NTP221', '841+web.pdf': 'NTP841', '842+web.pdf': 'NTP842', 'ntp_400.pdf': 'NTP400',
         'ntp_362.pdf': 'NTP362',  # T9 (feat/t9-ntp362, 02/11/2026): PDF vigente de la NTP 362, con página
         'tema-33-el-riesgo-de-incendio-i-': 'INSST_T33',
         'Gu%C3%ADa+t%C3%A9cnica+para+la+evaluaci%C3%B3n+y+prevenci%C3%B3n+de+los+riesgos+relativos+a+la+utilizaci%C3%B3n+de+los+equipos+de+trabajo.pdf': 'GUIA_ET'}
IDAE = {'Guia_Bombas_Ventiladores.pdf': 'IDAE_BOMBAS'}  # guía técnica del IDAE, ed. junio 2012 (miteco.gob.es)
EURLEX = {'02012R0547-20170109': 'R547'}  # Reglamento (UE) 547/2012, consolidado 09/01/2017 (único consolidado; sin derogar)
# Fórmulas de la NTP 362 transcritas a mano desde la imagen del PDF (José, 02/11/2026): id -> (respuesta exacta, capa de texto).
TRANSCRITAS = {
    'CPEI-T09-OF-0F2FD506': ('v2 = [2 (ph − pa) ρ^-1 + 2 gh]^(1/2)', 'v2 = [2 (ph - pa) ρ -1 + 2 gh]1/2'),
    'CPEI-T09-OF-D493D3E9': ('Qm = Cd Aρ(2gh)^(1/2)', 'Qm = Cd Aρ(2gh)1/2'),
    'CPEI-T09-OF-B4A1C5E5': ('x = v (2y/g)^(1/2)', 'x = v (2y/g)1/2'),
}
# Guía técnica de bombas del IDAE: fórmulas y celdas de tabla transcritas a mano desde la imagen del PDF (200 y 600 ppp),
# feat/t9-ocultas, 08/11/2026. id -> (respuesta exacta, [formas aplanadas que tienen que estar en la capa de texto de la página]).
# Detalle imagen ↔ capa de texto: docs/REVISION_T9_OCULTAS_2026-11-08.md.
TRANSCRITAS_IDAE = {
    'CPEI-T09-OF-B76CA198': ('Densidad, (kg/m3), para agua a 20 °C, ρ = 1.000 kg/m3; viscosidad dinámica del fluido, (Pa.s), para agua a 20 °C, μ = 0,001 Pa.s',
                             ['Densidad, (kg/m3), para agua a 20 °C, r = 1.000 kg/m3', 'Viscosidad dinámica del fluido, (Pa.s) , para agua a 20 °C, m = 0,001 Pa.s']),
    'CPEI-T09-OF-E8EFF948': ('Energía de presión: epr = pp/ρ; Energía potencial: ep = g zp; Energía cinética: ec = vp^2/2',
                             ['La energía mecánica del flujo de un punto p se presenta en tres modos', 'Energía de presión: epr = p p ρ',
                              'Energía potencial: ep = g z p', 'Energía cinética: ec = v 2p 2']),
    'CPEI-T09-OF-BDF2E465': ('Hp = ωesp/g = pp/(ρg) + zp + vp^2/(2g) [m c.a.]',
                             ['ωesp p p v2', 'Hp= = + zp + p [m c.a.]', 'Donde Hp se denomina “altura del punto p”']),
    'CPEI-T09-OF-3D462C54': ('pD = (1/2) ρa v^2', ['La presión dinámica en Pa viene dada por', 'pD = ρa v 2 =']),
    'CPEI-T09-OF-E4B6B464': ('pT = pE + (1/2) ρ vp^2 = pE + pD [Pa]',
                             ['En flujos de aire, la energía mecánica empleada habitualmente es la presión total', 'p T = pE + ρ v 2p = pE + pD [Pa]']),
    'CPEI-T09-OF-DC6F3830': ('HL,tub = f (L/D) (v^2/(2g)), siendo f el factor de fricción de Darcy',
                             ['Las pérdidas de presión en las tuberías (pérdidas primarias) se determinan mediante', 'L v2', 'H L ,tub = f', 'D 2g',
                              'Siendo f el factor de fricción de Darcy']),
    'CPEI-T09-OF-33B3CFC6': ('Re = ρvD/μ, donde ρ es la densidad del fluido, v la velocidad del flujo, D el diámetro interior del tubo y μ la viscosidad dinámica del fluido',
                             ['Re el número de Reynolds dado por', 'ρ vD', 'Re =',
                              'donde r es la densidad del fluido, v la velocidad del flujo, D el diámetro interior del tubo y m la viscosidad dinámica del fluido']),
    'CPEI-T09-OF-B1A1B860': ('Hm = (ps − pe)/(ρg) + (zs − ze) + (vs^2 − ve^2)/(2g)', ['ps – pe v 2 – ve2', 'H m= + zs – ze + s']),
    'CPEI-T09-OF-E07CE23D': ('Pf = ṁωesp = ṁ g Hm = ρ g Q Hm',
                             ['La potencia mecánica útil que recibe el fluido viene dada por', 'Pf = m · g H = ρ gQ H']),
    'CPEI-T09-OF-2A9527A7': ('T (°C): 20; Presión de vapor pv: 2.344,2 Pa; 0,24 m c.a.',
                             ['T (°C)', 'Presión de vapor pv', '20 2.344,2 0,24', 'Tabla 3.1: Presión de vapor del agua en función de la temperatura']),
    'CPEI-T09-OF-22662AE4': ('NPSH = (pe − pv)/(ρg) + ve^2/(2g)',
                             ['El análisis de la presencia o no de cavitación se realiza en la práctica empleando el concepto de altura neta positiva definida por',
                              'pe – pv v 2', 'NPSH = +', 'ρg 2g']),
}
# Listas y filas de tabla (feat/t9-ocultas, 08/11/2026): id -> {'fragmentos': [...], 'fila': fila literal de la tabla o None}.
FRAGMENTOS = {
    'CPEI-T09-OF-7FF3307F': {'fragmentos': ['pascal Pa', 'Expresión mediante otras unidades SI', 'N/m2'],
                             'fila': 'presión, tensión pascal Pa N/m2'},
    'CPEI-T09-OF-3909180C': {'fragmentos': ['1 L = 1 l = 1 dm3',
                                            'Se recomienda la utilización de la «L» mayúscula para evitar el riesgo de confusión entre la letra l (ele) y la cifra 1 (uno)'],
                             'fila': 'volumen litro (d) L, l 1 L = 1 l = 1 dm3'},
    'CPEI-T09-OF-26003FD5': {'fragmentos': ['Picado de los álabes del rotor que puede llegar a producir su rotura',
                                            'Vibraciones en las bombas que pueden deteriorarlas',
                                            'Disminución del incremento de presión producido y del rendimiento'], 'fila': None},
    'CPEI-T09-OF-CD08AC5B': {'fragmentos': ['el caudal se divide por 2', 'la altura se divide por 4', 'la potencia se divide por 8'], 'fila': None},
}
PDFS = {'DBSI': 'SI/DBSI.pdf', 'DBSUA': 'SUA/DBSUA.pdf', 'DBHS': 'HS/DBHS.pdf'}


def norm(s: str) -> str:
    s = unicodedata.normalize('NFKD', s)
    s = ''.join(c for c in s if not unicodedata.combining(c)).lower()
    s = re.sub('­\\s*', '', s)  # guion blando (también a fin de línea, PDF de las NTP)
    s = s.replace('­', '').replace('²', '2').replace('³', '3')
    s = re.sub(r'\biux\b', 'lux', s)  # capa de texto del PDF del DB SUA: «Iux» por «lux»
    s = re.sub(r'(\w)-\s*\n\s*(\w)', r'\1\2', s)  # guion de fin de línea
    s = re.sub(r'[^0-9a-zñ%²³°/,.=<>≥≤]+', ' ', s)
    s = re.sub(r'(?<=\d)[.,](?=\d)', 'DEC', s)
    s = re.sub(r'[.,]', ' ', s).replace('DEC', ',')
    s = re.sub(r'\s+', ' ', s).strip()
    return re.sub(r'\b(m|dm|cm) ([23])\b', r'\1\2', s)


def fichas(ts: pathlib.Path) -> list[dict]:
    src = ts.read_text(encoding='utf8')
    i = src.index('_CARDS')
    a = src.index('[', src.index('=', i))
    b = src.rindex('];')
    return json.loads(src[a:b + 1])


_bloques: dict[str, dict[str, str]] = {}


def bloque(norma: str, bid: str) -> str | None:
    if norma not in _bloques:
        p = ROOT / 'data' / 'fuentes' / norma / 'bloques.json'
        if not p.exists():
            return None
        _bloques[norma] = {b['id']: '\n'.join(x['texto'] for x in b['parrafos']) for b in json.loads(p.read_text(encoding='utf8'))}
    return _bloques[norma].get(bid)


def pagina(pdf_dir: pathlib.Path, db: str, n: int) -> str:
    out = []
    for layout in (True, False):
        args = ['pdftotext', '-f', str(n), '-l', str(n)] + (['-layout'] if layout else []) + [str(pdf_dir / f'{db}.pdf'), '-']
        out.append(subprocess.run(args, capture_output=True, text=True, check=True).stdout)
    return '\n'.join(out)


def verificar(c: dict, pdf_dir: pathlib.Path, insst_dir: pathlib.Path = pathlib.Path('/workspace/fuentes_insst'),
              uit_dir: pathlib.Path = pathlib.Path('/workspace/fuentes_t16_lote02'),
              ue_dir: pathlib.Path = pathlib.Path('/workspace/fuentes_t9_ue')) -> dict:
    f = c['fuente']
    r = {'id': c['id'], 'concepto': c['concepto'], 'respuesta': c['respuesta'], 'fuente': f}
    resp = norm(c['respuesta'])
    if c['id'] in TRANSCRITAS:
        exacta, capa = TRANSCRITAS[c['id']]
        m = re.search(r'https://www\.insst\.es/documents/94886/\d+/(ntp_362\.pdf)#page=(\d+)$', f)
        if not m or c['respuesta'] != exacta:
            return r | {'estado': 'no_literal', 'motivo': 'la respuesta no es la transcripción registrada o la cita no enlaza al PDF con página'}
        n = int(m.group(2))
        ok = norm(capa) in norm(pagina(insst_dir, 'NTP362', n))
        return r | {'estado': 'ok' if ok else 'no_literal', 'origen': 'INSST', 'doc': 'NTP362', 'pagina': n,
                    'metodo': 'fórmula transcrita a mano desde la imagen del PDF; forma aplanada comprobada en la capa de texto',
                    'motivo': '' if ok else 'la forma aplanada no está en la página citada'}
    if c['id'] in TRANSCRITAS_IDAE:
        exacta, capas = TRANSCRITAS_IDAE[c['id']]
        m = re.search(r'https://www\.miteco\.gob\.es/content/dam/miteco/\S+/(Guia_Bombas_Ventiladores\.pdf)#page=(\d+)$', f)
        if not m or c['respuesta'] != exacta:
            return r | {'estado': 'no_literal', 'motivo': 'la respuesta no es la transcripción registrada o la cita no enlaza al PDF del IDAE con página'}
        n = int(m.group(2))
        texto = norm(pagina(ue_dir, 'IDAE_BOMBAS', n))
        faltan = [x for x in capas if norm(x) not in texto]
        return r | {'estado': 'ok' if not faltan else 'no_literal', 'origen': 'IDAE', 'doc': 'IDAE_BOMBAS', 'pagina': n,
                    'metodo': 'transcrita a mano desde la imagen del PDF; formas aplanadas comprobadas en la capa de texto',
                    'motivo': '' if not faltan else f'no están en la capa de texto: {faltan}'}
    if c['id'] in FRAGMENTOS:
        fr, fila = FRAGMENTOS[c['id']]['fragmentos'], FRAGMENTOS[c['id']]['fila']
        mb = re.search(r'https://www\.boe\.es/buscar/act\.php\?id=(BOE-A-\d{4}-\d+)#([\w-]+)$', f)
        mi = re.search(r'https://www\.miteco\.gob\.es/content/dam/miteco/\S+/(Guia_Bombas_Ventiladores\.pdf)#page=(\d+)$', f)
        if mb:
            texto, info = norm(bloque(*mb.groups()) or ''), {'origen': 'BOE', 'norma': mb.group(1), 'bloque': mb.group(2)}
        elif mi:
            texto, info = norm(pagina(ue_dir, 'IDAE_BOMBAS', int(mi.group(2)))), {'origen': 'IDAE', 'doc': 'IDAE_BOMBAS', 'pagina': int(mi.group(2))}
        else:
            return r | {'estado': 'no_literal', 'motivo': 'fragmentos sin cita BOE o IDAE con página'}
        nf = [norm(x) for x in fr]
        ok = all(x and x in texto for x in nf) and (fila is None or norm(fila) in texto) and resp == ' '.join(nf)
        return r | info | {'estado': 'ok' if ok else 'no_literal', 'metodo': 'fragmentos literales y seguidos; respuesta = su unión, sin palabras añadidas',
                           'fragmentos': fr, **({'fila': fila} if fila else {}),
                           'motivo': '' if ok else 'algún fragmento no es literal o la respuesta no es exactamente su unión'}
    m = re.search(r'https://www\.boe\.es/buscar/act\.php\?id=(BOE-A-\d{4}-\d+)#([\w-]+)', f)
    if m:
        norma, bid = m.groups()
        texto = bloque(norma, bid)
        if texto is None:
            return r | {'estado': 'sin_bloque', 'motivo': f'{norma}#{bid} no existe en el texto vigente'}
        q = re.search(r'\bart(?:ículo|\.)\s*(\d+)', c['concepto'])
        if q and bid.startswith('a') and bid[1:].isdigit() and q.group(1) != bid[1:]:
            return r | {'estado': 'articulo_distinto', 'motivo': f'la pregunta cita el art. {q.group(1)} y el enlace es #{bid}'}
        ok = resp in norm(texto)
        return r | {'estado': 'ok' if ok else 'no_literal', 'origen': 'BOE', 'norma': norma, 'bloque': bid,
                    'motivo': '' if ok else 'la respuesta no está literal en el bloque citado'}
    m = re.search(r'https://www\.codigotecnico\.org/pdf/Documentos/\w+/(DB\w+)\.pdf#page=(\d+)', f)
    if m:
        db, n = m.group(1), int(m.group(2))
        if db not in PDFS:
            return r | {'estado': 'sin_pdf', 'motivo': f'{db} no configurado'}
        p1 = norm(pagina(pdf_dir, db, n))
        if resp in p1:
            return r | {'estado': 'ok', 'origen': 'CTE', 'db': db, 'pagina': n}
        p12 = norm(pagina(pdf_dir, db, n) + '\n' + pagina(pdf_dir, db, n + 1))
        if resp in p12:
            return r | {'estado': 'ok', 'origen': 'CTE', 'db': db, 'pagina': n, 'nota': f'sigue en la pág. {n + 1}'}
        return r | {'estado': 'no_literal', 'origen': 'CTE', 'db': db, 'pagina': n, 'motivo': 'la respuesta no está literal en la página citada'}
    m = re.search(r'https://www\.insst\.es/documents/(?:94886/\d+/([^/#\s]+\.pdf)#page=|d/portal-insst/([\w-]+)#p)(\d+)', f)
    if m and (m.group(1) or m.group(2)) in INSST:
        db, n = INSST[m.group(1) or m.group(2)], int(m.group(3))
        d = insst_dir
        if resp in norm(pagina(d, db, n)):
            return r | {'estado': 'ok', 'origen': 'INSST', 'doc': db, 'pagina': n}
        if resp in norm(pagina(d, db, n) + '\n' + pagina(d, db, n + 1)):
            return r | {'estado': 'ok', 'origen': 'INSST', 'doc': db, 'pagina': n, 'nota': f'sigue en la pág. {n + 1}'}
        return r | {'estado': 'no_literal', 'origen': 'INSST', 'doc': db, 'pagina': n, 'motivo': 'la respuesta no está literal en la página citada'}
    m = re.search(r'https://search\.itu\.int/history/HistoryDigitalCollectionDocLibrary/([\w.]+\.pdf)#page=(\d+)', f)
    if m and m.group(1) in UIT:
        db, n = UIT[m.group(1)], int(m.group(2))
        if resp in norm(pagina(uit_dir, db, n)):
            return r | {'estado': 'ok', 'origen': 'UIT', 'doc': db, 'pagina': n}
        if resp in norm(pagina(uit_dir, db, n) + '\n' + pagina(uit_dir, db, n + 1)):
            return r | {'estado': 'ok', 'origen': 'UIT', 'doc': db, 'pagina': n, 'nota': f'sigue en la pág. {n + 1}'}
        return r | {'estado': 'no_literal', 'origen': 'UIT', 'doc': db, 'pagina': n, 'motivo': 'la respuesta no está literal en la página citada'}
    m = re.search(r'https://www\.miteco\.gob\.es/content/dam/miteco/\S+/([\w.]+\.pdf)#page=(\d+)', f)
    if m and m.group(1) in IDAE:
        db, n = IDAE[m.group(1)], int(m.group(2))
        if resp in norm(pagina(ue_dir, db, n)):
            return r | {'estado': 'ok', 'origen': 'IDAE', 'doc': db, 'pagina': n}
        if resp in norm(pagina(ue_dir, db, n) + '\n' + pagina(ue_dir, db, n + 1)):
            return r | {'estado': 'ok', 'origen': 'IDAE', 'doc': db, 'pagina': n, 'nota': f'sigue en la pág. {n + 1}'}
        return r | {'estado': 'no_literal', 'origen': 'IDAE', 'doc': db, 'pagina': n, 'motivo': 'la respuesta no está literal en la página citada'}
    m = re.search(r'https://eur-lex\.europa\.eu/legal-content/ES/TXT/HTML/\?uri=CELEX:([\w-]+)', f)
    if m and m.group(1) in EURLEX:
        db = EURLEX[m.group(1)]
        ok = resp in norm((ue_dir / f'{db}.txt').read_text(encoding='utf8'))
        return r | {'estado': 'ok' if ok else 'no_literal', 'origen': 'EUR-Lex', 'doc': db, 'celex': m.group(1),
                    'motivo': '' if ok else 'la respuesta no está literal en el texto consolidado'}
    return r | {'estado': 'fuente_no_aceptada', 'motivo': 'fuente fuera de BOE/DOE/BOP/CTE/INSST/INSARAG/UIT/IDAE/EUR-Lex'}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument('--pdf-dir', default='/workspace/fuentes_abrir')
    ap.add_argument('--insst-dir', default='/workspace/fuentes_insst')
    ap.add_argument('--uit-dir', default='/workspace/fuentes_t16_lote02')
    ap.add_argument('--ue-dir', default='/workspace/fuentes_t9_ue')
    ap.add_argument('--json', default='')
    a = ap.parse_args()
    pdf_dir = pathlib.Path(a.pdf_dir)
    todo = {}
    for mazo, ts in MAZOS.items():
        res = [verificar(c, pdf_dir, pathlib.Path(a.insst_dir), pathlib.Path(a.uit_dir), pathlib.Path(a.ue_dir)) for c in fichas(ROOT / ts)]
        todo[mazo] = res
        cuenta: dict[str, int] = {}
        for x in res:
            cuenta[x['estado']] = cuenta.get(x['estado'], 0) + 1
        print(mazo, len(res), json.dumps(cuenta, ensure_ascii=False))
    if a.json:
        pathlib.Path(a.json).write_text(json.dumps(todo, ensure_ascii=False, indent=1), encoding='utf8')
    return 0


if __name__ == '__main__':
    sys.exit(main())
