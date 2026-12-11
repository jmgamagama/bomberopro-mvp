#!/usr/bin/env python3
"""Fichas literales del Tema 24 «Intervenciones con himenópteros», lote 02 (feat/t24-velutina, 08/11/2026).

Genera data/tema24/tema24_lote02_fichas.json y src/data/tema24Lote02Recall.ts. Cada respuesta es un fragmento LITERAL y
seguido de la página citada del PDF oficial (MITECO: Estrategia estatal del avispón asiático y memoria técnica del
Catálogo sobre Vespa spp.; DOE: Orden de 29/04/2021 con el protocolo extremeño; INSST: Guía técnica de agentes
biológicos, 2024), del bloque citado del texto consolidado del BOE (RD 209/2002 y Ley 42/2007), del anexo de la
Resolución de 7/11/2024 publicada en el BOE (apicultura, enjambrazón) o del texto consolidado de EUR-Lex del Reglamento de
Ejecución (UE) 2016/1141. Cotejo: python3 scripts/verificar-t24-lote02.py [--online].

Uso: python3 data/tema24/fichas_tema24_lote02.py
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


# Clave → id de data/fuentes (PDF). Título y URL salen del meta.json.
PDF = {
    'EST': 'MITECO-EEI-VVELUTINA-ESTRATEGIA',
    'MTJ': 'MITECO-EEI-VESPA-MTJ',
    'DOE': 'DOE-2021050065',
    'INS': 'INSST-GT-AGENTES-BIOLOGICOS-2024',
}
NOMBRE = {
    'EST': 'MITECO, Estrategia de gestión, control y posible erradicación del avispón asiático (Vespa velutina ssp. nigrithorax) en España (2014-2015)',
    'MTJ': 'MITECO, Catálogo español de especies exóticas invasoras, memoria técnica justificativa de Vespa spp. (especies no europeas) (sept. 2022)',
    'DOE': 'Orden de 29 de abril de 2021, protocolo para el control y/o erradicación del avispón asiático (Vespa velutina) en Extremadura (DOE n.º 87, de 10/05/2021)',
    'INS': 'INSST, Guía técnica para la evaluación y prevención de los riesgos relacionados con la exposición a agentes biológicos durante el trabajo (2024)',
}
DESFASE = {'EST': -4, 'MTJ': 0, 'DOE': 23146, 'INS': 0}  # página impresa = página del PDF + desfase
BOE = {
    'RD209': ('BOE-A-2002-5016', 'RD 209/2002, de 22 de febrero, normas de ordenación de las explotaciones apícolas', '18/12/2025'),
    'L42': ('BOE-A-2007-21490', 'Ley 42/2007, de 13 de diciembre, del Patrimonio Natural y de la Biodiversidad', '29/10/2026'),
}
RES = ('BOE-A-2024-23935', 'Resolución de 7 de noviembre de 2024, de la Dirección General de Patrimonio Cultural y Bellas Artes, de incoación de «La apicultura en España» como manifestación representativa del patrimonio cultural inmaterial (BOE núm. 277, de 16/11/2024)')
EUR = ('EURLEX-02016R1141-20250807', 'Reglamento de Ejecución (UE) 2016/1141 de la Comisión, lista de especies exóticas invasoras preocupantes para la Unión (texto consolidado de EUR-Lex a 07/08/2025)')

A_ENJ = 'Enjambres de abejas y enjambrazón'
A_BIO = 'Avispa velutina: identificación y ciclo biológico'
A_NID = 'Avispa velutina: nidos'
A_RIE = 'Avispa velutina: impactos y riesgo de picadura'
A_ACT = 'Desarrollo de la intervención con nidos de avispa velutina'
A_EPI = 'Equipos de protección individual y herramientas'
A_VIG = 'Vigilancia, trampeo y protección de colmenares'
A_LEG = 'Marco legal'

EST = 'Según la Estrategia estatal del avispón asiático (MITECO), '
ESTA = 'Según el protocolo de destrucción de nidos del anexo III de la Estrategia estatal del avispón asiático (MITECO), '
MTJ = 'Según la memoria técnica de Vespa spp. del Catálogo de especies exóticas invasoras (MITECO, 2022), '
DOE = 'Según el protocolo extremeño del avispón asiático (Orden de 29/04/2021, DOE), '
RD209 = 'Según el RD 209/2002 de ordenación de las explotaciones apícolas, '
L42 = 'Según la Ley 42/2007 del Patrimonio Natural y de la Biodiversidad, '
RS = 'Según la descripción de la apicultura tradicional publicada en el BOE (Resolución de 7/11/2024, «La apicultura en España»), '
UE = 'Según la lista de especies exóticas invasoras preocupantes para la Unión (Reglamento de Ejecución (UE) 2016/1141), '
INS = 'Según la Guía técnica del INSST sobre agentes biológicos (2024), '

# (fuente, página del PDF / id de bloque BOE / None, localización, apartado, concepto, respuesta literal)
F = [
    # ===================== Enjambres de abejas y enjambrazón =====================
    ('RD209', 'a2', 'art. 2.a)', A_ENJ, RD209 + '¿qué es un enjambre?',
     'Enjambre: es la colonia de abejas productoras de miel («Apis mellifera»).'),
    ('RD209', 'a2', 'art. 2.b)', A_ENJ, RD209 + '¿qué es una colmena?',
     'es el conjunto formado por un enjambre, el recipiente que lo contiene y los elementos propios necesarios para su supervivencia'),
    ('RES', None, 'anexo, apdo. 4.1 «Técnicas y fases en la actividad apícola»', A_ENJ, RS + '¿qué es la enjambrazón?',
     'la enjambrazón (creación de nuevas colmenas a partir de las existentes)'),
    ('RES', None, 'anexo, apdo. 4.1 «Técnicas y fases en la actividad apícola»', A_ENJ, RS + '¿cómo se producía la enjambrazón?',
     'se producía cuando la reina, con parte de las obreras, abandonaba la colmena para establecer otro enjambre y suponía ofrecerle un lugar adecuado para instalarse'),
    ('RES', None, 'anexo, apdo. 4.1 «Técnicas y fases en la actividad apícola»', A_ENJ, RS + '¿en qué época solía producirse la enjambrazón?',
     'Solía producirse en primavera, en abril o junio en zonas bajas y de mayo o junio o hasta julio, en zonas de montaña.'),
    ('RES', None, 'anexo, apdo. 4.1 «Técnicas y fases en la actividad apícola»', A_EPI, RS + '¿cómo se capturaba tradicionalmente un enjambre con la enjambradera?',
     'Para la captura se untaba con miel, aguamiel o ramas de melisa el interior de un escriño o enjambradera y se colgaba por encima del enjambre para tratar de que las abejas se introdujeran dentro.'),
    ('RES', None, 'anexo, apdo. 4.1 «Técnicas y fases en la actividad apícola»', A_EPI, RS + '¿para qué se usaba el humo en las operaciones con abejas?',
     'se usaba humo para adormecerlas y ahuyentarlas con el fin de poder realizar la labor sin riesgo de recibir picaduras'),
    ('EST', 50, 'anexo III «Protocolo destrucción de nidos de avispón asiático», «Procedimiento a seguir», pág. 46', A_ENJ, ESTA + '¿cuándo se retiran un enjambre de abejas o los nidos de otras avispas?',
     'De tratarse de un enjambre de abejas, o nidos de otras avispas sólo se retirarán si están en el entorno de viviendas y/o pudieran causar algún problema de salud pública.'),
    ('EST', 50, 'anexo III «Protocolo destrucción de nidos de avispón asiático», «Procedimiento a seguir», pág. 46', A_ENJ, ESTA + '¿por qué no se destruye un enjambre o nido que no cumpla esos requisitos?',
     'No se destruirá ningún enjambre o nido que no cumpla estos requisitos, ya que son especies que siempre han formado parte de nuestro ecosistema natural.'),

    # ===================== Avispa velutina: identificación y ciclo biológico =====================
    ('MTJ', 3, 'pág. 3, «Área de distribución y evolución de la población», «Área de distribución natural»', A_BIO, MTJ + '¿qué avispón es el único nativo en España?',
     'por lo que solo V. crabro es nativa en España'),
    ('DOE', 8, 'anexo, apdo. 3.1 «Descripción y diferenciación con el avispón europeo», pág. 23154', A_BIO, DOE + '¿de qué color es el tórax del avispón asiático?',
     'El tórax es completamente de color negro aterciopelado'),
    ('DOE', 8, 'anexo, apdo. 3.1 «Descripción y diferenciación con el avispón europeo», pág. 23154', A_BIO, DOE + '¿qué segmento del abdomen destaca por su color en el avispón asiático?',
     'a excepción del cuarto segmento que presenta una coloración anaranjada más llamativa'),
    ('DOE', 8, 'anexo, apdo. 3.1 «Descripción y diferenciación con el avispón europeo», pág. 23154', A_BIO, DOE + '¿cuál es uno de los rasgos más característicos del avispón asiático en las patas?',
     'la coloración amarilla del extremo distal dando una apariencia de llevar calcetines amarillos'),
    ('DOE', 8, 'anexo, apdo. 3.1 «Descripción y diferenciación con el avispón europeo», pág. 23154', A_BIO, DOE + '¿qué tamaño tiene el avispón asiático comparado con el avispón europeo?',
     'Aunque de gran tamaño, unos 3 centímetros de longitud en las obreras, es menor que el avispón europeo (Vespa crabro) que llegan hasta los 3,5 cm.'),
    ('MTJ', 6, 'pág. 6, «Descripción del hábitat y biología de la especie»', A_BIO, MTJ + '¿en qué se diferencia la actividad diaria de V. velutina de la de V. crabro?',
     'Al contrario que la especie autóctona V. crabro, que puede ser activa de noche, V. velutina es una especie totalmente diurna'),
    ('DOE', 8, 'anexo, apdo. 3.2 «Ciclo biológico», pág. 23154', A_BIO, DOE + '¿cuándo emergen las reinas de su hibernación?',
     'El ciclo biológico del avispón asiático es anual y se inicia con la salida de las reinas de sus refugios donde emergen de su hibernación en febrero-marzo.'),
    ('DOE', 8, 'anexo, apdo. 3.2 «Ciclo biológico», pág. 23154', A_BIO, DOE + '¿cuánto viven las reinas y las obreras del avispón asiático?',
     'Las reinas viven alrededor de un año y las obreras entre 35 y 55 días.'),
    ('MTJ', 6, 'pág. 6, «Descripción del hábitat y biología de la especie»', A_BIO, MTJ + '¿cómo caza V. velutina a las abejas frente a la colmena?',
     'Su forma de cazar es de las más eficientes, situándose a 30-40 cm de la colmena y capturando a las abejas que regresan a esta, desmembrándolas y llevándose el tórax rico en músculo al nido.'),

    # ===================== Avispa velutina: nidos =====================
    ('DOE', 9, 'anexo, apdo. 3.3 «Descripción de los nidos», pág. 23155', A_NID, DOE + '¿cómo son los nidos primarios y quién los construye?',
     'son de forma esférica y de pequeño tamaño (4-5cm) y son construidos íntegramente por la reina tras su salida de la hibernación, desde finales de marzo hasta mayo'),
    ('DOE', 9, 'anexo, apdo. 3.3 «Descripción de los nidos», pág. 23155', A_NID, DOE + '¿dónde está la entrada de los nidos primarios?',
     'La entrada en estos nidos está situada en la parte inferior.'),
    ('DOE', 9, 'anexo, apdo. 3.3 «Descripción de los nidos», pág. 23155', A_NID, DOE + '¿hasta qué tamaño crecen los nidos secundarios a lo largo del verano?',
     'creciendo a lo largo del verano hasta los 60/90 cm de altura y 40/70 de diámetro'),
    ('DOE', 9, 'anexo, apdo. 3.3 «Descripción de los nidos», pág. 23155', A_NID, DOE + '¿cómo son la cubierta y la entrada de los nidos secundarios?',
     'están recubiertos de 5 a 6 capas de pasta de celulosa y poseen una única entrada lateral de unos 15 mm de diámetro, normalmente en la zona mediasuperior'),
    ('DOE', 9, 'anexo, apdo. 3.3 «Descripción de los nidos», pág. 23155', A_NID, DOE + '¿cómo se diferencia el nido del avispón asiático del nido del avispón europeo?',
     'el primero tiene la entrada lateral situada en el tercio superior y no se aprecian las celdillas; mientras que el nido del avispón europeo tiene la abertura, de mayor diámetro, en la base, desde la que se aprecian las celdillas'),
    ('EST', 14, 'apdo. 1.4 «Descripción de la biología, ecología y hábitat», pág. 10', A_NID, EST + '¿dónde suele construir su nido el avispón europeo (Vespa crabro)?',
     'suele ser construido en un tronco hueco o en un refugio, a veces en el suelo, pero nunca en la parte superior de los árboles altos'),
    ('DOE', 9, 'anexo, apdo. 3.3 «Descripción de los nidos», pág. 23155', A_NID, DOE + '¿a qué distancia de un punto de agua se construyen la mayoría de los nidos?',
     'la mayoría de los nidos se construyen a menos de 150 metros de un punto de agua'),
    ('DOE', 9, 'anexo, apdo. 3.3 «Descripción de los nidos», pág. 23155', A_NID, DOE + '¿se reutilizan los nidos abandonados?',
     'Los nidos una vez que las reinas los han abandonado y las obreras han muerto no vuelven a utilizarse.'),
    ('EST', 21, 'apdo. 3.1.1.2 «Promover métodos para la localización de nidos activos», pág. 17', A_NID, EST + '¿a qué altura es recomendable buscar los nidos?',
     'Es recomendable buscar los nidos a una altura de entre unos 8 y 12 metros, principalmente en árboles y ubicados por lo general no muy separados del propio tronco.'),
    ('DOE', 6, 'anexo, apdo. 2 «Estatus del avispón asiático en Europa y en España», pág. 23152', A_NID, DOE + '¿dónde se localizaron en 2019 los primeros nidos de avispón asiático en Extremadura?',
     'En 2019 se localizaron dos nidos de avispón asiático en la orilla del río Sever, en el término municipal de Cedillo, que hace de frontera natural con Portugal.'),

    # ===================== Impactos y riesgo de picadura =====================
    ('MTJ', 8, 'pág. 8, «Impactos y amenazas»', A_RIE, MTJ + '¿cuáles son las tres principales consecuencias de la invasión de V. velutina?',
     'el impacto ecológico sobre las poblaciones de abejas y otros polinizadores, económico debido a perjuicios sobre la actividad apícola, y sanitario debido a las picaduras que pueden provocar'),
    ('DOE', 12, 'anexo, apdo. 4 «Impacto del avispón asiático y análisis de riesgos», «Sobre la salud humana», pág. 23158', A_RIE, DOE + '¿a partir de qué distancia del nido no suele haber peligro?',
     'A más de 5 metros de distancia del nido no suele haber peligro, ahora bien, reacciona de forma muy agresiva cuando ve amenazado su nido.'),
    ('DOE', 12, 'anexo, apdo. 4 «Impacto del avispón asiático y análisis de riesgos», «Sobre la salud humana», pág. 23158', A_RIE, DOE + '¿qué ocurre ante una amenaza o vibración cerca del nido y hasta dónde puede perseguir?',
     'ante una amenaza o vibración a menos de 5 metros del mismo se desencadena un ataque virulento y colectivo, pudiendo perseguir a su amenaza hasta 500 metros de distancia'),
    ('EST', 36, 'apdo. 3.1.5 «Actuaciones de sensibilización y educación ambiental», pág. 32', A_RIE, EST + '¿cómo se comporta la especie según esté sola o en colonia?',
     'Se trata de una especie que se considera poco agresiva cuando los ejemplares se encuentran solos, pero las colonias a veces son defendidas con fuerza.'),
    ('MTJ', 10, 'pág. 10, «Sobre la salud humana»', A_RIE, MTJ + '¿son las picaduras de V. velutina más peligrosas que las del avispón europeo?',
     'las picaduras de V. velutina no son más peligrosas para el ser humano que las del avispón europeo, V. crabro'),
    ('MTJ', 10, 'pág. 10, «Sobre la salud humana»', A_RIE, MTJ + '¿cuándo pueden ser peligrosos para las personas los ataques del avispón asiático?',
     'Los ataques pueden ser peligrosos para los humanos si inducen una reacción alérgica debido a múltiples picaduras.'),

    # ===================== Desarrollo de la intervención =====================
    ('DOE', 15, 'anexo, apdo. 7.1 «Programa de vigilancia», vigilancia pasiva, pág. 23161', A_ACT, DOE + '¿qué número es la referencia en Extremadura para los avisos de avispón asiático?',
     'el Centro de Atención de Urgencias y Emergencias 112 como número de teléfono de referencia para la recogida de todos los avisos relacionados con la presencia del avispón asiático en Extremadura'),
    ('DOE', 19, 'anexo, apdo. 7.2 «Programa de control: eliminación de nidos», pág. 23165', A_ACT, DOE + '¿de quién es competencia la retirada de nidos dentro de un núcleo urbano?',
     'la retirada de los nidos detectados e identificados en este ámbito, será competencia de las administraciones locales/bomberos'),
    ('EST', 48, 'anexo III «Protocolo destrucción de nidos de avispón asiático», «Constitución de equipos», pág. 44', A_ACT, ESTA + '¿quiénes componen principalmente los equipos de destrucción de nidos?',
     'Los equipos de destrucción de nidos estarán compuestos principalmente por guardas (zonas no urbanas, varios equipos por territorio), y/o bomberos (zonas urbanas, varios equipos por territorio).'),
    ('DOE', 16, 'anexo, apdo. 7.1 «Programa de vigilancia», protocolo del 112, pág. 23162', A_ACT, DOE + '¿quién elimina en el medio natural un nido que no es de la especie invasora y cuándo se retira?',
     'En caso de que no se trate de la especie invasora la eliminación del nido corresponderá a la iniciativa privada, siendo posible en este caso su retirada únicamente cuando haya riesgo para las personas y/o bienes.'),
    ('DOE', 19, 'anexo, apdo. 7.2 «Programa de control: eliminación de nidos», pág. 23165', A_ACT, DOE + '¿qué nidos se eliminan con prioridad en el medio natural?',
     'se establece como prioridad la eliminación de aquellos nidos que estén dentro de un buffer de 5 km en torno a las colmenas'),
    ('EST', 50, 'anexo III «Protocolo destrucción de nidos de avispón asiático», «Procedimiento a seguir», pág. 46', A_ACT, ESTA + '¿qué nidos de avispón asiático tienen prioridad en su destrucción?',
     'Tendrán prioridad a la hora de su destrucción aquellos nidos que estén localizados en un entorno urbano y/o que representen un riesgo de picadura y alarma para la población'),
    ('DOE', 20, 'anexo, apdo. 7.2 «Programa de control: eliminación de nidos», «Equipos de intervención», pág. 23166', A_ACT, DOE + '¿cuántos profesionales componen como mínimo cada equipo de intervención?',
     'estará compuesto por, al menos, dos profesionales'),
    ('DOE', 19, 'anexo, apdo. 7.2, «Procedimiento para la eliminación de nidos», pág. 23165', A_ACT, DOE + '¿en qué momento del día se eliminan los nidos y por qué?',
     'se realizará al atardecer o bien durante las primeras horas de la mañana, con objeto de que en el nido se encuentren el mayor número de avispones en su interior, siendo también menos activas y agresivas a estas horas'),
    ('DOE', 18, 'anexo, apdo. 7.2 «Programa de control: eliminación de nidos», pág. 23164', A_ACT, DOE + '¿en qué época deben enfocarse principalmente los trabajos de eliminación de nidos?',
     'deben enfocarse principalmente durante el inicio de la primavera y el verano, época en la cual la efectividad de la actuación será mayor'),
    ('EST', 26, 'apdo. 3.1.2.1 «Destrucción de nidos», pág. 22', A_ACT, EST + '¿hasta cuándo es efectiva la destrucción de nidos para controlar la expansión?',
     'La eliminación puede continuar durante el otoño, hasta el mes de noviembre. Con posterioridad a esa fecha la destrucción de los nidos no es efectiva para el control de la expansión.'),
    ('EST', 24, 'apdo. 3.1.2.1 «Destrucción de nidos», pág. 20', A_ACT, EST + '¿por qué es menos eficaz retirar los nidos en invierno?',
     'Su retirada en invierno supone una menor eficacia debido a que la mayoría de los nidos retirados en esta época ya no son activos y no hay posibilidad de atrapar a la reina dentro.'),
    ('DOE', 21, 'anexo, apdo. 7.2 «Programa de control: eliminación de nidos», pág. 23167', A_ACT, DOE + '¿antes de cuándo debe hacerse la retirada de nidos para que sea más efectiva?',
     'Para que la retirada de los nidos sea más efectiva, esta debe hacerse antes del inicio de cría de las hembras fundadoras (antes de agosto).'),
    ('EST', 24, 'apdo. 3.1.2.1 «Destrucción de nidos», pág. 20', A_ACT, EST + '¿cuándo es el método mecánico el más recomendado?',
     'Este es el método más recomendado cuando el acceso a los nidos es sencillo.'),
    ('DOE', 19, 'anexo, apdo. 7.2, «Procedimiento para la eliminación de nidos», pág. 23165', A_ACT, DOE + '¿en qué consiste la retirada por procedimiento mecánico?',
     'Este consistirá en tapar rápidamente el orificio de entrada del nido, y a continuación, envolver el nido en un recipiente (bolsa o contenedor), que ofrezca una resistencia que impida que los avispones lo perforen.'),
    ('DOE', 19, 'anexo, apdo. 7.2, «Procedimiento para la eliminación de nidos», pág. 23165', A_ACT, DOE + '¿cuánto tiempo como mínimo se congela el nido para destruirlo?',
     'la congelación durante 48 horas como mínimo'),
    ('EST', 24, 'apdo. 3.1.2.1 «Destrucción de nidos», pág. 20', A_ACT, EST + '¿qué riesgo tiene destruir un nido mediante disparo?',
     'Hay que tener en cuenta que el uso del disparo puede favorecer la dispersión de obreras y formación de nuevos nidos, aunque sólo den lugar a machos.'),
    ('EST', 25, 'apdo. 3.1.2.1 «Destrucción de nidos», pág. 21', A_ACT, EST + '¿qué métodos de destrucción se eligen como norma general y cuándo se aplican biocidas?',
     'Como norma general se optará por métodos de destrucción físicos, mecánicos o biológicos, y solamente cuando sea estrictamente necesario se aplicarán biocidas.'),
    ('DOE', 20, 'anexo, apdo. 7.2, «Procedimiento para la eliminación de nidos», pág. 23166', A_ACT, DOE + '¿cuál es actualmente el método para eliminar nidos y cómo se realiza?',
     'el método a seguir para la eliminación de nidos de avispón asiático es el químico. La actuación se realizará desde el suelo utilizando una pértiga telescópica para introducir un biocida en el interior del nido impulsado con una bomba manual.'),
    ('DOE', 20, 'anexo, apdo. 7.2, «Procedimiento para la eliminación de nidos», pág. 23166', A_ACT, DOE + '¿en qué condiciones meteorológicas no puede aplicarse el biocida?',
     'no podrá aplicarse en condiciones de elevada temperatura, presencia de fuertes vientos o lluvia intensa.'),
    ('DOE', 20, 'anexo, apdo. 7.2, «Procedimiento para la eliminación de nidos», pág. 23166', A_ACT, DOE + '¿qué se coloca bajo el nido antes de aplicar el biocida y para qué?',
     'se deberán colocar lonas o plásticos bajo el nido con objeto de evitar riesgos de contaminación y afección a otros organismos no objetivos'),
    ('EST', 51, 'anexo III «Protocolo destrucción de nidos de avispón asiático», «Procedimiento a seguir», pág. 47', A_ACT, ESTA + '¿qué basta hacer con un nido primario?',
     'Bastará en estos casos con desprenderlo e introducirlo en una bolsa de plástico y echar, si es necesario, un biocida autorizado.'),
    ('EST', 51, 'anexo III «Protocolo destrucción de nidos de avispón asiático», «Procedimiento a seguir», pág. 47', A_ACT, ESTA + '¿por qué hay que eliminar los nidos con las avispas muertas dentro?',
     'Los nidos con las avispas muertas en el interior han de eliminarse para evitar que aves, por ejemplo, u otras especies animales, se intoxiquen al ingerir larvas y avispas envenenadas.'),
    ('DOE', 21, 'anexo, apdo. 7.2 «Programa de control: eliminación de nidos», pág. 23167', A_ACT, DOE + '¿qué se hace si el nido no puede retirarse pero ha sido inactivado?',
     'En caso de que el nido no pueda retirarse, pero haya sido inactivado, se señalizará para que quede visible.'),

    # ===================== EPI y herramientas =====================
    ('EST', 25, 'apdo. 3.1.2.1 «Destrucción de nidos», pág. 21', A_EPI, EST + '¿cómo debe hacerse la retirada de nidos en cuanto a distancia y protección?',
     'La retirada debe ser a distancia y con la debida protección.'),
    ('EST', 49, 'anexo III «Protocolo destrucción de nidos de avispón asiático», «Equipamiento», pág. 45', A_EPI, ESTA + '¿con qué ropa especial irá equipado el personal y qué debe proteger?',
     'El personal estará equipado con ropa especial (buzo, careta, gafas, guantes de cuero) que proteja la cara, piel, ojos y mucosas'),
    ('EST', 49, 'anexo III «Protocolo destrucción de nidos de avispón asiático», «Equipamiento», pág. 45', A_EPI, ESTA + '¿de qué debe proteger el equipo de protección y qué longitud tiene el aguijón?',
     'El equipo de protección debe proteger de la picadura del aguijón de las avispas (3-6 mm longitud).'),
    ('DOE', 20, 'anexo, apdo. 7.2, «Equipamiento», pág. 23166', A_EPI, DOE + '¿qué guantes forman parte del EPI para retirar nidos?',
     'Guantes de apicultura para la protección de manos, largos y con puño elástico para facilitar el ajuste con la chaqueta o buzo.'),
    ('DOE', 20, 'anexo, apdo. 7.2, «Equipamiento», pág. 23166', A_EPI, DOE + '¿de qué material y color son los guantes de apicultura del EPI?',
     'De cuero o nitrilo, con mangas en algodón grueso. En color naranja.'),
    ('DOE', 21, 'anexo, apdo. 7.2, «Equipamiento», pág. 23167', A_EPI, DOE + '¿de qué material son las botas del EPI para retirar nidos?',
     'Botas de nitrilo o de cuero para la protección de pies'),
    ('DOE', 21, 'anexo, apdo. 7.2, «Equipamiento», pág. 23167', A_EPI, DOE + '¿cómo es el buzo del EPI para retirar nidos?',
     'Buzo con careta integrada con velo de rejilla y de tejido resistente a la penetración del aguijón de los himenópteros'),
    ('DOE', 21, 'anexo, apdo. 7.2, «Equipamiento», pág. 23167', A_EPI, DOE + '¿qué protección respiratoria lleva el personal y frente a qué?',
     'Mascarilla autofiltrante para la protección contra el biocida.'),
    ('EST', 52, 'anexo III «Protocolo destrucción de nidos de avispón asiático», «Procedimiento a seguir», pág. 48', A_EPI, ESTA + '¿cómo se recogen los trozos grandes de nido que quedan sin destruir?',
     'se recogerán con precaución (nunca sin guantes de cuero y careta)'),
    ('EST', 51, 'anexo III «Protocolo destrucción de nidos de avispón asiático», «Procedimiento a seguir», pág. 47', A_EPI, ESTA + '¿con qué herramientas se aplica el biocida según la altura del nido?',
     'el biocida se aplicará con una mochila dispensadora y una pértiga para introducir el producto en el interior del nido'),
    ('INS', 62, 'apdo. de agentes biológicos no infecciosos, pág. 62', A_EPI, INS + '¿están los venenos producidos por animales dentro del ámbito del RD 664/1997 de agentes biológicos?',
     'estos organismos y sus productos están excluidos de la definición de agente biológico y, por tanto, no se encuentran dentro del ámbito de aplicación del Real Decreto 664/1997, de 12 de mayo'),
    ('INS', 62, 'apdo. de agentes biológicos no infecciosos, pág. 62', A_EPI, INS + '¿qué ampara entonces la protección de los trabajadores frente a esos venenos y alérgenos?',
     'la protección de las personas trabajadoras frente a estos riesgos queda amparada por el artículo 14 de la LPRL'),

    # ===================== Vigilancia, trampeo y colmenares =====================
    ('DOE', 18, 'anexo, apdo. 7.1, «Programa de vigilancia activa», pág. 23164', A_VIG, DOE + '¿dónde y a qué altura se colocan las trampas de vigilancia?',
     'se colocarán eligiendo zonas soleadas y protegidas de los vientos, sujetas a un 1-1,5m del suelo'),
    ('DOE', 18, 'anexo, apdo. 7.1, «Programa de vigilancia activa», pág. 23164', A_VIG, DOE + '¿cada cuánto se revisan las trampas de vigilancia?',
     'Las trampas serán revisadas cada 15 días, cambiando el líquido atrayente, para evitar las fermentaciones que minimicen la eficacia de estas.'),
    ('DOE', 23, 'anexo, apdo. 8 «Medidas de protección en colmenares», pág. 23169', A_VIG, DOE + '¿hasta qué tamaño se reducen las piqueras de las colmenas?',
     'Reducir piqueras hasta un tamaño de 5,5 mm para que la avispa asiática no pueda penetrar dentro de la colmena.'),

    # ===================== Marco legal =====================
    ('EST', 9, 'apdo. 1.3 «Normativa», pág. 5', A_LEG, EST + '¿en qué catálogo se incluye Vespa velutina?',
     'Vespa velutina se incluye en el Catálogo Español de Especies Exóticas Invasoras (Real Decreto 630/2013, de 2 de agosto, por el que se regula dicho catálogo).'),
    ('UE', None, 'anexo (lista de especies exóticas invasoras preocupantes para la Unión), especie de la lista original de 2016', A_LEG, UE + '¿con qué nombre científico figura el avispón asiático en la lista?',
     'Vespa velutina nigrithorax de Buysson, 1905'),
    ('UE', None, 'anexo (lista de especies exóticas invasoras preocupantes para la Unión), especie añadida por el Reglamento de Ejecución (UE) 2025/1422 (M4)', A_LEG, UE + '¿qué otro avispón asiático de gran tamaño figura en la lista?',
     'Vespa mandarinia Smith, 1852'),
    ('L42', 'a64bis', 'art. 64 bis.1', A_LEG, L42 + '¿conforme a qué norma se gestionan las especies exóticas invasoras preocupantes para la Unión?',
     'La gestión de las especies exóticas invasoras preocupantes para la Unión se hará conforme a lo dispuesto en el Reglamento (UE) n.º 1143/2014 del Parlamento Europeo y del Consejo, de 22 de octubre de 2014'),
    ('L42', 'a64', 'art. 64.1', A_LEG, L42 + '¿qué especies se incluyen en el Catálogo Español de Especies Exóticas Invasoras?',
     'todas aquellas especies y subespecies exóticas invasoras que constituyan una amenaza grave para las especies autóctonas, los hábitats o los ecosistemas, la agronomía o para los recursos económicos asociados al uso del patrimonio natural'),
    ('DOE', 24, 'anexo, apdo. 8 «Medidas de protección en colmenares», pág. 23170', A_LEG, DOE + '¿qué ley prohíbe el uso de trampas no selectivas?',
     'El uso de trampas no selectivas está prohibido por la Ley 42/2007, de 13 de diciembre, del Patrimonio Natural y de la Biodiversidad.'),
    ('DOE', 1, 'preámbulo, pág. 23147', A_LEG, DOE + '¿qué establece el artículo 10 del RD 630/2013 que cita la orden?',
     'las administraciones competentes adoptarán, en su caso, las medidas de gestión, control y posible erradicación de aquellas especies incluidas en el catálogo'),
    ('RD209', 'a8', 'art. 8.2.1.º', A_LEG, RD209 + '¿qué distancia mínima deben guardar los asentamientos apícolas respecto a núcleos de población?',
     'Establecimientos colectivos de carácter público y centros urbanos, núcleos de población: 400 metros.'),
    ('RD209', 'a8', 'art. 8.2.2.º', A_LEG, RD209 + '¿qué distancia mínima deben guardar respecto a viviendas rurales habitadas?',
     'Viviendas rurales habitadas e instalaciones pecuarias: 100 metros.'),
]


def card(i: int, t: tuple) -> dict:
    src, ref, loc, apartado, concepto, respuesta = t
    if src in PDF:
        fid = PDF[src]
        m = _m(fid)
        localizacion, fuente = cita(NOMBRE[src], loc, f'{fid} (PDF oficial, sha256 {m["sha256_pdf"][:8]}…): {m["url"]}#page={ref}')
    elif src == 'RES':
        fid, nombre = RES
        m = _m(fid)
        localizacion, fuente = cita(nombre, loc, f'{fid} (BOE, XML oficial sha256 {m["sha256_texto_xml"][:8]}…): {m["url"]}')
    elif src == 'UE':
        fid, nombre = EUR
        m = _m(fid)
        localizacion, fuente = cita(nombre, loc, f'{fid} (EUR-Lex, texto consolidado): {m["url"]}')
    else:
        boe, nombre, act = BOE[src]
        localizacion, fuente = cita(nombre, loc, f'{boe}, texto consolidado (últ. actualización publicada el {act}): https://www.boe.es/buscar/act.php?id={boe}#{ref}')
    h = hashlib.sha256(f'T24L2|{concepto}|{respuesta}'.encode('utf8')).hexdigest()[:8].upper()
    return {'id': f'CPEI-T24-OF-{h}', 'orden': (i + 1) * 10, 'concepto': concepto, 'respuesta': respuesta,
            'fuente': fuente, 'localizacion': localizacion, 'apartado': apartado}


def main() -> None:
    cards = [card(i, t) for i, t in enumerate(F)]
    assert len({c['id'] for c in cards}) == len(cards)
    assert len({c['concepto'] for c in cards}) == len(cards)
    assert len({c['respuesta'] for c in cards}) == len(cards)
    out = {'tema': 24, 'lote': 'lote02',
           'epigrafe': 'Intervenciones con himenópteros: enjambre de abejas, enjambrazón, enjambres establecidos, la avispa velutina (vespa velutina). Herramientas para el manejo de enjambres. Equipos de protección individual y desarrollo de la intervención. Marco legal (anexo I de las bases, BOP de Badajoz nº 135, 17/07/2026)',
           'fuentes': dict(PDF) | {k: v[0] for k, v in BOE.items()} | {'RES': RES[0], 'UE': EUR[0]}, 'fichas': cards}
    (ROOT / 'data/tema24/tema24_lote02_fichas.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    meta = {
        'tema': 24,
        'lote': 'lote02',
        'title': 'Tema 24 · lote 2: enjambres, avispa velutina, intervención, EPI y marco legal (MITECO, DOE, BOE, EUR-Lex e INSST)',
        'count': len(cards),
        'source': 'MITECO (Estrategia estatal del avispón asiático y memoria técnica de Vespa spp.), DOE (Orden de 29/04/2021, protocolo extremeño del avispón asiático), BOE (RD 209/2002, Ley 42/2007 y Resolución de 7/11/2024 sobre la apicultura), EUR-Lex (Reglamento de Ejecución (UE) 2016/1141) e INSST (Guía técnica de agentes biológicos, 2024); fichas literales',
    }
    ts = ('/** Tema 24 · Intervenciones con himenópteros, lote 2. Fichas literales del MITECO (Estrategia estatal del avispón\n'
          ' * asiático y memoria técnica de Vespa spp.), del DOE (protocolo extremeño de 2021), del BOE (RD 209/2002, Ley 42/2007 y\n'
          ' * Resolución de 7/11/2024 sobre la apicultura), de EUR-Lex (Reglamento de Ejecución (UE) 2016/1141) y del INSST, cotejadas\n'
          ' * con scripts/verificar-t24-lote02.py (feat/t24-velutina, 08/11/2026). Generado por data/tema24/fichas_tema24_lote02.py:\n'
          ' * no editar a mano. */\n\n'
          'export type Tema24Lote02RecallCard = {\n  id: string;\n  orden: number;\n  concepto: string;\n  respuesta: string;\n'
          '  fuente: string;\n  localizacion: string;\n  apartado: string;\n};\n\n'
          f'export const TEMA24_LOTE02_RECALL_META = {json.dumps(meta, ensure_ascii=False, indent=2)} as const;\n\n'
          f'export const TEMA24_LOTE02_RECALL_CARDS: Tema24Lote02RecallCard[] = {json.dumps(cards, ensure_ascii=False, indent=2)};\n')
    (ROOT / 'src/data/tema24Lote02Recall.ts').write_text(ts, encoding='utf8')
    print(len(cards), 'fichas')


if __name__ == '__main__':
    main()
