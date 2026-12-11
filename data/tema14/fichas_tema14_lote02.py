#!/usr/bin/env python3
"""Fichas literales del Tema 14 «Vehículos contra incendios y de servicios auxiliares», lote 02 (feat/t14-prioritarios,
08/11/2026).

Genera data/tema14/tema14_lote02_fichas.json y src/data/tema14Lote02Recall.ts. Cada respuesta es un fragmento LITERAL y
seguido del bloque citado (artículo, anexo o apartado) del texto consolidado VIGENTE del BOE, descargado con
scripts/fuente_boe.py en data/fuentes/<ID>/bloques.json:
  - BOE-A-2015-11722  RDL 6/2015, texto refundido de la Ley sobre Tráfico, Circulación de Vehículos a Motor y Seguridad Vial
  - BOE-A-2003-23514  RD 1428/2003, Reglamento General de Circulación (con el RD 518/2026, en vigor desde el 01/10/2026)
  - BOE-A-1999-1826   RD 2822/1998, Reglamento General de Vehículos (anexos II y XI)
  - BOE-A-2021-4194   RD 159/2021, servicios de auxilio en las vías públicas
  - BOE-A-2009-9481   RD 818/2009, Reglamento General de Conductores
Nunca se toma texto de las notas «Redacción anterior» ni de las notas de modificación del BOE.
Cotejo: python3 scripts/verificar-t14-lote02.py [--online].

Uso: python3 data/tema14/fichas_tema14_lote02.py
"""
from __future__ import annotations

import hashlib
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]


def _m(fid: str) -> dict:
    return json.loads((ROOT / f'data/fuentes/{fid}/meta.json').read_text(encoding='utf8'))


def _act(fid: str) -> str:
    f = _m(fid)['fecha_actualizacion_boe']
    return f'{f[6:8]}/{f[4:6]}/{f[0:4]}'


BOE = {
    'LSV': ('BOE-A-2015-11722', 'RDL 6/2015, texto refundido de la Ley sobre Tráfico, Circulación de Vehículos a Motor y Seguridad Vial'),
    'RGC': ('BOE-A-2003-23514', 'RD 1428/2003, Reglamento General de Circulación'),
    'RGV': ('BOE-A-1999-1826', 'RD 2822/1998, Reglamento General de Vehículos'),
    'AUX': ('BOE-A-2021-4194', 'RD 159/2021, de 16 de marzo, servicios de auxilio en las vías públicas'),
    'RGCO': ('BOE-A-2009-9481', 'RD 818/2009, Reglamento General de Conductores'),
}

A_PRI = 'Vehículos prioritarios: régimen especial y facultades'
A_DEM = 'Comportamiento de los demás usuarios ante los vehículos prioritarios'
A_CIR = 'Normas de circulación que afectan a los vehículos de urgencia'
A_SEN = 'Señales en los vehículos (V-1, V-2, V-16, V-24 y otras)'
A_AUX = 'Servicios de auxilio en vías públicas'
A_TER = 'Terminología: vehículos, masas y dimensiones'
A_PER = 'Permiso de conducción: clases, requisitos y vigencia'

LSV = 'Según la Ley sobre Tráfico (RDL 6/2015), '
LSVA = 'Según el anexo I de la Ley sobre Tráfico (RDL 6/2015), '
RGC = 'Según el Reglamento General de Circulación, '
RGV = 'Según el Reglamento General de Vehículos, '
RGVX = 'Según el anexo XI del Reglamento General de Vehículos, '
AUX = 'Según el RD 159/2021 de servicios de auxilio en las vías públicas, '
RGCO = 'Según el Reglamento General de Conductores, '

# (norma, ancla del bloque en boe.es, localización, apartado, pregunta, respuesta literal)
F = [
    # ===================== Vehículos prioritarios: régimen especial y facultades =====================
    ('LSV', 'a27', 'art. 27', A_PRI, LSV + '¿qué otros vehículos, además de los de servicio de urgencia en servicio, tienen preferencia de paso sobre los demás usuarios de la vía?',
     'así como los equipos de mantenimiento de las instalaciones y de la infraestructura de la vía y los vehículos que acudan a realizar un servicio de auxilio en carretera'),
    ('LSV', 'a27', 'art. 27', A_PRI, LSV + '¿qué pueden hacer los vehículos de servicio de urgencia respecto a los límites de velocidad y a las demás normas?',
     'Pueden circular por encima de los límites de velocidad establecidos y están exentos de cumplir otras normas o señales, en los términos que reglamentariamente se determine.'),
    ('LSV', 'dfsegunda', 'disp. final segunda, apdo. 2.i)', A_PRI, LSV + '¿para qué habilita específicamente al Gobierno a modificar el Reglamento General de Vehículos en cuanto a los vehículos prioritarios?',
     'las modificaciones necesarias con el fin de que el color de la señal luminosa de todos los vehículos prioritarios sea azul'),
    ('RGC', 'a67', 'art. 67.2', A_PRI, RGC + '¿qué deben cuidar los conductores de vehículos prioritarios en las intersecciones y semáforos?',
     'cuidarán de no vulnerar la prioridad de paso en las intersecciones de vías o las señales de los semáforos, sin antes adoptar extremadas precauciones, hasta cerciorarse de que no existe riesgo de atropello a peatones y de que los conductores de otros vehículos han detenido su marcha o se disponen a facilitar la suya'),
    ('RGC', 'a67', 'art. 67.3', A_PRI, RGC + '¿qué requiere la instalación de aparatos emisores de luces y señales acústicas especiales en vehículos prioritarios?',
     'requerirá autorización de la Jefatura Provincial de Tráfico correspondiente, de conformidad con lo dispuesto en las normas reguladoras de los vehículos'),
    ('RGC', 'a68', 'art. 68.1', A_PRI, RGC + '¿con qué condición pueden los conductores de vehículos prioritarios dejar de cumplir las normas de los títulos II, III y IV?',
     'a condición de haberse cerciorado de que no ponen en peligro a ningún usuario de la vía'),
    ('RGC', 'a68', 'art. 68.1, párr. 2', A_PRI, RGC + '¿qué maniobras pueden hacer con carácter excepcional los vehículos prioritarios en autopista o autovía en servicio urgente sin comprometer la seguridad de nadie?',
     'dar media vuelta o marcha atrás, circular en sentido contrario al correspondiente a la calzada, siempre que lo hagan por el arcén, o penetrar en la mediana o en los pasos transversales de ésta'),
    ('RGC', 'a70', 'art. 70.1', A_PRI, RGC + '¿cómo debe advertir su situación el conductor de un vehículo no prioritario forzado a efectuar un servicio de urgencia por circunstancias especialmente graves?',
     'utilizando para ello el avisador acústico en forma intermitente y conectando la luz de emergencia, si se dispusiera de ella, o agitando un pañuelo o procedimiento similar'),
    ('RGC', 'a70', 'art. 70.2', A_PRI, RGC + '¿qué normas deben respetar los conductores de vehículos no prioritarios en servicio de urgencia?',
     'deberán respetar las normas de circulación, sobre todo en las intersecciones'),
    ('RGC', 'a70', 'art. 70.3', A_PRI, RGC + '¿qué pueden exigir los agentes al conductor de un vehículo no prioritario en servicio de urgencia?',
     'En cualquier momento, los agentes de la autoridad podrán exigir la justificación de las circunstancias a que se alude en el apartado 1.'),

    # ===================== Comportamiento de los demás usuarios =====================
    ('RGC', 'a69', 'art. 69, párr. 1', A_DEM, RGC + '¿qué deben hacer los demás conductores tan pronto perciban las señales especiales de un vehículo prioritario?',
     'adoptarán las medidas adecuadas, según las circunstancias del momento y lugar, para facilitarles el paso'),
    ('RGC', 'a69', 'art. 69, párr. 2', A_DEM, RGC + '¿qué debe hacer el conductor cuando un vehículo de policía en servicio urgente se sitúa detrás y activa una luz roja hacia adelante intermitente o destellante?',
     'el conductor de este deberá detenerlo con las debidas precauciones en el lado derecho, delante del vehículo policial, en un lugar donde no genere mayores riesgos o molestias para el resto de los usuarios, y permanecerá en su interior'),
    ('RGC', 'a32', 'art. 32.1', A_DEM, RGC + '¿qué deben hacer los vehículos en autopistas y autovías cuando, por una retención, circulen a paso de peatón o se detengan?',
     'deberán orillarse de manera que dejen un espacio libre para permitir el paso ante la aproximación de vehículos prioritarios. Este espacio libre se denominará carril de emergencia.'),
    ('RGC', 'a32', 'art. 32.1, párr. 2', A_DEM, RGC + '¿dónde se forma el carril de emergencia en autopistas y autovías de dos carriles en el mismo sentido?',
     'el carril de emergencia deberá formarse en el centro de la vía, entre esos dos carriles'),
    ('RGC', 'a32', 'art. 32.1, párr. 3', A_DEM, RGC + '¿dónde se forma el carril de emergencia en autopistas y autovías de tres o más carriles en el mismo sentido?',
     'el carril de emergencia deberá formarse entre el carril situado más a la izquierda y el carril contiguo a él'),
    ('RGC', 'a32', 'art. 32.2', A_DEM, RGC + '¿cómo se circula en autopistas y autovías cuando la nieve dificulta la circulación y qué carriles quedan para emergencias y quitanieves?',
     'estará prohibido adelantar y será obligatorio circular por el carril situado más a la derecha, pudiendo utilizar su contiguo en tramos con tres o más carriles por sentido, dejando expeditos para la circulación de vehículos de emergencia y quitanieves el resto de carriles a la izquierda'),
    ('RGC', 'a122', 'art. 122.5', A_DEM, RGC + '¿qué deben hacer los peatones al apercibirse de las señales ópticas o acústicas de los vehículos prioritarios?',
     'los peatones deberán despejar la calzada y permanecer en los refugios o zonas peatonales, si existen, o, en su defecto, alejarse de la zona de circulación de los vehículos'),
    ('RGC', 'a88', 'art. 88.1', A_DEM, RGC + '¿qué deben hacer los vehículos que rebasen a otro inmovilizado en la calzada por un servicio de urgencia o de auxilio?',
     'los vehículos que lo rebasen deben mantener una anchura de seguridad de al menos 1,5 metros aunque para ello hayan de ocupar la parte de la calzada reservada al sentido contrario, y reducir la velocidad en al menos 20 km/h respecto al límite existente en la vía'),
    ('RGC', 'a97', 'art. 97.3, párr. final', A_DEM, RGC + '¿qué debe hacer el conductor en caso de incendio dentro de un túnel para no obstruir a los vehículos de emergencia?',
     'En caso de incendio, el conductor aproximará su vehículo todo lo posible hacia su derecha para no obstruir el paso a los vehículos de emergencia. Apagará el motor y dejará la llave puesta y las puertas abiertas.'),

    # ===================== Normas de circulación que afectan a los vehículos de urgencia =====================
    ('RGC', 'a35', 'art. 35.2.c)', A_CIR, RGC + '¿qué vehículos pueden utilizar los carriles reservados (VAO)?',
     'Los vehículos de policía, extinción de incendios, protección civil y salvamento y asistencia sanitaria en servicio de urgencia, así como los equipos de mantenimiento de las instalaciones y de la infraestructura de la vía, podrán utilizar los carriles reservados.'),
    ('RGC', 'a36', 'art. 36.4.a)', A_CIR, RGC + '¿qué señales deben utilizar los vehículos de urgencia y de auxilio para usar el arcén al acceder a un servicio?',
     'Utilicen las señales V-1, V-2, V-23 y 24, correspondientes, de acuerdo con lo que sea exigible según la normativa específica.'),
    ('RGC', 'a36', 'art. 36.4.b)', A_CIR, RGC + '¿a qué velocidad máxima pueden circular por el arcén esos vehículos para acceder a un servicio y quién queda exceptuado?',
     'No circulen a velocidad superior a 30 km/h, excepto los vehículos prioritarios en servicio de urgencia.'),
    ('RGC', 'a60', 'art. 60.3', A_CIR, RGC + '¿a qué vehículos se permitirá el paso por un tramo de vía en reparación, siempre que sea posible sin peligro ni daño a la obra?',
     'se permitirá el paso por el trozo de vía en reparación a los vehículos de servicios de policía, extinción de incendios, protección civil y salvamento, y de asistencia sanitaria, pública o privada, que circulen en servicio urgente y cuyos conductores lo adviertan mediante el uso de la correspondiente señalización'),
    ('RGC', 'a96', 'art. 96.3', A_CIR, RGC + '¿quiénes pueden penetrar en un túnel o paso inferior aunque el semáforo de la boca no permita el paso?',
     'con excepción de los equipos de los servicios de urgencia, asistencia mecánica y conservación de carreteras'),
    ('RGC', 'a119', 'art. 119.2', A_CIR, RGC + '¿en qué vías están exentos del cinturón de seguridad los conductores y pasajeros de vehículos en servicios de urgencia?',
     'La exención alcanzará igualmente cuando circulen en poblado, pero en ningún caso cuando lo hagan por autopistas, autovías o carreteras convencionales, a los conductores y pasajeros de los vehículos en servicios de urgencia.'),
    ('RGC', 'a20', 'art. 20, párr. 2', A_CIR, RGC + '¿qué tasa de alcohol no pueden superar los conductores de vehículos de servicio de urgencia o de mercancías de más de 3.500 kg de MMA?',
     'los conductores no podrán hacerlo con una tasa de alcohol en sangre superior a 0,3 gramos por litro, o de alcohol en aire espirado superior a 0,15 miligramos por litro'),
    ('RGC', 'a125', 'art. 125.2', A_CIR, RGC + '¿cuándo pueden transitar a pie por autopistas y autovías los ocupantes o trabajadores de los vehículos de servicios de urgencia?',
     'podrán transitar por las autopistas y autovías siempre que sea estrictamente indispensable para la prestación del correspondiente servicio y adoptando las medidas oportunas para no comprometer ni su seguridad ni la del resto de los usuarios'),

    # ===================== Señales en los vehículos =====================
    ('RGC', 'a173', 'art. 173.1', A_SEN, RGC + '¿para qué están destinadas las señales en los vehículos?',
     'están destinadas a dar a conocer a los usuarios de la vía determinadas circunstancias o características del vehículo en que están colocadas, del servicio que presta, de la carga que transporta o de su propio conductor'),
    ('RGC', 'a173', 'art. 173.2, V-3', A_SEN, RGC + '¿qué señaliza la señal V-3 «Vehículo de policía»?',
     'Señaliza un vehículo de esta clase en servicio no urgente.'),
    ('RGC', 'a173', 'art. 173.2, V-5', A_SEN, RGC + '¿qué indica la señal V-5 «Vehículo lento»?',
     'Indica que se trata de un vehículo de motor, o conjunto de vehículos, que, por construcción, no puede sobrepasar la velocidad de 40 kilómetros por hora.'),
    ('RGC', 'a173', 'art. 173.2, V-16', A_SEN, RGC + '¿qué indica la señal V-16 «Dispositivo de preseñalización de peligro»?',
     'Indica que el vehículo ha quedado inmovilizado en la calzada o que su cargamento se encuentra caído sobre ella.'),
    ('RGC', 'a173', 'art. 173.2, V-23', A_SEN, RGC + '¿cómo está constituida la señal V-23 «Distintivo de vehículos de transporte de mercancías»?',
     'Estará constituida por marcas reflectantes utilizadas para incrementar la visibilidad y el reconocimiento de camiones y vehículos largos y pesados y sus remolques.'),
    ('RGC', 'a113', 'art. 113', A_SEN, RGC + '¿qué conductores advierten su presencia mediante la señal luminosa V-2?',
     'los conductores de vehículos destinados a obras o servicios y los de tractores y maquinaria agrícola y demás vehículos, transportes especiales o vehículos destinados al servicio de auxilio en vías públicas'),
    ('RGC', 'a71', 'art. 71.2.a)', A_SEN, RGC + '¿cuándo utilizan la señal V-2 durante los trabajos los vehículos destinados a remolcar accidentados, averiados o mal estacionados?',
     'Cuando interrumpan u obstaculicen la circulación, únicamente para indicar su situación a los demás usuarios, si se trata de vehículos específicamente destinados a remolcar a los accidentados, averiados o mal estacionados.'),
    ('RGC', 'a71', 'art. 71.3', A_SEN, RGC + '¿cuándo deben utilizar la señal luminosa V-2 durante la circulación los vehículos especiales o en régimen de transporte especial?',
     'deberán utilizar la referida señal luminosa tanto de día como de noche, siempre que circulen por vías de uso público a una velocidad que no supere los 40 km/h'),
    ('RGC', 'a71', 'art. 71.3', A_SEN, RGC + '¿qué luces deben usarse en caso de avería de la señal luminosa V-2?',
     'En caso de avería de esta señal, deberá utilizarse la luz de cruce junto con las luces indicadoras de dirección con señal de emergencia.'),
    ('RGV', 'v-1', 'anexo XI, V-1, apdo. 3', A_SEN, RGVX + '¿dónde se instala el dispositivo luminoso de la señal V-1?',
     'Este dispositivo se instalará en la parte delantera del plano superior del vehículo, por encima de la luz más alta, o a lo largo del perímetro de la zona más alta de la parte delantera y trasera del vehículo.'),
    ('RGV', 'v-2', 'anexo XI, V-2, apdo. 1', A_SEN, RGVX + '¿qué indica la utilización de la señal V-2 «Vehículo-obstáculo en la vía»?',
     'indica la posición en la vía o en sus inmediaciones de un vehículo que desempeña un servicio, actividad u operación de trabajo, en situación de parada o estacionamiento, o a una velocidad que no supere los 40 kilómetros por hora'),
    ('RGV', 'v-2', 'anexo XI, V-2, apdo. 3', A_SEN, RGVX + '¿de qué color es la señal luminosa V-2 y desde qué distancia debe ser visible?',
     'de color amarillo auto, homologadas conforme al Reglamento CEPE/ONU número 65. Deberá ser visible en todas las direcciones, desde una distancia de 100 metros.'),
    ('RGV', 'v-2', 'anexo XI, V-2, apdo. 3', A_SEN, RGVX + '¿dónde se instala el dispositivo de la señal V-2?',
     'el dispositivo se instalará por encima de las luces más altas indicadoras del cambio de dirección, y no podrá afectar a la visibilidad del conductor ni a la resistencia de la estructura de protección del vehículo'),
    ('RGV', 'v-2', 'anexo XI, V-2, apdo. 4.b)', A_SEN, RGVX + '¿qué inclinación y anchuras tienen las franjas de esos distintivos retrorreflectantes?',
     'La inclinación de las franjas será de 45º sobre la horizontal; la anchura mínima del distintivo, de 140 mm; y la anchura de las franjas, de 100 mm.'),
    ('RGV', 'v-2', 'anexo XI, V-2, apdo. 6', A_SEN, RGVX + '¿qué superficie deben cubrir los distintivos retrorreflectantes de los vehículos de auxilio en vías públicas?',
     'en un tercio de la superficie disponible frontal, lateral y trasera del vehículo de auxilio, según su configuración, hasta un máximo de 55 centímetros de alto'),
    ('RGV', 'v-16', 'anexo XI, V-16, apdo. 2', A_SEN, RGVX + '¿de qué color es el dispositivo V-16 y dónde se coloca?',
     'Este dispositivo de color amarillo auto se colocará en la parte más alta posible del vehículo inmovilizado garantizado su máxima visibilidad.'),
    ('RGV', 'v-16', 'anexo XI, V-16, apdo. 4', A_SEN, RGVX + '¿cada cuánto envía el dispositivo V-16 la ubicación del vehículo accidentado?',
     'La información sobre la ubicación del vehículo accidentado se enviará cada 100 segundos y dejará de enviarse una vez se haya remitido la información de desactivación.'),
    ('RGV', 'v-24', 'anexo XI, V-24, letra b)', A_SEN, RGVX + '¿qué señal acústica puede llevar opcionalmente el vehículo de servicio de auxilio en vías públicas (V-24)?',
     'Opcionalmente, una señal acústica a través de un aparato emisor de señales acústicas especiales. El sonido y tono de la señal acústica será por defecto tritonal discontinua tipo bip-bip-bip.'),

    # ===================== Servicios de auxilio en vías públicas =====================
    ('AUX', 'a2', 'art. 2.c)', A_AUX, AUX + '¿qué es el «operario de auxilio en vías públicas»?',
     'operario encargado de las tareas de asistencia, recogida y retirada de vehículos inmovilizados en las vías'),
    ('AUX', 'a3', 'art. 3.3', A_AUX, AUX + '¿quedan los servicios de emergencias con medios propios dentro de su ámbito de aplicación?',
     'Las Fuerzas y Cuerpos de Seguridad, las Fuerzas Armadas o servicios de emergencias que dispongan de medios propios para realizar estos servicios de auxilio, quedan excluidos del ámbito de aplicación de lo dispuesto en este real decreto.'),
    ('AUX', 'a4', 'art. 4.4', A_AUX, AUX + '¿en qué dos casos se admite, como excepción, reparar el vehículo en la propia vía?',
     'a) Que tal actuación requiera menos tiempo que la retirada del vehículo de la vía. b) Que sea imprescindible para efectuar la retirada del vehículo inmovilizado.'),
    ('AUX', 'a4', 'art. 4.5', A_AUX, AUX + '¿qué operaciones de auxilio están prohibidas por el lado del tráfico?',
     'Queda prohibido realizar operaciones de auxilio de cualquier tipo que supongan realizar actos en el lado inmediatamente contiguo al flujo de tráfico.'),
    ('AUX', 'a5', 'art. 5.3', A_AUX, AUX + '¿de qué señales del anexo XI del Reglamento General de Vehículos irán provistos todos los vehículos de auxilio?',
     'a) V-2. b) V-23. c) V-24.'),
    ('AUX', 'a6', 'art. 6.a)', A_AUX, AUX + '¿qué preferencia tienen los vehículos de auxilio que desarrollen una operación comunicada a la autoridad de tráfico?',
     'Tendrán preferencia de paso sobre los demás vehículos y otros usuarios de la vía cuando se hallen en servicio de auxilio.'),
    ('AUX', 'a6', 'art. 6.c)', A_AUX, AUX + '¿qué señales usa el vehículo de auxilio en el acceso al escenario y cuáles mientras realiza las tareas de auxilio?',
     'Cuando el vehículo esté en misión de acceso o llegada al escenario hará uso de la señal luminosa y, en su caso, de la acústica. Cuando se encuentre realizando las tareas de auxilio, únicamente hará uso de la señal luminosa.'),
    ('AUX', 'a8', 'art. 8.2', A_AUX, AUX + '¿hasta cuándo deben desistir los operarios de auxilio de realizar cualquier actividad?',
     'Los operarios de auxilio deberán desistir de realizar cualquier actividad hasta que las condiciones no sean totalmente seguras.'),
    ('AUX', 'a8', 'art. 8.4', A_AUX, AUX + '¿por qué vehículo debe realizarse, como regla, la retirada de la vía de un vehículo accidentado o averiado?',
     'solo deberá realizarse por otro específicamente destinado al fin del servicio de auxilio en vía pública e inscrito en el Registro Estatal de Auxilio en Vías Públicas (REAV) del organismo autónomo Jefatura Central de Tráfico'),
    ('RGV', 'iid', 'anexo II, apdo. D, servicio 05', A_AUX, RGV + '¿qué vehículos quedan fuera de la definición de «vehículo de auxilio en vías públicas» (servicio 05)?',
     'Quedan fuera de esta definición los vehículos dedicados a labores de conservación y mantenimiento de la vía, así como los vehículos pertenecientes a Fuerzas y Cuerpos de Seguridad del Estado, de emergencia y de las Fuerzas Armadas.'),

    # ===================== Terminología: vehículos, masas y dimensiones =====================
    ('RGV', 'iid', 'anexo II, apdo. D, servicio 14', A_TER, RGV + 'por el servicio al que se destina (anexo II D), ¿qué es un vehículo de «Bomberos» (código 14)?',
     'vehículo destinado a ser utilizado por los bomberos para la extinción de incendios'),
    ('RGV', 'iic', 'anexo II, apdo. C, clave 46', A_TER, RGV + 'por criterios de utilización (anexo II C), ¿qué es un vehículo de la clave 46 «Bomberos»?',
     'Vehículo destinado al Servicio de los Cuerpos de Bomberos.'),
    ('LSV', 'ani', 'anexo I, punto 25', A_TER, LSVA + '¿qué es un vehículo especial (V.E.)?',
     'Vehículo, autopropulsado o remolcado, concebido y construido para realizar obras o servicios determinados y que, por sus características, está exceptuado de cumplir alguna de las condiciones técnicas reglamentariamente establecidas o sobrepasa permanentemente los límites establecidos en el mismo para masas o dimensiones, así como la maquinaria agrícola y sus remolques.'),
    ('LSV', 'ani', 'anexo I, punto 18', A_TER, LSVA + '¿qué es un camión?',
     'Automóvil con cuatro ruedas o más, concebido y construido para el transporte de mercancías, cuya cabina no está integrada en el resto de la carrocería y con un máximo de nueve plazas, incluido el conductor.'),
    ('LSV', 'ani', 'anexo I, punto 22', A_TER, LSVA + '¿qué es un semirremolque?',
     'Vehículo no autopropulsado diseñado y concebido para ser acoplado a un automóvil, sobre el que reposará parte del mismo, transfiriéndole una parte sustancial de su masa.'),
    ('LSV', 'ani', 'anexo I, punto 21', A_TER, LSVA + '¿qué es un remolque ligero?',
     'Aquél cuya masa máxima autorizada no exceda de 750 kg.'),
    ('LSV', 'ani', 'anexo I, punto 35', A_TER, LSVA + '¿qué es la tara de un vehículo?',
     'Masa del vehículo, con su equipo fijo autorizado, sin personal de servicio, pasajeros ni carga, y con su dotación completa de agua, combustible, lubricante, repuestos, herramientas y accesorios reglamentarios.'),
    ('LSV', 'ani', 'anexo I, punto 36', A_TER, LSVA + '¿qué es la masa en carga?',
     'La masa efectiva del vehículo y de su carga, incluida la masa del personal de servicio y de los pasajeros.'),
    ('LSV', 'ani', 'anexo I, punto 37', A_TER, LSVA + '¿qué es la masa máxima autorizada (M.M.A.)?',
     'La masa máxima para la utilización de un vehículo con carga en circulación por las vías públicas.'),
    ('LSV', 'ani', 'anexo I, punto 49', A_TER, LSVA + '¿qué es la señal de emergencia?',
     'El funcionamiento simultáneo de todas las luces indicadoras de dirección del vehículo para advertir que el vehículo representa temporalmente un peligro para los demás usuarios de la vía.'),
    ('LSV', 'ani', 'anexo I, punto 61', A_TER, LSVA + '¿qué es el arcén?',
     'Franja longitudinal afirmada contigua a la calzada, no destinada al uso de vehículos automóviles, más que en circunstancias excepcionales.'),
    ('RGV', 'A3-3', 'anexo IX, apdo. 3.2.2', A_TER, RGV + '¿qué trayectoria circular deben poder describir todo vehículo de motor y todo conjunto de vehículos?',
     'describir por ambos lados una trayectoria circular completa de 360° dentro de un área definida por dos círculos concéntricos cuyos radios exterior e interior sean respectivamente de 12,50 metros y de 5,30 metros'),

    # ===================== Permiso de conducción =====================
    ('RGCO', 'a4', 'art. 4.2, clase B', A_PER, RGCO + '¿qué automóviles autoriza a conducir el permiso de la clase B (apartado 1)?',
     'Automóviles cuya masa máxima autorizada no exceda de 3.500 kg que estén diseñados y construidos para el transporte de no más de ocho pasajeros además del conductor.'),
    ('RGCO', 'a4', 'art. 4.2, clase C1', A_PER, RGCO + '¿qué vehículos autoriza a conducir el permiso de la clase C1?',
     'Automóviles distintos de los que autoriza a conducir el permiso de las clases D1 o D, cuya masa máxima autorizada exceda de 3.500 kg y no sobrepase los 7.500 kg, diseñados y construidos para el transporte de no más de ocho pasajeros además del conductor. Dichos automóviles podrán llevar enganchado un remolque cuya masa máxima autorizada no exceda de 750 kg.'),
    ('RGCO', 'a4', 'art. 4.2, clase C1 + E', A_PER, RGCO + '¿qué conjuntos autoriza a conducir el permiso de la clase C1 + E (apartado 1)?',
     'Conjuntos de vehículos acoplados compuestos por un vehículo tractor de los que autoriza a conducir el permiso de la clase C1 y un remolque o semirremolque cuya masa máxima autorizada exceda de 750 kg, siempre que la masa máxima autorizada del conjunto así formado no exceda de 12.000 kg'),
    ('RGCO', 'a4', 'art. 4.2, clase C', A_PER, RGCO + '¿qué vehículos autoriza a conducir el permiso de la clase C?',
     'Automóviles distintos de los que autoriza a conducir el permiso de las clases D1 o D, cuya masa máxima autorizada exceda de 3.500 kg que estén diseñados y construidos para el transporte de no más de ocho pasajeros además del conductor.'),
    ('RGCO', 'a4', 'art. 4.2, clases C y C + E (excepciones)', A_PER, RGCO + '¿qué excepción se prevé a la edad mínima de 21 años de los permisos C y C + E?',
     'La edad mínima será de 18 años cumplidos para los titulares del certificado de aptitud profesional (CAP) que lo hayan obtenido realizando la modalidad de cualificación inicial ordinaria.'),
    ('RGCO', 'a4', 'art. 4.2, clase C + E', A_PER, RGCO + '¿qué conjuntos autoriza a conducir el permiso de la clase C + E?',
     'Conjuntos de vehículos acoplados compuestos por un vehículo tractor de los que autoriza a conducir el permiso de la clase C y un remolque o semirremolque cuya masa máxima autorizada exceda de 750 kg, sin perjuicio de las disposiciones que las normas de aprobación de tipo establezcan para estos vehículos.'),
    ('RGCO', 'a5', 'art. 5.1.b)', A_PER, RGCO + '¿a quién puede expedirse el permiso de las clases C1, C, D1 y D?',
     'El permiso de las clases C1, C, D1 y D sólo podrá expedirse a conductores que ya sean titulares de un permiso en vigor de la clase B.'),
    ('RGCO', 'a5', 'art. 5.1.c)', A_PER, RGCO + '¿a quién puede expedirse el permiso de las clases B + E, C1 + E, C + E, D1 + E y D + E?',
     'El permiso de las clases B + E, C1 + E, C + E, D1 + E y D + E sólo podrá expedirse a conductores que ya sean titulares de un permiso en vigor de las clases B, C1, C, D1 o D, respectivamente.'),
    ('RGCO', 'a5', 'art. 5.2.c)', A_PER, RGCO + '¿qué otros permisos implica la obtención del permiso de las clases C y D?',
     'La del permiso de las clases C y D implica la concesión del de las clases C1 y D1, respectivamente.'),
    ('RGCO', 'a5', 'art. 5.2.d)', A_PER, RGCO + '¿qué permiso implica la obtención de los permisos C1 + E, C + E, D1 + E o D + E?',
     'La del permiso de las clases C1 + E, C + E, D1 + E o D + E implica la concesión del de la clase B + E.'),
    ('RGCO', 'a5', 'art. 5.2.e)', A_PER, RGCO + '¿qué permiso implica la obtención del permiso C + E?',
     'La del permiso de la clase C + E implica la concesión del de la clase C1 + E.'),
    ('RGCO', 'a5', 'art. 5.7', A_PER, RGCO + '¿autorizan los permisos B, C1, C o C + E a conducir motocicletas?',
     'El permiso de las clases B, B+E, C1, C1+E, C, C+E, D1, D1+E, D y D+E no autoriza a conducir motocicletas con o sin sidecar.'),
    ('RGCO', 'a5', 'art. 5.8', A_PER, RGCO + '¿qué permiso se requiere para conducir vehículos especiales no agrícolas?',
     'Para conducir vehículos especiales no agrícolas o sus conjuntos cuya velocidad máxima autorizada no exceda de 40 km/h, y su masa máxima autorizada no exceda de 3.500 kg, se requerirá permiso de la clase B. Si excede de cualquiera de estos límites, se requerirá el permiso de conducción que corresponda a su masa máxima autorizada.'),
    ('RGCO', 'a12', 'art. 12.1', A_PER, RGCO + '¿cuál es el período de vigencia del permiso de las clases C1, C1 + E, C y C + E?',
     'tendrá un período de vigencia de cinco años mientras su titular no cumpla los sesenta y cinco años y de tres años a partir de esa edad'),
    ('RGCO', 'a13', 'art. 13.1, párr. 3', A_PER, RGCO + '¿con qué antelación máxima puede solicitarse la prórroga de vigencia del permiso?',
     'La solicitud de prórroga de vigencia del permiso o licencia podrá presentarse con una antelación máxima de tres meses a su fecha de caducidad'),
    ('RGCO', 'a13', 'art. 13.1, párr. 2', A_PER, RGCO + '¿qué implica la prórroga de vigencia de un permiso del grupo 2?',
     'La prórroga de vigencia de un permiso de conducción de las clases correspondientes al grupo 2, según la clasificación establecida en el artículo 45, implicará la de las autorizaciones del grupo 1 de las que sea titular el interesado, por los plazos que a éstas correspondan.'),
    ('RGCO', 'a45', 'art. 45.1.b)', A_PER, RGCO + '¿qué conductores comprende el grupo 2 a efectos de las aptitudes psicofísicas?',
     'Comprende los que sean titulares o soliciten la obtención o prórroga del permiso de conducción de las clases C1, C1 + E, C, C + E, D1, D1 + E, D o D + E.'),
    ('RGCO', 'a74', 'art. 74.1', A_PER, RGCO + '¿para qué colectivos, además de los policiales, pueden impartir las escuelas oficiales de Policía la formación de los permisos A2 y A?',
     'podrán impartir la formación necesaria para la obtención del permiso de conducción de las clases A2 y A, para sus efectivos policiales y, en su caso, para bomberos, agentes forestales u otros colectivos profesionales cuya formación como conductores tuvieran atribuida'),
    ('RGCO', 'anvii', 'anexo VII, apdo. 10', A_PER, RGCO + '¿qué camión debe utilizarse en las pruebas del permiso de la clase C?',
     'camiones de masa máxima autorizada no inferior a 12000 kg con una longitud de al menos 8 metros y una anchura de al menos 2,40 metros'),
    ('RGCO', 'dtprimera', 'disp. transitoria primera, apdo. 2.g)', A_PER, RGCO + '¿a qué permisos actuales equivale el antiguo permiso de la clase C2?',
     'El permiso de la clase C2, a los de las clases C y C + E.'),
    ('RGCO', 'dtprimera', 'disp. transitoria primera, apdo. 2.f)', A_PER, RGCO + '¿a qué permiso equivale el antiguo C1 que autorizaba camiones de más de 7.500 kg y hasta 16.000 kg de MMA?',
     'El permiso de la clase C1 que autoriza a conducir turismos y camiones de masa máxima autorizada superior a 7.500 kg y que no excedan de 16.000 kg, al de la clase C.'),
]


def card(i: int, t: tuple) -> dict:
    src, ref, loc, apartado, concepto, respuesta = t
    boe, nombre = BOE[src]
    localizacion = f'{nombre}, {loc}'
    fuente = f'{localizacion}. {boe}, texto consolidado (últ. actualización publicada el {_act(boe)}): https://www.boe.es/buscar/act.php?id={boe}#{ref}'
    h = hashlib.sha256(f'T14L2|{concepto}|{respuesta}'.encode('utf8')).hexdigest()[:8].upper()
    return {'id': f'CPEI-T14-OF-{h}', 'orden': (i + 1) * 10, 'concepto': concepto, 'respuesta': respuesta,
            'fuente': fuente, 'localizacion': localizacion, 'apartado': apartado}


TITLE = 'Tema 14 · lote 2: vehículos prioritarios, señales V, auxilio en vías, terminología y permisos C1/C/C+E (BOE)'
SOURCE = ('BOE, textos consolidados vigentes: RDL 6/2015 (Ley sobre Tráfico), RD 1428/2003 (Reglamento General de Circulación), '
          'RD 2822/1998 (Reglamento General de Vehículos), RD 159/2021 (auxilio en vías públicas) y RD 818/2009 (Reglamento '
          'General de Conductores); fichas literales')


def main() -> None:
    cards = [card(i, t) for i, t in enumerate(F)]
    assert len({c['id'] for c in cards}) == len(cards)
    assert len({c['concepto'] for c in cards}) == len(cards)
    assert len({c['respuesta'] for c in cards}) == len(cards)
    out = {'tema': 14, 'lote': 'lote02',
           'epigrafe': 'Vehículos contra incendios y de servicios auxiliares. Normativa de aplicación y terminología general. Clasificación y características de los vehículos contra incendios y salvamentos. Vehículos de servicio del CPEI-Badajoz. Instalaciones propias, equipamiento, herramientas y accesorios de vehículos contra incendios y salvamento. Seguridad y prestaciones. Requisitos comunes en los vehículos contra incendios y de servicios auxiliares (anexo I de las bases, BOP de Badajoz nº 135, 17/07/2026)',
           'fuentes': {k: v[0] for k, v in BOE.items()}, 'fichas': cards}
    (ROOT / 'data/tema14/tema14_lote02_fichas.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    meta = {'tema': 14, 'lote': 'lote02', 'title': TITLE, 'count': len(cards), 'source': SOURCE}
    ts = ('/** Tema 14 · Vehículos contra incendios y de servicios auxiliares, lote 2. Fichas literales de los textos consolidados\n'
          ' * vigentes del BOE (Ley sobre Tráfico, Reglamento General de Circulación, Reglamento General de Vehículos, RD 159/2021 y\n'
          ' * Reglamento General de Conductores), cotejadas con scripts/verificar-t14-lote02.py (feat/t14-prioritarios, 08/11/2026).\n'
          ' * Generado por data/tema14/fichas_tema14_lote02.py: no editar a mano. */\n\n'
          'export type Tema14Lote02RecallCard = {\n  id: string;\n  orden: number;\n  concepto: string;\n  respuesta: string;\n'
          '  fuente: string;\n  localizacion: string;\n  apartado: string;\n};\n\n'
          f'export const TEMA14_LOTE02_RECALL_META = {json.dumps(meta, ensure_ascii=False, indent=2)} as const;\n\n'
          f'export const TEMA14_LOTE02_RECALL_CARDS: Tema14Lote02RecallCard[] = {json.dumps(cards, ensure_ascii=False, indent=2)};\n')
    (ROOT / 'src/data/tema14Lote02Recall.ts').write_text(ts, encoding='utf8')
    print(len(cards), 'fichas')


if __name__ == '__main__':
    main()
