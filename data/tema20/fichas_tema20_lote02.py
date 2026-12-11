#!/usr/bin/env python3
"""Fichas literales del Tema 20 «Incendios forestales», lote 02 (feat/t20-forestales, 08/11/2026).

Genera data/tema20/tema20_lote02_fichas.json y src/data/tema20Lote02Recall.ts. Cada respuesta es un fragmento LITERAL y
seguido de la página citada del PDF oficial (MITECO: documentos del Comité de Lucha contra Incendios Forestales —protocolo
OACEL, normas de combate, situaciones de atención, fichas STOP y catálogo de herramientas—; INSST: documento de la CNSST
sobre riesgos en la extinción), del artículo citado del Plan INFOEX (texto consolidado del DOE) o del bloque citado del
texto consolidado del BOE (Ley 43/2003 de Montes, RD 38/2026 y Directriz básica de 2026).
Cotejo: python3 scripts/verificar-t20-lote02.py [--online].

Uso: python3 data/tema20/fichas_tema20_lote02.py
"""
from __future__ import annotations

import hashlib
import json
import pathlib
import sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from citas_cortas import cita  # noqa: E402  (fuente ≤ 300 y localización ≤ 200; calidadTemario)

ROOT = pathlib.Path(__file__).resolve().parents[2]


def _m(fid: str) -> dict:
    return json.loads((ROOT / f'data/fuentes/{fid}/meta.json').read_text(encoding='utf8'))


# Clave → id de data/fuentes. Nombre visible y URL salen del meta.json.
PDF = {
    'OACEL': 'MITECO-CLIF-OACEL',
    'N10': 'MITECO-CLIF-10NORMAS',
    'S18': 'MITECO-CLIF-18SITUACIONES',
    'ATR': 'MITECO-CLIF-ATRAPAMIENTOS',
    'STN2': 'MITECO-STOP-N2',
    'STN3': 'MITECO-STOP-N3',
    'STOBS': 'MITECO-STOP-OBS',
    'STLUG': 'MITECO-STOP-LUGAR',
    'STS1': 'MITECO-STOP-S1',
    'STS8': 'MITECO-STOP-S8',
    'STS9': 'MITECO-STOP-S9',
    'STS10': 'MITECO-STOP-S10',
    'STS13': 'MITECO-STOP-S13',
    'STS14': 'MITECO-STOP-S14',
    'STS15': 'MITECO-STOP-S15',
    'STS16': 'MITECO-STOP-S16',
    'HER': 'MITECO-CLIF-HERRAMIENTAS',
    'CNSST': 'INSST-CNSST-INCENDIOS-AGRARIO',
}
BOE = {
    'LM': ('BOE-A-2003-21339', 'Ley 43/2003, de 21 de noviembre, de Montes', '18/12/2025'),
    'RD38': ('BOE-A-2026-1483', 'RD 38/2026, de 21 de enero, de medidas de coordinación instrumental para la prevención, vigilancia y extinción de los incendios forestales', '03/03/2026'),
    'DB': ('BOE-A-2026-9159', 'Directriz Básica de Planificación de Protección Civil ante el riesgo de incendios forestales (Acuerdo del Consejo de Ministros de 21/04/2026)', '27/04/2026'),
}
DOE = ('DOE-2022040193', 'Plan INFOEX (Decreto 132/2022, texto consolidado del DOE con el Decreto 136/2024)',
       'https://doe.juntaex.es/pdfs/doe/2022/2100o/22040193C.pdf')

A_COMP = 'Comportamiento del incendio forestal'
A_SEG = 'Seguridad: protocolo OACEL'
A_NOR = 'Seguridad: normas de combate y situaciones de atención'
A_AUTO = 'Autoprotección y equipos de protección individual'
A_TAC = 'Estrategia, táctica y métodos de extinción'
A_VEH = 'Vehículos autobomba, tendidos y unidades de extinción'
A_HER = 'Herramientas manuales'
A_ORG = 'Organización y marco legal de la extinción'

OAC = 'Según el protocolo OACEL del CLIF (MITECO), '
N10 = 'Según las «Diez normas de combate en incendios forestales» del CLIF (MITECO), '
S18 = 'Según las «Dieciocho situaciones de atención en incendios forestales» del CLIF (MITECO), '
ATR = 'Según el CLIF (MITECO), entre las situaciones comunes en la mayoría de los accidentes mortales por atrapamiento en España, '
STOP = 'Según la ficha STOP del CLIF (MITECO) sobre {}, '
HER = 'Según el catálogo de equipos complementarios y herramientas del CLIF (MITECO), '
CNS = 'Según el documento de la CNSST publicado por el INSST sobre riesgos en la extinción de incendios en el sector agrario (2009), '
LM = 'Según la Ley 43/2003 de Montes, '
RD38 = 'Según el RD 38/2026 de coordinación instrumental en incendios forestales, '
DB = 'Según la Directriz básica de protección civil ante el riesgo de incendios forestales (2026), '
INF = 'Según el Plan INFOEX (Decreto 132/2022, texto consolidado), '

# (fuente, página del PDF / id de bloque BOE / artículo DOE, localización, apartado, concepto, respuesta literal)
F = [
    # ===================== MITECO · CLIF · Protocolo OACEL (1 pág.) =====================
    ('OACEL', 1, 'pág. 1', A_SEG, OAC + '¿qué significan sus siglas?',
     'Observación, Atención, Comunicación, ruta de Escape y Lugar seguro'),
    ('OACEL', 1, 'pág. 1', A_SEG, OAC + '¿de dónde procede el protocolo y qué elemento recomendó añadir el CLIF, y a raíz de qué?',
     'Originario de los Estados Unidos con la forma OCEL, el CLIF recomienda la incorporación del elemento Atención como una de las conclusiones obtenidas en la investigación del accidente mortal ocurrido en el incendio de Molinaferrera (León) en octubre de 2011.'),
    ('OACEL', 1, 'pág. 1', A_SEG, OAC + '¿cómo debe aplicarse y qué pasa si falla alguno de sus puntos?',
     'Se debe aplicar en orden secuencial O-A-C-E-L. Es decir comenzar por cumplir con la Observación y continuar en orden hasta verificar la existencia del Lugar seguro. Si no se cumple con alguno de los puntos, seguir con las demás premisas del protocolo carece de valor.'),
    ('OACEL', 1, 'pág. 1', A_SEG, OAC + '¿qué exige el punto de Observación?',
     'Se debe conocer en todo momento el comportamiento del incendio forestal y cómo afecta, o puede afectar, a la posición de trabajo que ocupan los combatientes, sus rutas de escape y sus zonas de seguridad, ya sea por visión directa o ubicando un observador en un punto con suficiente visibilidad.'),
    ('OACEL', 1, 'pág. 1', A_SEG, OAC + '¿qué ocurre si las comunicaciones no están aseguradas durante las acciones de extinción?',
     'Si las comunicaciones no están aseguradas durante las acciones de extinción se entra automáticamente en una situación de peligro.'),
    ('OACEL', 1, 'pág. 1', A_SEG, OAC + '¿por qué hay que revaluar periódicamente las rutas de escape?',
     'Las rutas de escape pueden cambiar según evoluciona el incendio y las operaciones de extinción, por lo tanto se deben revaluar periódicamente y establecer nuevas rutas cuando sea necesario.'),
    ('OACEL', 1, 'pág. 1', A_SEG, OAC + '¿qué debe permitir a un combatiente un lugar o zona segura?',
     'Deben ser zonas que permitan a un combatiente soportar el paso del fuego sin más medidas de protección que su propio EPI.'),

    # ===================== MITECO · CLIF · Diez normas de combate (1 pág.) =====================
    ('N10', 1, 'normas sobre comportamiento del fuego, pág. 1', A_NOR, N10 + '¿cuál es la norma nº 1?',
     'Manténgase informado sobre las condiciones meteorológicas y los pronósticos.'),
    ('N10', 1, 'normas sobre comportamiento del fuego, pág. 1', A_NOR, N10 + '¿cuál es la norma nº 2?',
     'Manténgase siempre enterado del comportamiento del incendio. Observar personalmente o emplear un observador.'),
    ('N10', 1, 'normas sobre comportamiento del fuego, pág. 1', A_NOR, N10 + '¿cuál es la norma nº 3?',
     'Cualquier acción contra el incendio debe ser según el comportamiento actual y futuro de este.'),
    ('N10', 1, 'normas sobre seguridad, pág. 1', A_NOR, N10 + '¿cuál es la norma nº 4?',
     'Mantenga rutas de escape para todo el personal y délas a conocer.'),
    ('N10', 1, 'normas sobre seguridad, pág. 1', A_NOR, N10 + '¿cuál es la norma nº 5?',
     'Mantenga un puesto de observación cuando exista posibilidad de peligro.'),
    ('N10', 1, 'normas sobre seguridad, pág. 1', A_NOR, N10 + '¿cuál es la norma nº 6?',
     'Manténgase alerta y con calma, piense claramente y actue con decisión.'),
    ('N10', 1, 'normas sobre control de operaciones, pág. 1', A_NOR, N10 + '¿cuál es la norma nº 7?',
     'Mantenga comunicación con el personal, jefes y fuerzas adjuntas.'),
    ('N10', 1, 'normas sobre control de operaciones, pág. 1', A_NOR, N10 + '¿cuál es la norma nº 8?',
     'Dar instrucciones claras y asegurarse de que todo el personal las entienda.'),
    ('N10', 1, 'normas sobre control de operaciones, pág. 1', A_NOR, N10 + '¿cuál es la norma nº 9?',
     'Mantenga el control del personal en todo momento.'),
    ('N10', 1, 'norma general, pág. 1', A_NOR, N10 + '¿cuál es la norma general (nº 10)?',
     'COMBATIR EL INCENDIO MANTENIENDO LA SEGURIDAD COMO LA PRIMERA CONSIDERACION'),

    # ===================== MITECO · CLIF · Dieciocho situaciones de atención (1 pág.) =====================
    ('S18', 1, 'pág. 1', A_NOR, S18 + '¿cuál es la situación nº 1?',
     'Estar en un incendio que no se ha explorado y dimensionado.'),
    ('S18', 1, 'pág. 1', A_NOR, S18 + '¿cuál es la situación nº 8?',
     'Construir una línea sin un punto de anclaje seguro.'),
    ('S18', 1, 'pág. 1', A_NOR, S18 + '¿cuál es la situación nº 9?',
     'Construir una línea de defensa cuesta abajo hacia el incendio.'),
    ('S18', 1, 'pág. 1', A_NOR, S18 + '¿cuál es la situación nº 10?',
     'Intentar un ataque a la cabeza del incendio.'),
    ('S18', 1, 'pág. 1', A_NOR, S18 + '¿cuál es la situación nº 13?',
     'Estar en una ladera donde el material rodante puede iniciar focos secundarios cuesta abajo.'),
    ('S18', 1, 'pág. 1', A_NOR, S18 + '¿cuál es la situación nº 18?',
     'Descansar cerca del frente de llama.'),

    # ===================== MITECO · CLIF · Atrapamientos mortales en España (1 pág.) =====================
    ('ATR', 1, 'pág. 1', A_NOR, ATR + '¿dónde suelen estar situados los equipos de extinción respecto al incendio?',
     'Equipos de extinción situados en ladera con incendio por debajo.'),
    ('ATR', 1, 'pág. 1', A_NOR, ATR + '¿qué apariencia suele tener el incendio?',
     'Incendio de aparente fácil control.'),
    ('ATR', 1, 'pág. 1', A_NOR, ATR + '¿qué suele haber entre la posición de los equipos y el fuego?',
     'Vegetación sin quemar (habitualmente matorral) entre su posición y el fuego.'),
    ('ATR', 1, 'pág. 1', A_COMP, ATR + '¿qué cambio en el fuego aparece y qué lo determina?',
     'Cambio brusco y repentino en el comportamiento del fuego determinado por la topografía (fuertes pendientes, valles o vaguadas marcados,…) y por la evolución de los vientos locales ascendentes de ladera o valle a las horas centrales del día.'),

    # ===================== MITECO · CLIF · Fichas STOP =====================
    ('STN2', 1, 'pág. 1', A_COMP, STOP.format('la 2ª norma de seguridad') + '¿cómo es el comportamiento del incendio forestal, qué lo define y de qué factores depende?',
     'El Comportamiento del Incendio Forestal es dinámico y con cambios rápidos en las características que le definen: intensidad de calor y velocidad de propagación, dependiendo de los factores que permiten evaluarlo: combustibles, topografía y meteorología.'),
    ('STN2', 1, 'pág. 1', A_COMP, STOP.format('la 2ª norma de seguridad') + '¿en qué se diferencian los incendios forestales de los urbanos o industriales?',
     'No son incendios estáticos como los incendios urbanos o industriales, sino incendios que se propagan por distintos combustibles vegetales sobre un terreno heterogéneo, a lo largo de unas condiciones ambientales cambiantes.'),
    ('STN3', 1, 'pág. 1', A_TAC, STOP.format('la 3ª norma de seguridad') + '¿qué fase sigue al reconocimiento y la evaluación del incendio y qué preguntas responde?',
     'Tras las fases de Reconocimiento y Evaluación del incendio, se realiza la Planificación: ¿qué quiero hacer?, ¿cómo lo quiero hacer? y ¿en cuanto tiempo lo voy a hacer?'),
    ('STS1', 1, 'pág. 1', A_TAC, STOP.format('la situación de riesgo nº 1') + '¿en qué se basan el reconocimiento y la evaluación del incendio y para qué sirven?',
     'El reconocimiento y la evaluación se basa en observar el incendio y recopilar toda la información que se pueda en el menor tiempo posible, para elegir la táctica de extinción más efectiva y segura.'),
    ('STS1', 1, 'pág. 1', A_VEH, STOP.format('la situación de riesgo nº 1') + 'al decidir entrar en el incendio con el vehículo, ¿qué se debe ir memorizando?',
     'Cuando se decide entrar en el incendio con el vehículo se deben memorizar las zonas seguras que vayan apareciendo ante nosotros y los apartaderos que sean factibles para que el vehículo pueda dar la vuelta.'),
    ('STOBS', 1, 'pág. 1', A_SEG, STOP.format('la observación del protocolo OACEL') + '¿cuándo designará observadores el mando de la brigada?',
     'El mando de la brigada designará observadores cuando no sea posible la observación directa desde la zona de trabajo asignada (no delegar las labores de observación exclusivamente a los medios aéreos).'),
    ('STLUG', 1, 'pág. 1', A_SEG, STOP.format('el lugar seguro del protocolo OACEL') + '¿cuál es la mejor zona segura?',
     'La mejor zona segura es la zona quemada y sin potencial de retorno, así como las zonas abiertas que carezcan de combustible (arenales, labrados, barbechos, canchales, láminas de agua, cortafuegos, etc).'),
    ('STLUG', 1, 'pág. 1', A_SEG, STOP.format('el lugar seguro del protocolo OACEL') + '¿qué zonas hay que evitar al elegir una zona segura?',
     'Evita las zonas localizadas en la dirección hacia donde se propaga el viento y la cabeza del incendio, así como en chimeneas, collados y cañones estrechos.'),
    ('STS8', 1, 'pág. 1', A_TAC, STOP.format('la situación de riesgo nº 8') + '¿cómo deben ser el principio y el destino de una línea de defensa y cómo se denominan?',
     'La línea debe de tener un principio y un destino que deben ser seguros, los cuales se denominan anclajes'),
    ('STS8', 1, 'pág. 1', A_TAC, STOP.format('la situación de riesgo nº 8') + '¿por qué nunca se debe anclar una línea de defensa en pastizales?',
     'Nunca anclar una línea de defensa en lugares propensos a arder (pastizales) ya que el fuego puede rodear ese lugar'),
    ('STS8', 1, 'pág. 1', A_TAC, STOP.format('la situación de riesgo nº 8') + '¿en qué zona negra nunca se debe anclar la línea?',
     'Nunca anclar la línea en una zona negra caliente, ni con potencial de retorno.'),
    ('STS9', 1, 'pág. 1', A_TAC, STOP.format('la situación de riesgo nº 9') + '¿qué es una línea de defensa (LD)?',
     'Una línea de defensa (LD) es una metodología de ataque indirecto que consiste en establecer la línea de control a una cierta distancia del borde del incendio cuando las condiciones del mismo no permiten un ataque directo.'),
    ('STS9', 1, 'pág. 1', A_TAC, STOP.format('la situación de riesgo nº 9') + '¿en qué se apoya o qué aprovecha una línea de defensa?',
     'Se apoya o aprovecha en todas las barreras existentes, ya sean naturales o artificiales, que carezcan de combustible en una amplitud suficiente para impedir la propagación del fuego.'),
    ('STS10', 1, 'pág. 1', A_COMP, STOP.format('la situación de riesgo nº 10') + '¿qué es por definición la cabeza del incendio?',
     'La cabeza del incendio es por definición el sector del incendio donde éste se propaga con mayor intensidad.'),
    ('STS13', 1, 'pág. 1', A_COMP, STOP.format('la situación de riesgo nº 13') + '¿qué material puede ocasionar la aparición de focos secundarios ladera abajo?',
     'Cualquier material incandescente puede ocasionar la aparición de focos secundarios, este material incandescente puede provenir desde piñas a restos vegetales que por sus características geométricas rueden por la ladera.'),
    ('STS13', 1, 'pág. 1', A_TAC, STOP.format('la situación de riesgo nº 13') + 'en una línea de defensa, ataque en paralelo o ataque indirecto, ¿qué evita que el material rodante supere la línea?',
     'la realización de aletas y caballones, evitara que el material rodante supere la línea de defensa'),
    ('STS14', 1, 'pág. 1', A_COMP, STOP.format('la situación de riesgo nº 14') + '¿qué consecuencias tiene sobre el fuego que el tiempo se vuelva más caluroso y seco?',
     'Mayor posibilidad de comportamiento extremo del fuego, (sobre todo en horas centrales del día) por mayor disponibilidad de combustibles (vivos y muertos), especial atención en zonas orográficas complejas como barrancos y vaguadas, riesgo de atrapamientos.'),
    ('STS15', 1, 'pág. 1', A_COMP, STOP.format('la situación de riesgo nº 15') + '¿cuáles son los factores meteorológicos que determinan el comportamiento del fuego?',
     'Los 3 factores meteorológicos que determinan el comportamiento del fuego son: viento, temperatura y humedad relativa.'),
    ('STS15', 1, 'pág. 1', A_COMP, STOP.format('la situación de riesgo nº 15') + '¿qué factor meteorológico provoca los cambios más significativos o bruscos en el comportamiento del fuego?',
     'De estos factores, el viento es el que provoca cambios más significativos o bruscos en el comportamiento del fuego con sus rápidas variaciones de componente y/o velocidad.'),
    ('STS15', 1, 'pág. 1', A_COMP, STOP.format('la situación de riesgo nº 15') + '¿en qué puede desembocar un frente de llama que evoluciona a favor de pendiente con viento fuerte?',
     'Un frente de llama que evoluciona a favor de pendiente (sea una ladera o un barranco) favorecido por un viento fuerte puede desembocar en un fuego eruptivo creando una situación de máximo riesgo.'),
    ('STS16', 1, 'pág. 1', A_COMP, STOP.format('la situación de riesgo nº 16') + '¿qué determina la distancia a la que son transportadas las pavesas?',
     'La velocidad del viento determina la distancia a la que son transportadas las pavesas.'),

    # ===================== MITECO · CLIF · Catálogo de herramientas (2002) =====================
    ('HER', 47, 'batefuegos, apdo. 1 «Definición», pág. 47', A_HER, HER + '¿qué es el batefuegos?',
     'Herramienta destinada a apagar el fuego por sofocación (desplazamiento del aire), consistente en un mango o astil metálico o de madera, terminado en una pala elástica no deformable a altas temperaturas.'),
    ('HER', 47, 'batefuegos, apdo. 2 «Utilización», pág. 47', A_HER, HER + '¿en qué frentes se usa el batefuegos en ataque directo?',
     'En ataque directo, sobre frentes débiles, incipientes, o de combustibles ligeros.'),
    ('HER', 50, 'hacha/azada (pulaski), apdo. 1 «Definición», pág. 50', A_HER, HER + '¿cómo es la hacha-azada (pulaski)?',
     'Herramienta compuesta de una placa acerada con dos filos opuestos en planos perpendiculares, y un ojo central para enastarla en un mango de madera.'),
    ('HER', 50, 'hacha/azada (pulaski), apdo. 2 «Utilización», pág. 50', A_HER, HER + '¿para qué se usa el pulaski en ataque directo?',
     'En ataque directo, aporte de tierra suelta por excavación para ser lanzada con pala sobre llamas o brasas para la extinción por sofocación.'),
    ('HER', 54, 'rastrillo-azada (McLeod), apdo. 1 «Definición», pág. 54', A_HER, HER + '¿cómo es el rastrillo-azada (McLeod)?',
     'Herramienta compuesta de una placa plana de acero estampado, con seis (6) dientes gruesos en un lado y corte en el opuesto, y provista de un casquillo de acero en su parte central, para enastar perpendicularmente a un mango de madera.'),
    ('HER', 54, 'rastrillo-azada (McLeod), apdo. 2 «Utilización», pág. 54', A_HER, HER + '¿para qué se usa el McLeod?',
     'En ataque indirecto, ampliación y consolidación de líneas de defensa por corte y rastrillado de combustibles ligeros y raspado hasta el suelo mineral, quemas prescritas, contrafuegos, control de focos secundarios y operaciones de remate.'),
    ('HER', 57, 'pala, apdo. 1 «Definición», pág. 57', A_HER, HER + '¿cómo es la pala forestal?',
     'Herramienta compuesta de una placa acerada, ligeramente cóncava, de forma ojival, con filo en su contorno lateral y ojo en su zona posterior para enastarla en un mango de madera.'),
    ('HER', 57, 'pala, apdo. 2 «Utilización», pág. 57', A_HER, HER + '¿para qué se usa la pala en ataque directo?',
     'En ataque directo: lanzamiento de tierra sobre llamas o brasas para la extinción por sofocación.'),
    ('HER', 60, 'extintores de mochila (depósito rígido), apdo. 1 «Definición», pág. 60', A_HER, HER + '¿qué es el extintor de mochila?',
     'Aparato aplicador de agua en chorro lleno o pulverizado, constando de un depósito de transporte dorsal, latiguillo de conexión y bomba (lanza) de accionamiento manual.'),
    ('HER', 61, 'extintores de mochila (depósito rígido), apdo. 4.3 «Depósito», pág. 61', A_HER, HER + '¿qué capacidad, material y color tendrá el depósito del extintor de mochila de depósito rígido?',
     'Su capacidad será de 17 ± 1 litros y estará construido de material plástico rígido, resistente a los golpes, especialmente en su fondo, siendo su coloración amarillo, que lo haga fácilmente identificable entre la vegetación.'),
    ('HER', 70, 'antorchas de goteo, apdo. 1 «Definición», pág. 70', A_HER, HER + '¿qué es la antorcha de goteo?',
     'Elemento formado por depósito de combustible y lanza que a través de una boquilla con quemador, previamente encendido va distribuyendo el combustible en forma de llama.'),
    ('HER', 70, 'antorchas de goteo, apdo. 2 «Utilización», pág. 70', A_HER, HER + '¿para qué se usa la antorcha de goteo en trabajos de extinción?',
     'En trabajos de extinción para la realización de contrafuegos forestales logrando ahorros positivos de mano de obra además de efectuar los trabajos con gran seguridad y eficacia.'),

    # ===================== INSST · CNSST (2009) =====================
    ('CNSST', 13, 'apdo. 3.1 «Análisis de la siniestralidad», pág. 13', A_SEG, CNS + 'en el decenio 1996-2005, ¿cuál fue la causa principal de accidente mortal causado por el propio incendio en el personal de brigadas terrestres?',
     'La causa principal de accidente mortal en la lucha contra el incendio ha sido el atrapamiento entre las llamas debido a la propagación explosiva del frente de llamas, ya sea por circunstancias atmosféricas (inversión térmica e inestabilidad atmosférica) o debidas al comportamiento del fuego (topografía, consumo energético del fuego y atmósfera inestable).'),
    ('CNSST', 14, 'apdo. 3.1 «Análisis de la siniestralidad», pág. 14', A_VEH, CNS + 'en el decenio 1996-2005, ¿cuál fue la forma principal de accidente mortal de los conductores de maquinaria pesada y de los bomberos?',
     'En el caso de los conductores de maquinaria pesada, la forma principal de accidente es el vuelco de la máquina, mientras que en el caso de los bomberos es el accidente de tráfico.'),
    ('CNSST', 22, 'tabla 1, actividades para la extinción, pág. 22', A_VEH, CNS + '¿qué comprende la tarea de montaje y desmontaje de tendidos de manguera?',
     'Trabajador a pie que monta y desmonta los tendidos de manguera existentes en un vehículo de extinción de incendios forestales. No incluye el ataque al incendio.'),

    # ===================== BOE · Ley 43/2003 de Montes =====================
    ('LM', 'a45', 'art. 45', A_ORG, LM + '¿qué obligación tiene toda persona que advierta la existencia o iniciación de un incendio forestal?',
     'estará obligada a avisar a la autoridad competente o a los servicios de emergencia y, en su caso, a colaborar, dentro de sus posibilidades, en la extinción del incendio'),
    ('LM', 'a46', 'art. 46.2', A_ORG, LM + '¿qué tipo de mando establecerá el órgano autonómico competente para la extinción de cada incendio?',
     'un mando unificado y estructurado por funciones, basado en los objetivos de eficacia y seguridad'),
    ('LM', 'a46', 'art. 46.2', A_ORG, LM + '¿qué formación debe tener el director técnico de la extinción?',
     'El director técnico de la extinción será un profesional que haya recibido formación acreditada específica sobre comportamiento del fuego forestal y técnicas adecuadas para su extinción.'),
    ('LM', 'a47', 'art. 47.1', A_ORG, LM + '¿qué condición tiene el director o responsable técnico de la extinción y qué puede movilizar?',
     'El director o responsable técnico de las tareas de extinción tiene la condición de agente de la autoridad y podrá movilizar medios públicos y privados para actuar en la extinción de acuerdo con un plan de operaciones.'),
    ('LM', 'a47', 'art. 47.1', A_ORG, LM + '¿qué puede disponer el director técnico, cuando sea necesario, aunque no cuente con la autorización de los propietarios?',
     'la entrada de equipos y medios en fincas forestales o agrícolas, la circulación por caminos privados, la apertura de brechas en muros o cercas, la utilización de aguas, la apertura de cortafuegos de urgencia y la quema anticipada mediante la aplicación de contrafuegos, en zonas que se estime que, dentro de una normal previsión, pueden ser consumidas por el incendio'),

    # ===================== BOE · RD 38/2026 =====================
    ('RD38', 'ai', 'anexo I', A_VEH, RD38 + '¿qué son las unidades de extinción?',
     'las unidades de extinción son los recursos de extinción que pueden ser empleados individualmente. Cuentan con un supervisor designado, el jefe de unidad, y sus comunicaciones están incluidas en el operativo general. No se pueden dividir en elementos de menor tamaño o capacidad.'),
    ('RD38', 'ai', 'anexo I, apdo. 3 «Autobombas»', A_VEH, RD38 + '¿por quién están compuestas las unidades de autobomba y cuál es su labor principal?',
     'Las unidades de autobombas están compuestas por personal que puede abarcar especialistas de extinción, mandos, conductores, el vehículo autobomba con agua y otros vehículos terrestres. Su labor principal será la de trabajar con líneas de agua.'),
    ('RD38', 'ai', 'anexo I, apdo. 2 «Brigadas terrestres»', A_VEH, RD38 + '¿cuál es la labor principal de las brigadas terrestres?',
     'Su labor principal será la de trabajar con herramienta manual/mecánica y en apoyo a líneas de agua.'),
    ('RD38', 'ai-3', 'anexo III, apdo. 2', A_VEH, RD38 + '¿cómo se codifica y se pronuncia por radio la dotación de autobomba tipo 1 y qué capacidad tiene?',
     'Dotación autobomba tipo 1 (≥5.000). C1 «Charlie-1».'),
    ('RD38', 'ai-3', 'anexo III, apdo. 2', A_VEH, RD38 + '¿cómo se codifica y se pronuncia por radio la dotación de autobomba tipo 2 y qué capacidad tiene?',
     'Dotación autobomba tipo 2 (1.000 l – 5.000 l). C2 «Charlie-2».'),
    ('RD38', 'ai-3', 'anexo III, apdo. 2', A_VEH, RD38 + '¿cómo se codifica y se pronuncia por radio la dotación de autobomba tipo 3 y qué capacidad tiene?',
     'Dotación autobomba tipo 3 (≤ 1.000 l). C3 «Charlie-3».'),
    ('RD38', 'ai-4', 'anexo IV, apdo. 2.d)', A_TAC, RD38 + '¿qué es una línea manual?',
     'Franja de terreno de largo y ancho variable construida con herramienta manual en la trayectoria del fuego, en la que se corta y se extrae todo el combustible hasta suelo mineral.'),
    ('RD38', 'ai-4', 'anexo IV, apdo. 2.d)', A_TAC, RD38 + '¿qué es el ataque directo?',
     'Acción realizada por los medios de extinción sobre el perímetro activo para establecer una línea de control.'),
    ('RD38', 'ai-4', 'anexo IV, apdo. 2.d)', A_TAC, RD38 + '¿qué es el fuego técnico?',
     'Ataque indirecto constituido por una quema de ensanche o contrafuego.'),
    ('RD38', 'ai-4', 'anexo IV, apdo. 2.a)', A_COMP, RD38 + '¿qué es un nudo de barranco?',
     'Zona donde confluyen dos o más vaguadas y donde el comportamiento del incendio puede volverse más virulento y peligroso, abriéndose en varios frentes y de forma expansiva o eruptiva. Se considera uno de los puntos críticos del incendio.'),
    ('RD38', 'ai-2', 'anexo II, apdo. 8.1', A_TAC, RD38 + '¿cuándo se despachará una aeronave de coordinación?',
     'Se despachará una aeronave de coordinación cuando se encuentren operando simultáneamente en el incendio cinco aeronaves, o bien se hayan despachado ocho aeronaves al mismo.'),
    ('RD38', 'av', 'anexo V, apdo. 2.a)', A_AUTO, RD38 + '¿frente a qué no está diseñada la ropa de protección para la extinción de incendios forestales?',
     'No está diseñado para proporcionar protección durante un atrapamiento por el fuego ni frente a los riesgos derivados de la extinción de fuegos estructurales, rescate o altos niveles de radiación infrarroja ni protección frente a riesgos químicos, biológicos, eléctricos o radiación.'),
    ('RD38', 'av', 'anexo V, apdo. 3.a)', A_AUTO, RD38 + '¿qué diseño deberá tener la bota de extinción?',
     'Deberá ser bota de media caña (diseño C).'),
    ('RD38', 'av', 'anexo V, apdo. 6.a)', A_AUTO, RD38 + '¿qué opción de protección respiratoria frente a partículas es la más recomendable en la extinción de incendios forestales?',
     'Las mascarillas autofiltrantes es la opción más recomendable en la extinción de incendios forestales.'),

    # ===================== BOE · Directriz básica 2026 =====================
    ('DB', 'dp', 'directrices para el contenido mínimo de los planes, «Medidas de autoprotección»', A_AUTO, DB + '¿qué son las medidas de autoprotección?',
     'Las medidas de autoprotección son actuaciones, individuales o colectivas, fácilmente realizables por cualquier persona adulta o grupo social simple, siendo de gran eficacia para garantizar la seguridad de las personas si se aplican correctamente, por lo que constituyen un complemento esencial de los planes de protección civil.'),
    ('DB', 'dp', 'directrices para el contenido mínimo de los planes, análisis del riesgo', A_ORG, DB + '¿con qué expresión general se determina el riesgo de incendio?',
     '«Riesgo de incendio» = «peligro de incendio» × «vulnerabilidad»'),
    ('DB', 'ai', 'anexo I «Definiciones»', A_AUTO, DB + '¿qué es la interfaz urbano-forestal?',
     'Zona en las que las edificaciones entran en contacto con el monte. El fuego desarrollado en esta zona no sólo puede alcanzar las edificaciones, sino que además puede propagarse en el interior de las zonas edificadas, cualquiera que sea la causa de origen.'),

    # ===================== DOE · Plan INFOEX (texto consolidado) =====================
    ('INF', 'a8', 'art. 8', A_ORG, INF + '¿qué es un incendio forestal activo?',
     'Aquel que, en el momento de su declaración, las llamas se extienden sin control, produciéndose la actividad y propagación de las mismas, presentándose uno o más frentes de avance.'),
    ('INF', 'a8', 'art. 8', A_ORG, INF + '¿qué es un incendio forestal estabilizado?',
     'Aquel que, en el momento de su declaración, sin llegar a estar controlado, evoluciona favorablemente dentro de las líneas de control establecidas según las previsiones y las labores de extinción conducentes a su control.'),
    ('INF', 'a8', 'art. 8', A_ORG, INF + '¿qué es un incendio forestal controlado?',
     'Aquel que, en el momento de su declaración, se ha conseguido aislar y detener su avance y propagación dentro de las líneas de control.'),
    ('INF', 'a8', 'art. 8', A_ORG, INF + '¿qué es un incendio forestal extinguido?',
     'Situación posterior a la de incendio controlado , en la cual ya no existen materiales en ignición en el perímetro del incendio, y no se prevé que pueda reactivarse.'),
    ('INF', 'a19', 'art. 19.2', A_ORG, INF + '¿qué aguas y redes de comunicación se podrán utilizar para la extinción de los incendios forestales?',
     'se podrán utilizar las aguas públicas o privadas en la cuantía que se precise, así como las redes de comunicación con carácter de prioridad'),
]


def card(i: int, t: tuple) -> dict:
    src, ref, loc, apartado, concepto, respuesta = t
    if src in PDF:
        fid = PDF[src]
        m = _m(fid)
        nombre = m['titulo']
        localizacion, fuente = cita(nombre, loc, f'{fid} (PDF oficial, sha256 {m["sha256_pdf"][:8]}…): {m["url"]}#page={ref}')
    elif src == 'INF':
        fid, nombre, url = DOE
        m = _m(fid)
        bl = {b['id']: b for b in json.loads((ROOT / f'data/fuentes/{fid}/bloques.json').read_text(encoding='utf8'))}
        localizacion, fuente = cita(nombre, loc, f'{fid} (texto consolidado del DOE, PDF oficial sha256 {m["sha256_pdf"][:8]}…, bloque {ref}): '
                                    f'{url}#page={bl[ref]["pagina"]}')
    else:
        boe, nombre, act = BOE[src]
        localizacion, fuente = cita(nombre, loc, f'{boe}, texto consolidado (últ. actualización publicada el {act}): https://www.boe.es/buscar/act.php?id={boe}#{ref}')
    h = hashlib.sha256(f'T20L2|{concepto}|{respuesta}'.encode('utf8')).hexdigest()[:8].upper()
    return {'id': f'CPEI-T20-OF-{h}', 'orden': (i + 1) * 10, 'concepto': concepto, 'respuesta': respuesta,
            'fuente': fuente, 'localizacion': localizacion, 'apartado': apartado}


def main() -> None:
    cards = [card(i, t) for i, t in enumerate(F)]
    assert len({c['id'] for c in cards}) == len(cards)
    assert len({c['concepto'] for c in cards}) == len(cards)
    assert len({c['respuesta'] for c in cards}) == len(cards)
    out = {'tema': 20, 'lote': 'lote02',
           'epigrafe': 'Incendios forestales. Comportamiento del incendio forestal. Seguridad y prevención de riesgos en incendios forestales. Autoprotección. Extinción, operaciones, métodos y formas de realizar el combate de incendios forestales. Estrategia, táctica y operativa en la extinción de incendios forestales. Vehículos autobomba y tendidos de mangueras. Herramientas manuales habituales en incendios forestales (anexo I de las bases, BOP de Badajoz nº 135, 17/07/2026)',
           'fuentes': dict(PDF) | {k: v[0] for k, v in BOE.items()} | {'INF': DOE[0]}, 'fichas': cards}
    (ROOT / 'data/tema20/tema20_lote02_fichas.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    meta = {
        'tema': 20,
        'lote': 'lote02',
        'title': 'Tema 20 · lote 2: comportamiento, seguridad, autoprotección, táctica, autobombas y herramientas (MITECO-CLIF, INSST, BOE y DOE)',
        'count': len(cards),
        'source': 'MITECO (documentos del CLIF: protocolo OACEL, normas de combate, situaciones de atención, fichas STOP y catálogo de herramientas), INSST (CNSST 2009), BOE (Ley 43/2003 de Montes, RD 38/2026 y Directriz básica de 2026) y DOE (Plan INFOEX consolidado); fichas literales',
    }
    ts = ('/** Tema 20 · Incendios forestales, lote 2. Fichas literales del MITECO (documentos del CLIF), del INSST (CNSST 2009),\n'
          ' * del BOE (Ley 43/2003 de Montes, RD 38/2026 y Directriz básica de 2026) y del DOE (Plan INFOEX consolidado), cotejadas\n'
          ' * con scripts/verificar-t20-lote02.py (feat/t20-forestales, 08/11/2026). Generado por data/tema20/fichas_tema20_lote02.py:\n'
          ' * no editar a mano. */\n\n'
          'export type Tema20Lote02RecallCard = {\n  id: string;\n  orden: number;\n  concepto: string;\n  respuesta: string;\n'
          '  fuente: string;\n  localizacion: string;\n  apartado: string;\n};\n\n'
          f'export const TEMA20_LOTE02_RECALL_META = {json.dumps(meta, ensure_ascii=False, indent=2)} as const;\n\n'
          f'export const TEMA20_LOTE02_RECALL_CARDS: Tema20Lote02RecallCard[] = {json.dumps(cards, ensure_ascii=False, indent=2)};\n')
    (ROOT / 'src/data/tema20Lote02Recall.ts').write_text(ts, encoding='utf8')
    print(len(cards), 'fichas')


if __name__ == '__main__':
    main()
