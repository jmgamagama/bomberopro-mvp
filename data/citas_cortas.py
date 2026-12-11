"""Citas breves para las fichas de recuerdo (trinquete de calidadTemario: fuente ≤ 300, localización ≤ 200).

El campo «fuente» se muestra al alumno como «Fuente:» y «localizacion» como «Localización:». Los generadores
de los lotes integrados el 11/12/2026 (handoff del 08/11/2026) repetían en «fuente» el título largo del documento y
el apartado completo, y algunas citas pasaban de 300 caracteres. Este módulo:

- acorta el título del documento con la tabla CORTO (mismo documento, sin subtítulos ni rutas de menú), y
- si la fuente sigue pasando de 300, deja en ella solo el documento y la página o el artículo (el apartado completo
  sigue en «localizacion»).

La cola de la cita (identificador del documento, huella SHA-256 y URL) no cambia: la usan los tests y los scripts
de cotejo (scripts/verificar-*.py).
"""
from __future__ import annotations

import re

FUENTE_MAX = 300
LOCALIZACION_MAX = 200

CORTO = {
    # T8 lote 02
    'INSST, Tema 33 «El riesgo de incendio (I)», temario de Titulados Superiores del INSST, parte 2 «Seguridad en el trabajo», v. abril 2025':
        'INSST, Tema 33 «El riesgo de incendio (I)» (temario de Titulados Superiores, v. abril 2025)',
    'INSST, Tema 41 «Explosiones» (RD 681/2003 y Guía técnica ATEX), temario de Titulados Superiores del INSST, parte 2 «Seguridad en el trabajo», v. 2026':
        'INSST, Tema 41 «Explosiones» (temario de Titulados Superiores, v. 2026)',
    'INSST, Enciclopedia de Salud y Seguridad en el Trabajo (OIT), Tomo II, Capítulo 41 «Incendios», «La química y la física del fuego»':
        'INSST, Enciclopedia OIT, cap. 41 «Incendios», «La química y la física del fuego»',
    'MITECO, «Evita el fuego... la diversidad es vida», manual de orientación para docentes de la campaña escolar de prevención de incendios forestales':
        'MITECO, «Evita el fuego... la diversidad es vida» (manual para docentes)',
    # T18
    'INSST, Enciclopedia de Salud y Seguridad en el Trabajo (OIT), Tomo II, Capítulo 41 «Incendios»':
        'INSST, Enciclopedia OIT, Tomo II, cap. 41 «Incendios»',
    # T18 lote 02 (CEIS Guadalajara)
    'CEIS Guadalajara, Manual de incendios, parte 1 «Teoría del fuego» (v6, 2015)':
        'CEIS Guadalajara, Manual de incendios v6 (2015), parte 1 «Teoría del fuego»',
    'CEIS Guadalajara, Manual de incendios, parte 3 «Incendios de interior. Ventilación de incendios» (v6, 2015)':
        'CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior»',
    # T20 lote 02
    'Comité de Lucha contra Incendios Forestales (CLIF), «Protocolo OACEL» (MITECO, Seguridad > Normas y protocolos de seguridad)':
        'CLIF (MITECO), «Protocolo OACEL»',
    'CLIF, «Recomendación sobre el catálogo de equipos complementarios y herramientas contra incendios forestales» (texto del CLIF de 9 de abril de 2002, publicado por el MITECO)':
        'CLIF (MITECO), «Recomendación sobre el catálogo de equipos complementarios y herramientas» (09/04/2002)',
    'Comisión Nacional de Seguridad y Salud en el Trabajo (CNSST), grupo de trabajo Sector Agrario, «Análisis de los riesgos en la prevención y extinción de incendios en el sector agrario» (marzo de 2009), publicado por el INSST':
        'CNSST (INSST), «Análisis de los riesgos en la prevención y extinción de incendios en el sector agrario» (2009)',
    'RD 38/2026, de 21 de enero, de medidas de coordinación instrumental para la prevención, vigilancia y extinción de los incendios forestales':
        'RD 38/2026, de coordinación instrumental en incendios forestales',
    'Directriz Básica de Planificación de Protección Civil ante el riesgo de incendios forestales (Acuerdo del Consejo de Ministros de 21/04/2026)':
        'Directriz Básica de Protección Civil ante el riesgo de incendios forestales (21/04/2026)',
    # T24 lote 02
    'Resolución de 7 de noviembre de 2024, de la Dirección General de Patrimonio Cultural y Bellas Artes, de incoación de «La apicultura en España» como manifestación representativa del patrimonio cultural inmaterial (BOE núm. 277, de 16/11/2024)':
        'Resolución de 7/11/2024, «La apicultura en España» (BOE núm. 277, 16/11/2024)',
    'MITECO, Estrategia de gestión, control y posible erradicación del avispón asiático (Vespa velutina ssp. nigrithorax) en España (2014-2015)':
        'MITECO, Estrategia del avispón asiático (Vespa velutina) en España (2014-2015)',
    'MITECO, Catálogo español de especies exóticas invasoras, memoria técnica justificativa de Vespa spp. (especies no europeas) (sept. 2022)':
        'MITECO, memoria técnica de Vespa spp. (Catálogo de especies exóticas invasoras, 2022)',
    'Orden de 29 de abril de 2021, protocolo para el control y/o erradicación del avispón asiático (Vespa velutina) en Extremadura (DOE n.º 87, de 10/05/2021)':
        'Orden de 29/04/2021, protocolo del avispón asiático en Extremadura (DOE n.º 87)',
    'INSST, Guía técnica para la evaluación y prevención de los riesgos relacionados con la exposición a agentes biológicos durante el trabajo (2024)':
        'INSST, Guía técnica de agentes biológicos (2024)',
    'Reglamento de Ejecución (UE) 2016/1141 de la Comisión, lista de especies exóticas invasoras preocupantes para la Unión (texto consolidado de EUR-Lex a 07/08/2025)':
        'Reglamento (UE) 2016/1141 (EUR-Lex, 07/08/2025)',
}

# Nombre aún más breve, solo para «fuente» cuando la cita sigue pasando de 300 (la localización conserva el de CORTO).
FUENTE_CORTO = {
    'CEIS Guadalajara, Manual de incendios v6 (2015), parte 1 «Teoría del fuego»': 'Manual de incendios v6 (2015), parte 1',
    'CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior»': 'Manual de incendios v6 (2015), parte 3',
    'CLIF, «Situaciones comunes en la mayoría de los accidentes mortales por atrapamiento en España» (MITECO)':
        'CLIF, atrapamientos mortales',
    'CLIF (MITECO), «Recomendación sobre el catálogo de equipos complementarios y herramientas» (09/04/2002)':
        'CLIF (MITECO), catálogo de herramientas (2002)',
    'CNSST (INSST), «Análisis de los riesgos en la prevención y extinción de incendios en el sector agrario» (2009)':
        'CNSST (INSST), incendios en el sector agrario (2009)',
    'INSST, Guía técnica de agentes biológicos (2024)': 'INSST, GT agentes biológicos',
}
_STOP = re.compile(r'^CLIF, ficha STOP «([^:»]+):[^»]*» \(MITECO\)$')

# Rutas de menú del MITECO que no identifican el documento.
_SUFIJOS = (' (MITECO, Seguridad > Normas y protocolos de seguridad)', ' (MITECO, STOP: una parada por la seguridad)')

_LOCALIZADOR = re.compile(r'(pág(?:s)?\. [0-9][0-9.,\- y]*(?: \(pág\. \d+ del PDF\))?|art\. [0-9][0-9.]*(?: ?[a-z]\))?)')


def corto(nombre: str) -> str:
    if nombre in CORTO:
        return CORTO[nombre]
    for s in _SUFIJOS:
        if nombre.endswith(s):
            return nombre[: -len(s)] + ' (MITECO)'
    return nombre


def cita(nombre: str, loc: str, cola: str) -> tuple[str, str]:
    """Devuelve (localizacion, fuente). «cola» es el identificador, la huella y la URL del documento."""
    n = corto(nombre)
    localizacion = f'{n}, {loc}'
    fuente = f'{localizacion}. {cola}'
    if len(fuente) > FUENTE_MAX:
        m = _LOCALIZADOR.search(loc)
        st = _STOP.match(n)
        nf = FUENTE_CORTO.get(n) or (f'CLIF (MITECO), ficha STOP «{st.group(1)}»' if st else n)
        fuente = f'{nf}, {m.group(1).strip(" ,")}. {cola}' if m else f'{nf}. {cola}'
    return localizacion, fuente
