"""Genera el lote 01 del Tema 19 desde el XML oficial del RSCIEI (BOE-A-2025-7190), anexo I, tabla 1.3.5.
Ninguna cifra se escribe a mano: cada respuesta se lee de la celda. Uso: python3 data/tema19/fichas_tema19_lote01.py"""
import hashlib, json, pathlib, re
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parents[2]
els = list(ET.parse(ROOT / 'data/fuentes/BOE-A-2025-7190/texto.xml').getroot().iter())
txt = lambda e: re.sub(r'\s+', ' ', ''.join(e.itertext())).strip()
start = next(i for i, e in enumerate(els) if txt(e) == 'Tabla 1.3.5')
table = next(e for e in els[start:] if e.tag == 'table')

# (sección, grupo, actividad) -> celdas
rows, sec, grp = {}, '', ''
for tr in table.iter('tr'):
    c = [txt(x) for x in tr if x.tag in ('td', 'th')]
    if len(c) == 1 or not any(c[1:]):
        t = c[0]
        if re.match(r'^[A-K]\. ', t): sec, grp = t[0], ''
        elif t.endswith(':'): grp = t[:-1]
        continue
    if sec: rows[(sec, grp, c[0].rstrip('.'))] = c

APARTADO = {'B': 'Cartón y papel', 'C': 'Industria alimentaria', 'D': 'Industria química', 'G': 'Textiles',
            'H': 'Transformación de metales', 'I': 'Plásticos', 'J': 'Madera', 'F': 'Materias diversas'}
# columna: 1 = qs producción (MJ/m²); 2 = qv almacenamiento bruto (MJ/m³)
SEL = [
 ('B','Fábrica de cartón/cartón ondulado','Producción, transformación',1,'la producción y transformación en una fábrica de cartón'),
 ('B','Fábrica de papel','Almacenamiento de materias primas (celulosa)',2,'el almacenamiento de celulosa en una fábrica de papel'),
 ('B','Fábrica de papel','Almacenamiento a granel (papel viejo, prensado)',2,'el almacenamiento a granel de papel viejo prensado'),
 ('B','Fábrica de papel','Almacenamiento a granel (papel viejo, suelto)',2,'el almacenamiento a granel de papel viejo suelto'),
 ('B','Imprenta','Encuadernación',1,'la encuadernación en una imprenta'),
 ('C','Grasas, aceites, mantequilla','Producción de grasas, aceites',1,'la producción de grasas y aceites'),
 ('C','Granos (harinera)','Producción de harina',1,'la producción de harina'),
 ('C','Granos (harinera)','Almacenamiento de harina',2,'el almacenamiento de harina'),
 ('C','Azúcar','Almacenamiento',2,'el almacenamiento de azúcar'),
 ('C','Congelados','Producción',1,'la producción de congelados'),
 ('D','Industria química general','Almacenamiento, resina epoxi',2,'el almacenamiento de resina epoxi'),
 ('D','Productos farmacéuticos','Producción',1,'la producción de productos farmacéuticos'),
 ('G','Hilado','Producción',1,'la producción de hilado'),
 ('G','Hilado','Almacenamiento',2,'el almacenamiento de hilado'),
 ('G','Fábrica de alfombras','Producción',1,'la producción en una fábrica de alfombras'),
 ('G','Tejidos','Producción',1,'la producción de tejidos'),
 ('H','Construcción metálica','Producción, galvanizado',1,'el galvanizado en construcción metálica'),
 ('H','Fabricación de máquinas','Trabajo en metal',1,'el trabajo en metal en la fabricación de máquinas'),
 ('H','Construcción de automóviles','Producción: Automóviles, montaje',1,'el montaje de automóviles'),
 ('I','Fábrica de cables','Producción',1,'la producción en una fábrica de cables'),
 ('I','Materias sintéticas','Almacenamiento de materias primas (gránulos)',2,'el almacenamiento de gránulos de materias sintéticas'),
 ('I','Paneles rígidos de espuma','Producción',1,'la producción de paneles rígidos de espuma'),
 ('I','Materias sintéticas','Poliestireno, almacenamiento',2,'el almacenamiento de poliestireno'),
 ('J','Carpintería','Producción pura(4)',1,'la producción pura en una carpintería'),
 ('J','Carpintería','Sala de producción con depósito intermedio',1,'la sala de producción de una carpintería con depósito intermedio'),
 ('J','Briquetas (pellet)','Almacenamiento',2,'el almacenamiento de briquetas (pellet)'),
 ('J','Aserradero','Aserradero',1,'un aserradero'),
 ('J','Tableros de partículas','Almacenamiento',2,'el almacenamiento de tableros de partículas'),
]

def find(s, g, a):
    hit = [v for (ss, gg, aa), v in rows.items() if ss == s and gg == g and aa.lower() in (a.lower(), f'{g}, {a}'.lower())]
    assert len(hit) == 1, (s, g, a, [k for k in rows if k[0] == s and k[1] == g])
    return hit[0]

fichas = []
for n, (s, g, a, col, desc) in enumerate(SEL, 1):
    val = find(s, g, a)[col]
    assert re.fullmatch(r'\d{1,3}(\.\d{3})?', val), (g, a, val)
    mag, uni = ('de fuego media (qs)', 'MJ/m²') if col == 1 else ('de fuego media (qv, almacenamiento bruto)', 'MJ/m³')
    loc = f'RD 164/2025 (RSCIEI), ANEXO I, tabla 1.3.5, apartado {s}'
    fichas.append({
        'id': 'CPEI-T19-OF-' + hashlib.sha1(f'{s}|{g}|{a}|{col}'.encode()).hexdigest()[:8].upper(),
        'orden': n * 10,
        'concepto': f'Según la tabla 1.3.5 del RSCIEI, ¿qué densidad de carga {mag} se asigna a {desc}?',
        'respuesta': f'{val} {uni}',
        'fuente': f'{loc}. BOE-A-2025-7190, texto consolidado: https://www.boe.es/buscar/act.php?id=BOE-A-2025-7190',
        'localizacion': loc,
        'apartado': APARTADO[s],
    })

meta = {'tema': 19, 'lote': 'lote01', 'title': 'Tema 19 · lote 1: carga de fuego por sector industrial (RSCIEI, anexo I, tabla 1.3.5)',
        'count': len(fichas), 'source': 'BOE-A-2025-7190, anexo I, tabla 1.3.5. Parcial: no cubre estrategia ni táctica'}
(ROOT / 'data/tema19/tema19_lote01_fichas.json').write_text(json.dumps({'tema': 19, 'estado': 'pendiente_revision', 'fichas': fichas}, ensure_ascii=False, indent=2) + '\n')
(ROOT / 'src/data/tema19Lote01Recall.ts').write_text(
    '/** GENERADO por data/tema19/fichas_tema19_lote01.py desde el XML oficial. No editar a mano. Pendiente de revisión humana. */\n\n'
    'export type Tema19RecallCard = {\n  id: string;\n  orden: number;\n  concepto: string;\n  respuesta: string;\n  fuente: string;\n  localizacion: string;\n  apartado: string;\n};\n\n'
    f'export const TEMA19_LOTE01_RECALL_META = {json.dumps(meta, ensure_ascii=False, indent=2)} as const;\n\n'
    f'export const TEMA19_LOTE01_RECALL_CARDS: Tema19RecallCard[] = {json.dumps(fichas, ensure_ascii=False, indent=2)};\n')
print(len(fichas), 'fichas')
