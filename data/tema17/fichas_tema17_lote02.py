#!/usr/bin/env python3
"""Fichas literales del Tema 17 «Socorrismo», lote 02 (feat/t17-primeros-auxilios, 08/11/2026).

Genera data/tema17/tema17_lote02_fichas.json y src/data/tema17Lote02Recall.ts. Cada respuesta es un fragmento LITERAL y
seguido de la(s) página(s) citada(s) de un PDF oficial del INSST (copias en data/fuentes/INSST-NTP<n>/ con SHA-256):
  - NTP 524 «Primeros auxilios: quemaduras» (1999)
  - NTP 469 «Primeros auxilios: hemorragias y shock» (1997)
  - NTP 546 «Primeros auxilios: fracturas, luxaciones y esguinces» (2000)
  - NTP 568 «Primeros auxilios: contusiones y heridas» (2000)
Quedan fuera la reanimación cardiopulmonar y el soporte vital básico (RCP fuera del plan Pro).
Las NTP son guías de buenas prácticas (no obligatorias) y su fecha de edición consta en cada ficha.
Cotejo: python3 scripts/verificar-t17-lote02.py [--online].

Uso: python3 data/tema17/fichas_tema17_lote02.py
"""
from __future__ import annotations

import hashlib
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]

NTP = {
    '524': ('NTP 524', 'Primeros auxilios: quemaduras', '1999'),
    '469': ('NTP 469', 'Primeros auxilios: hemorragias y shock', '1997'),
    '546': ('NTP 546', 'Primeros auxilios: fracturas, luxaciones y esguinces', '2000'),
    '568': ('NTP 568', 'Primeros auxilios: contusiones y heridas', '2000'),
}


def _m(k: str) -> dict:
    return json.loads((ROOT / f'data/fuentes/INSST-NTP{k}/meta.json').read_text(encoding='utf8'))


A_Q1 = 'Quemaduras: concepto, piel, profundidad y extensión'
A_Q2 = 'Quemaduras: gravedad y actuación general'
A_Q3 = 'Quemaduras: por fuego, químicas y eléctricas'
A_H1 = 'Hemorragias: sistema circulatorio, concepto y clasificación'
A_H2 = 'Hemorragias exteriorizadas'
A_H3 = 'Hemorragias externas: compresión directa, compresión arterial y torniquete'
A_H4 = 'Hemorragias internas y shock'
A_F1 = 'Aparato osteomuscular y traumatismos'
A_F2 = 'Fracturas: signos, actuación e inmovilización'
A_F3 = 'Traumatismo craneoencefálico y lesión de columna'
A_F4 = 'Luxaciones y esguinces'
A_C1 = 'Contusiones'
A_C2 = 'Heridas: clasificación, heridas leves y prevención del tétanos'
A_C3 = 'Heridas graves y de especial gravedad'

# (ntp, páginas, apartado de la ficha, localización (sección de la NTP), pregunta, respuesta literal)
F: list[tuple] = []


def a(ntp, pag, apartado, sec, q, r):
    F.append((ntp, pag, apartado, sec, q, r))


# ---------------------------------------------------------------- NTP 524 quemaduras
Q = 'Según la NTP 524 del INSST, '
a('524', (1,), A_Q1, 'introducción', Q + '¿qué es una quemadura?', 'La quemadura es el resultado del contacto de los tejidos del organismo con el calor.')
a('524', (1,), A_Q1, 'introducción', Q + '¿cuáles son las causas principales de las quemaduras?', 'Suele ser de origen accidental, doméstico o laboral, y las causas principales son el fuego, los líquidos hirviendo o en llamas, los sólidos incandescentes, los productos químicos, las radiaciones y la electricidad.')
a('524', (1,), A_Q1, 'introducción', Q + '¿hasta qué temperatura tolera el cuerpo humano el calor y qué ocurre por encima?', 'El cuerpo humano tolera temperaturas de hasta 40ºC; por encima se produce una desnaturalización de las proteínas y se altera la capacidad de reparación celular.')
a('524', (1,), A_Q1, 'introducción', Q + '¿de qué capas se compone esencialmente la piel?', 'Es una estructura especializada, compuesta esencialmente por dos capas: la epidermis (la más externa) y la dermis.')
a('524', (1,), A_Q1, 'introducción', Q + '¿qué hay en la dermis y cuánto más gruesa es que la epidermis?', 'La dermis, que es unas 20-30 veces más gruesa que la epidermis alberga en su seno los vasos sanguíneos y linfáticos y ciertas estructuras nerviosas.')
a('524', (1,), A_Q1, 'introducción', Q + '¿qué conlleva la destrucción del estrato más profundo de la dermis?', 'La destrucción del estrato más profundo de la dermis conlleva la pérdida de la capacidad de regeneración de la misma, necesitándose de un injerto para cicatrizar la zona.')
a('524', (1,), A_Q1, 'introducción', Q + '¿cuál es el órgano más extenso del organismo?', 'La piel es el órgano más extenso de nuestro organismo.')
a('524', (2,), A_Q1, 'clasificación, según profundidad', Q + '¿cómo se clasifican las quemaduras cutáneas?', 'Las quemaduras cutáneas se pueden clasificar en función de la profundidad y la extensión de las mismas')
a('524', (2,), A_Q1, 'clasificación, según profundidad', Q + '¿qué es una quemadura de 1er grado y cómo se denomina la lesión?', 'De grosor parcial. Destruye solamente la capa superficial de la piel, la epidermis, produciendo un enrojecimiento de la zona lesionada. A esta lesión se le denomina ERITEMA.')
a('524', (2,), A_Q1, 'clasificación, según profundidad', Q + '¿qué destruye una quemadura de 2º grado y cómo se llaman las ampollas?', 'Destruye la epidermis y un espesor variable de la dermis. Se produce una inflamación del tejido o formación de ampollas llamadas FLICTENAS.')
a('524', (2,), A_Q1, 'clasificación, según profundidad', Q + '¿cómo es una quemadura de 3er grado?', 'Llamada de grosor total. Afecta a todas las capas de la piel incluyendo la dermis profunda. Es una lesión de aspecto de cuero seco, blanca o chamuscada.')
a('524', (2,), A_Q1, 'clasificación, según profundidad', Q + '¿por qué no hay dolor en la quemadura de 3er grado y cómo se denomina técnicamente?', 'No hay dolor debido a la destrucción de las terminaciones nerviosas. Técnicamente se le denomina ESCARA.')
a('524', (2,), A_Q1, 'clasificación, según extensión', Q + 'en quemaduras poco extensas, ¿qué porcentaje de la superficie corporal total corresponde a la palma de la mano del accidentado?', 'la palma de la mano del accidentado corresponde a un 1% de la superficie corporal total')
a('524', (2,), A_Q1, 'clasificación, según extensión', Q + '¿cómo se aplica la «Regla de los 9» de Wallace?', 'Para ello se divide la superficie corporal del adulto en 11 áreas, siendo cada parte el 9% o un múltiplo de 9.')
a('524', (2,), A_Q1, 'clasificación, según extensión', Q + 'en la Regla de los 9, ¿qué porcentaje corresponde a cabeza y cuello?', 'Cabeza y cuello son un 9%.')
a('524', (2,), A_Q1, 'clasificación, según extensión', Q + 'en la Regla de los 9, ¿qué porcentaje corresponde a cada extremidad superior?', 'Cada extremidad superior: 9% (7% el brazo y 2% la mano).')
a('524', (2,), A_Q1, 'clasificación, según extensión', Q + 'en la Regla de los 9, ¿qué porcentaje corresponde a cada extremidad inferior?', 'Cada extremidad inferior: 18% (9% el muslo, 7% la pantorrilla y 2% el pie).')
a('524', (2,), A_Q1, 'clasificación, según extensión', Q + 'en la Regla de los 9, ¿qué porcentaje corresponde a la cara anterior del tórax y abdomen?', 'Cara anterior del tórax y abdomen: 18%.')
a('524', (2,), A_Q1, 'clasificación, según extensión', Q + 'en la Regla de los 9, ¿qué porcentaje corresponde a la espalda y las nalgas?', 'Espalda y nalgas: 18%.')
a('524', (2,), A_Q1, 'clasificación, según extensión', Q + 'en la Regla de los 9, ¿qué porcentaje corresponde a los genitales?', 'Genitales: 1%.')
a('524', (2,), A_Q2, 'gravedad', Q + '¿en qué se basa la valoración de la gravedad de una quemadura?', 'La valoración de la gravedad de una quemadura se basará en la extensión de la superficie corporal quemada y el grado de profundidad de la misma.')
a('524', (2,), A_Q2, 'gravedad', Q + '¿qué factores, además de la extensión y la profundidad, influyen en el pronóstico de una quemadura?', 'factores como la edad, el agente causal y ciertas localizaciones, como la cara, los pliegues y los genitales, influyen también de forma considerable en el pronóstico.')
a('524', (2,), A_Q2, 'gravedad', Q + '¿de qué depende la supervivencia de un quemado y de qué el pronóstico de las secuelas?', 'La posibilidad de supervivencia en un quemado está directamente relacionada con la extensión y profundidad de la quemadura mientras que el pronóstico de las secuelas lo está con la localización.')
a('524', (2, 3), A_Q2, 'gravedad', Q + '¿cuándo se considera leve una quemadura?', 'Se considera una quemadura de carácter LEVE cuando la superficie quemada es inferior al 10% y su profundidad no rebasa el 2º grado.')
a('524', (3,), A_Q2, 'gravedad', Q + '¿cuándo se considera grave y cuándo muy grave una quemadura según la superficie quemada?', 'Entre el 10 y el 30% se considera GRAVE, independientemente de si la profundidad es de 2º o 3er grado. Entre el 30 y 50% es MUY GRAVE, y prácticamente mortal cuando supera el 50%.')
a('524', (3,), A_Q2, 'gravedad', Q + '¿qué quemaduras se consideran graves independientemente de su extensión o profundidad?', 'Se consideran graves independientemente de su extensión o profundidad, las quemaduras que afectan a manos, pies, cara, ojos y genitales así como todas las de 2º y 3er grado en niños, ancianos y accidentados con enfermedades previas significativas.')
a('524', (3,), A_Q2, 'norma general', Q + '¿qué es lo primero que se debe hacer ante un quemado?', 'lo primero que se debe hacer, sin olvidar nuestra propia seguridad, es parar el proceso de la quemadura; es decir, ELIMINAR LA CAUSA.')
a('524', (3,), A_Q2, 'norma general', Q + '¿en qué consiste el primer paso de la norma general ante una quemadura?', 'Evacuar al individuo del foco térmico, apagar las llamas, retirar el producto químico del contacto con la piel, … todo ello para disminuir la agresión térmica.')
a('524', (3,), A_Q2, 'norma general', Q + '¿cómo se debe refrescar la zona quemada?', 'Refrescar la zona quemada: Aplicar AGUA en abundancia (20-30 minutos) sobre la superficie quemada evitando enfriar al paciente (riesgo de hipotermia).')
a('524', (3,), A_Q2, 'norma general', Q + '¿qué hay que quitar al refrescar la zona quemada?', 'Quitar ropas, joyas y todo aquello que mantenga el calor.')
a('524', (3,), A_Q2, 'norma general', Q + '¿cómo se debe envolver la lesión de una quemadura?', 'Envolver la lesión con gasas o paños limpios, humedecidos en agua. El vendaje ha de ser flojo.')
a('524', (3,), A_Q2, 'norma general', Q + '¿a dónde y en qué posición se debe evacuar a un quemado?', 'Evacuar a un centro hospitalario con Unidad de Quemados, en posición lateral, para evitar las consecuencias de un vómito (ahogo)')
a('524', (3,), A_Q2, 'norma general', Q + '¿en qué casos se han de vigilar de forma periódica los signos vitales de un quemado?', 'Se han de vigilar de forma periódica los signos vitales sobre todo en casos de electrocución, de quemados con más de un 20% de superficie corporal quemada o con problemas cardíacos previos.')
a('524', (3,), A_Q2, 'qué NO se debe hacer', Q + '¿qué NO se debe aplicar sobre una quemadura?', 'Aplicar pomadas, cremas, pasta dentífrica,… sobre la quemadura. Sólo agua.')
a('524', (3,), A_Q2, 'qué NO se debe hacer', Q + '¿cuándo se debe tapar al quemado con una manta térmica?', 'Enfriar demasiado al paciente, SÓLO la zona quemada. Si aparecen temblores o la zona quemada es superior al 20 % deberemos taparlo con una manta térmica.')
a('524', (3,), A_Q2, 'qué NO se debe hacer', Q + '¿qué NO se debe dar a un quemado por vía oral?', 'Dar agua, alcohol, analgésicos... por vía oral.')
a('524', (3,), A_Q2, 'qué NO se debe hacer', Q + '¿por qué no se deben romper las ampollas de una quemadura?', 'Romper las ampollas, pues el líquido que contienen protege de la posible infección. Al romperlas abriríamos una puerta para la entrada de gérmenes.')
a('524', (4,), A_Q2, 'qué NO se debe hacer', Q + '¿qué NO se debe hacer con la ropa pegada a la piel de un quemado?', 'Despegar la ropa o cualquier otro elemento que esté pegado a la piel.')
a('524', (4,), A_Q2, 'qué NO se debe hacer', Q + 'si hay que ir a pedir ayuda, ¿qué se hace con la víctima quemada?', 'Dejar sola a la víctima. En caso de tener que ir a pedir ayuda, la llevaremos con nosotros, siempre que sus lesiones lo permitan.')
a('524', (4,), A_Q2, 'qué NO se debe hacer', Q + '¿por qué no se debe demorar el transporte de un quemado?', 'Demorar el transporte. En el lugar del accidente no podemos estabilizar clínicamente a la víctima y la posibilidad de que entre en shock aumenta cuanto mayor es la extensión de la superficie quemada.')
a('524', (4,), A_Q3, 'quemadura por fuego', Q + 'en una quemadura por fuego, ¿se deben apagar con agua las llamas que queman a la víctima?', 'En este tipo de quemaduras es importante señalar que las llamas que queman a la víctima no se deben apagar con agua.')
a('524', (4,), A_Q3, 'quemadura por fuego', Q + '¿cómo se apagan las llamas que queman a una víctima y cuándo se aplica agua?', 'Revolcaremos al quemado por el suelo o sofocaremos el fuego con una manta. Una vez apagadas las llamas, sí que aplicaremos agua, a fin de refrigerar las zonas quemadas.')
a('524', (4,), A_Q3, 'quemadura por fuego', Q + '¿qué se puede asociar a las quemaduras cutáneas en la mayoría de los quemados por fuego?', 'La mayoría de los quemados por fuego han sufrido el accidente en un espacio cerrado por lo que, a las quemaduras cutáneas, se les pueden asociar quemaduras respiratorias o intoxicación por la presencia de gases o productos de degradación.')
a('524', (4,), A_Q3, 'quemadura por fuego', Q + '¿qué es lo más frecuente en los quemados por fuego en un espacio cerrado, además de las quemaduras cutáneas?', 'Lo más frecuente son las intoxicaciones por monóxido de carbono y cuadros inflamatorios agudos de la mucosa de las vías aéreas superiores por lesión directa del producto químico o del aire a alta temperatura.')
a('524', (4,), A_Q3, 'quemadura química', Q + '¿cuándo se producen las quemaduras químicas?', 'Se producen cuando la piel entra en contacto con sustancias químicas como ácidos o bases fuertes.')
a('524', (4,), A_Q3, 'quemadura química', Q + '¿de qué depende la gravedad de una quemadura química?', 'La gravedad de la lesión dependerá no tan sólo de las características físico químicas del producto sino también de la duración del contacto y de la cantidad de producto.')
a('524', (4,), A_Q3, 'quemadura química', Q + '¿en qué se basa de entrada el manejo de una quemadura química?', 'El manejo de estas lesiones se basará de entrada en retirar el producto químico de la piel del accidentado.')
a('524', (4,), A_Q3, 'quemadura química', Q + '¿qué hay que retirar durante la ducha en una quemadura química?', 'Durante la ducha se ha de proceder a retirar todos los objetos que estén en contacto directo con la piel: gafas, ropa, zapatos, anillos, pulseras, relojes y otras joyas.')
a('524', (5,), A_Q3, 'quemadura química', Q + '¿qué tratamiento se aplica si el producto químico reacciona con el agua produciendo más calor?', 'Existen productos químicos que reaccionan al contacto con el agua produciendo más calor. Pese a ello, también en estos casos aplicaremos como tratamiento la DUCHA DE AGUA CONTINUA, pues la posible reacción inicial se neutralizaría por la abundancia de agua.')
a('524', (5,), A_Q3, 'quemadura química', Q + '¿qué debe conocer el socorrista sobre las sustancias que requieren tratamientos iniciales distintos?', 'Sólo algunas sustancias requieren de tratamientos iniciales distintos. El socorrista deberá conocer a priori estas excepciones mediante la búsqueda y estudio de las fichas de seguridad química de los productos existentes en la empresa y susceptibles de producir accidentes.')
a('524', (5,), A_Q3, 'quemadura química', Q + '¿cuánto tiempo mínimo deben irrigarse los ojos en una quemadura ocular?', 'En el caso de las quemaduras oculares los ojos deben irrigarse, manteniéndolos abiertos, durante 20 minutos como mínimo.')
a('524', (5,), A_Q3, 'quemadura química', Q + '¿cómo se hace la evacuación de un accidentado con quemadura ocular?', 'La evacuación de estos accidentados se hará continuando dicha irrigación mediante peras de agua o frascos irrigadores.')
a('524', (5,), A_Q3, 'quemaduras eléctricas', Q + '¿dónde puede producir quemaduras cutáneas la electricidad?', 'A nivel local la electricidad puede producir quemaduras cutáneas en los puntos de entrada y salida.')
a('524', (5,), A_Q3, 'quemaduras eléctricas', Q + 'en un accidente eléctrico, ¿cuál es la prioridad y qué significan las siglas P.A.S.?', 'La prioridad, como en todos los accidentes será el P.A.S. (Proteger - Avisar - Socorrer)')
a('524', (5,), A_Q3, 'quemaduras eléctricas', Q + '¿qué se debe hacer primero ante una quemadura eléctrica?', 'Cortar la corriente, en condiciones seguras, no sin antes prever la caída del sujeto.')
a('524', (5,), A_Q3, 'quemaduras eléctricas', Q + '¿qué se pone sobre las quemaduras eléctricas?', 'Poner sobre las quemaduras un apósito limpio y estéril')
a('524', (5,), A_Q3, 'quemaduras eléctricas', Q + '¿cómo se debe evacuar a quien ha sufrido una descarga eléctrica aunque no presente trastornos?', 'Evacuar, bajo vigilancia médica y de forma urgente, al trabajador que haya sufrido una descarga eléctrica, incluso si no presenta trastornos.')
a('524', (5,), A_Q2, 'conclusión', Q + '¿qué son las quemaduras, resumidamente?', 'Como resumen, diremos que las quemaduras son lesiones debidas a la acción del calor sobre la piel.')
a('524', (5, 6), A_Q2, 'conclusión', Q + '¿cuál es la actuación correcta ante una quemadura, en cuatro pasos?', '1. ELIMINAR LA CAUSA. 2. REFRIGERAR CON AGUA. 3. CUBRIR O TAPAR LA ZONA LESIONADA. 4. EVACUAR AL HERIDO A UN CENTRO MEDICO.')

# ---------------------------------------------------------------- NTP 469 hemorragias y shock
Q = 'Según la NTP 469 del INSST, '
a('469', (1,), A_H1, 'introducción y objetivo', Q + '¿por qué debe ser rápida y decidida la actuación del socorrista ante una hemorragia?', 'Las hemorragias son causa de emergencia médica (ver NTP nº 247.89), por lo que la actuación del socorrista debe ser rápida y decidida, de lo contrario la oxigenación de los tejidos se verá reducida o eliminada, produciendo la muerte de los mismos.')
a('469', (1,), A_H1, 'el sistema circulatorio', Q + '¿qué función tiene el sistema circulatorio?', 'El sistema circulatorio tiene la función de transportar los nutrientes y el oxígeno a las células del organismo, también es el responsable de mantener la temperatura interna del cuerpo humano.')
a('469', (1,), A_H1, 'el sistema circulatorio', Q + '¿de qué se compone el sistema circulatorio?', 'Está compuesto por (ver fig. 1) el corazón, los vasos sanguíneos y la sangre.')
a('469', (2,), A_H1, 'el sistema circulatorio', Q + '¿qué es el corazón?', 'El corazón es un músculo que actúa de bomba, impulsando la sangre a través de los vasos sanguíneos.')
a('469', (2,), A_H1, 'el sistema circulatorio', Q + '¿qué son las arterias?', 'Arterias: son los vasos que salen del corazón.')
a('469', (2,), A_H1, 'el sistema circulatorio', Q + '¿qué son las venas?', 'Venas: son los vasos que van hacia el corazón.')
a('469', (2,), A_H1, 'el sistema circulatorio', Q + '¿qué son los capilares?', 'Capilares: son los vasos más pequeños responsables del intercambio gaseoso en tejidos y órganos.')
a('469', (2,), A_H1, 'el sistema circulatorio, cuadro 1', Q + 'en el cuadro 1, ¿cómo circula la sangre en las arterias respecto a la presión?', 'LA SANGRE CIRCULA A MUCHA PRESIÓN.')
a('469', (2,), A_H1, 'el sistema circulatorio, cuadro 1', Q + 'en el cuadro 1, ¿cómo circula la sangre en las venas respecto a la presión?', 'LA SANGRE CIRCULA CON POCA PRESIÓN.')
a('469', (2,), A_H1, 'el sistema circulatorio', Q + '¿qué función tienen los hematíes?', 'hematíes: responsables del transporte de oxígeno.')
a('469', (2,), A_H1, 'el sistema circulatorio', Q + '¿qué función tienen los leucocitos?', 'leucocitos: colaboran en la defensa del organismo contra las infecciones.')
a('469', (2,), A_H1, 'el sistema circulatorio', Q + '¿qué función tienen las plaquetas?', 'plaquetas: favorecen el proceso de coagulación.')
a('469', (2,), A_H1, 'concepto de hemorragia y clasificación', Q + '¿qué es una hemorragia?', 'Denominamos hemorragia a cualquier salida de sangre de sus cauces habituales (los vasos sanguíneos).')
a('469', (2,), A_H1, 'concepto de hemorragia y clasificación', Q + '¿qué dos clasificaciones existen de las hemorragias?', 'Existen dos tipos de clasificaciones, una atendiendo al tipo de vaso que se ha roto, siendo ésta arterial, venosa o capilar y otra atendiendo al destino final de la sangre')
a('469', (2,), A_H1, 'concepto de hemorragia y clasificación', Q + '¿cómo pueden ser las hemorragias según el destino final de la sangre?', 'Atendiendo a este último criterio, las hemorragias pueden ser: externas, internas y exteriorizadas.')
a('469', (2,), A_H1, 'concepto de hemorragia y clasificación', Q + '¿cuál es el objetivo del socorrista ante una hemorragia?', 'El objetivo del socorrista es evitar la pérdida de sangre del accidentado, siempre que ello sea posible.')
a('469', (2,), A_H1, 'concepto de hemorragia y clasificación', Q + '¿qué se hace si es imposible controlar la hemorragia?', 'Existen casos en que siendo imposible controlar la hemorragia, la actuación consistirá en evitar el empeoramiento del estado de salud del lesionado, concretamente ante las hemorragias internas y exteriorizadas.')
a('469', (2,), A_H2, 'hemorragias exteriorizadas', Q + '¿qué son las hemorragias exteriorizadas?', 'Son aquellas hemorragias que siendo internas salen al exterior a través de un orificio natural del cuerpo: oído, nariz, boca, ano y genitales.')
a('469', (2,), A_H2, 'hemorragia de oído', Q + '¿cómo se llaman las hemorragias que salen por el oído?', 'Las hemorragias que salen por el oído se llaman otorragias.')
a('469', (2,), A_H2, 'hemorragia de oído', Q + 'si la hemorragia de oído es abundante tras un golpe en la cabeza, ¿cuál suele ser su origen?', 'Cuando la pérdida de sangre es abundante y previamente ha existido un traumatismo (golpe) en la cabeza, el origen de la hemorragia suele ser la fractura de la base del cráneo.')
a('469', (2,), A_H2, 'hemorragia de oído', Q + '¿por qué la actuación ante una otorragia va encaminada a facilitar la salida de sangre?', 'En este caso la actuación del socorrista va encaminada a facilitar la salida de sangre de la cavidad craneal, pues de lo contrario, la masa encefálica sería desplazada o comprimida por la invasión sanguínea, pudiendo ocasionar lesiones irreversibles en el cerebro.')
a('469', (2,), A_H2, 'hemorragias de nariz', Q + '¿cómo se denominan las hemorragias que salen por la nariz?', 'Las hemorragias que salen por la nariz se denominan epistaxis.')
a('469', (2,), A_H2, 'hemorragias de nariz', Q + '¿cuál puede ser el origen de una epistaxis?', 'El origen de estas hemorragias es diverso, pueden ser producidas por un golpe, por un desgaste de la mucosa nasal o como consecuencia de una patología en la que la hemorragia sería un signo, como por ejemplo en el caso de la hipertensión arterial (HTA).')
a('469', (3,), A_H2, 'hemorragias de nariz', Q + '¿cómo se detiene una hemorragia de nariz y cuánto tiempo se mantiene la presión?', 'Para detener la hemorragia, se debe efectuar una presión directa sobre la ventana nasal sangrante y contra el tabique nasal, presión que se mantendrá durante 5 minutos (de reloj). La cabeza debe inclinarse hacia adelante, para evitar la posible inspiración de coágulos')
a('469', (3,), A_H2, 'hemorragias de la boca', Q + 'cuando la hemorragia se presenta en forma de vómito, ¿cuál puede ser su origen?', 'Cuando la hemorragia se presenta en forma de vómito, puede tener su origen en el pulmón (hemoptisis) o en el estómago (hematemesis).')
a('469', (3,), A_H2, 'hemorragias del ano', Q + '¿cómo se distingue el origen digestivo o rectal de una hemorragia del ano?', 'Son de origen digestivo cuando las heces son de color negro (melenas) y de origen rectal cuando las heces se presentan con sangre normal (rectorragia).')
a('469', (3,), A_H2, 'hemorragias vaginales', Q + '¿qué hemorragia no debe presentar la mujer durante la gestación?', 'Durante el período de gestación, la mujer no debe presentar ningún tipo de hemorragia vaginal (metrorragia).')
a('469', (3,), A_H3, 'hemorragias externas', Q + '¿qué son las hemorragias externas?', 'Son aquellas en las que la sangre sale al exterior a través de una herida.')
a('469', (3,), A_H3, 'hemorragias externas', Q + '¿cuándo se aplica el torniquete?', 'Así, por ejemplo, el torniquete sólo se aplicará en caso de hemorragias en extremidades.')
a('469', (3,), A_H3, 'hemorragias externas', Q + '¿cómo se utilizan los tres métodos para detener una hemorragia externa?', 'A fin de controlar y detener la emergencia (hemorragia), utilizaremos siempre tres métodos, de forma escalonada, utilizando el siguiente en caso de que el anterior no tenga éxito.')
a('469', (3,), A_H3, 'hemorragias externas', Q + '¿cuáles son los tres métodos para detener una hemorragia externa?', 'Estos métodos son (ver algoritmo nº 1) la compresión directa, la compresión arterial y el torniquete.')
a('469', (4,), A_H3, 'compresión directa', Q + 'en la compresión directa, ¿con qué se efectúa la presión?', 'Para ello utilizaremos un apósito (gasas, pañuelo...) lo más limpio posible.')
a('469', (4,), A_H3, 'compresión directa', Q + 'en la compresión directa, ¿cuánto tiempo mínimo se efectúa la presión y a qué altura se eleva la extremidad?', 'Efectuar la presión durante un tiempo mínimo de 10 minutos (de reloj), además de elevar la extremidad afectada a una altura superior a la del corazón del accidentado.')
a('469', (4,), A_H3, 'compresión directa', Q + 'transcurrido el tiempo de compresión directa, ¿se quita el apósito?', 'Transcurrido ese tiempo, se aliviará la presión, pero NUNCA se quitará el apósito.')
a('469', (4,), A_H3, 'compresión directa', Q + '¿cuándo no se puede utilizar la compresión directa?', 'Este método no se puede utilizar en el caso de que la hemorragia la produzca una fractura abierta de un hueso o existan cuerpos enclavados.')
a('469', (4,), A_H3, 'compresión arterial', Q + '¿cuándo se debe utilizar la compresión arterial?', 'Cuando falla la compresión directa, se debe utilizar este segundo método.')
a('469', (4,), A_H3, 'compresión arterial', Q + '¿en qué consiste la compresión arterial?', 'Consiste en encontrar la arteria principal del brazo (A. humeral) o de la pierna (A. femoral) y detener la circulación sanguínea en esa arteria y sus ramificaciones.')
a('469', (5,), A_H3, 'compresión arterial', Q + '¿dónde se comprime la arteria humeral?', 'La arteria humeral tiene su trayecto por debajo del músculo bíceps del brazo, por lo que el socorrista comprimirá esta zona con las yemas de los dedos.')
a('469', (5,), A_H3, 'compresión arterial', Q + '¿dónde y cómo se comprime la arteria femoral?', 'La arteria femoral se comprime a nivel de la ingle o de la cara interna del muslo, para ello utilizaremos el talón de la mano o bien el puño en caso de comprimir en el muslo.')
a('469', (5,), A_H3, 'compresión arterial', Q + '¿hasta cuándo debe mantenerse la compresión arterial?', 'La compresión debe mantenerse hasta la llegada de la ambulancia o el ingreso en urgencias hospitalarias.')
a('469', (5,), A_H3, 'torniquete', Q + '¿qué efectos produce el torniquete en la extremidad?', 'El torniquete produce una detención de TODA la circulación sanguínea en la extremidad, por lo que conlleva la falta de oxigenación de los tejidos y la muerte tisular, formándose toxinas por necrosis y trombos por acumulación plaquetaria.')
a('469', (5,), A_H3, 'torniquete', Q + '¿dónde se coloca el torniquete?', 'En la raíz del miembro afectado.')
a('469', (5,), A_H3, 'torniquete', Q + '¿qué banda se debe utilizar para el torniquete?', 'Utilizar una banda ancha (no cinturones, ni cuerdas).')
a('469', (5,), A_H3, 'torniquete', Q + '¿qué se debe anotar al colocar un torniquete?', 'Anotar la hora de colocación.')
a('469', (5,), A_H3, 'torniquete', Q + '¿qué presión se ejerce con el torniquete?', 'Ejercer presión controlada. La necesaria para detener la hemorragia.')
a('469', (5,), A_H3, 'torniquete', Q + '¿puede el socorrista aflojar el torniquete?', 'NUNCA lo aflojará el socorrista.')
a('469', (5,), A_H4, 'hemorragias internas', Q + '¿cómo se detecta una hemorragia interna?', 'Son aquellas que se producen en el interior del organismo, sin salir al exterior, por lo tanto no se ve, pero sí que se puede detectar porque el paciente presenta signos y síntomas de shock (al igual que el resto de hemorragias).')
a('469', (5, 6), A_H4, 'shock', Q + '¿qué es el shock?', 'Definiremos al shock como el conjunto de signos y síntomas consecuentes a la falta o disminución del aporte sanguíneo a los tejidos, debido a la pérdida de volumen sanguíneo o al aumento de la capacidad de los vasos.')
a('469', (6,), A_H4, 'shock', Q + '¿qué implica el shock si no se actúa con rapidez?', 'Esto implica la falta de oxigenación de los tejidos, por lo que si no se actúa con rapidez puede derivar en la muerte del accidentado.')
a('469', (6,), A_H4, 'shock hipovolémico', Q + '¿qué es el shock hipovolémico y a qué causas se debe?', 'Es el producido por la pérdida de volumen sanguíneo (pérdida de líquido) y se origina a causa de hemorragias, quemaduras (lesiones por calor) o por deshidratación (vómitos y diarreas).')
a('469', (6,), A_H4, 'shock normovolémico', Q + '¿qué es el shock normovolémico?', 'Producido por una detención de la circulación sanguínea (shock cardiogénico) o bien por un aumento de la capacidad de los vasos sanguíneos, lo que origina una pérdida o disminución de la presión necesaria para que la sangre llegue a oxigenar a los tejidos.')
a('469', (6,), A_H4, 'shock normovolémico', Q + '¿qué tipos de shock normovolémico hay y qué produce cada uno?', 'Puede ser de varios tipos: shock séptico, producido por infección (ej. heridas); Shock anafiláctico, producido por alergias (ej. intoxicaciones, picaduras...); Shock neurogénico, producido por el dolor (traumatismos en general).')
a('469', (6,), A_H4, 'shock, signos y síntomas', Q + '¿cómo es el pulso en el shock?', 'Pulso rápido y débil, a excepción del shock medular.')
a('469', (6,), A_H4, 'shock, signos y síntomas', Q + '¿cómo es la respiración en el shock?', 'Respiración rápida y superficial.')
a('469', (6,), A_H4, 'shock, signos y síntomas', Q + '¿cómo es la sudoración en el shock?', 'Sudoración fría y pegajosa, generalmente en manos, pies, cara y pecho.')
a('469', (6,), A_H4, 'shock, signos y síntomas', Q + '¿cómo es la conciencia en el shock?', 'Alteración de la conciencia (no pérdida).')
a('469', (6,), A_H4, 'shock, actuación', Q + '¿qué se debe tratar en primer lugar ante un shock?', 'La actuación debe ir encaminada a tratar en primer lugar la causa que ha producido el shock, evidentemente siempre que ello sea posible, pues hay causas que no podrá tratar el socorrista, como por ejemplo las hemorragias internas.')
a('469', (6,), A_H4, 'shock, actuación', Q + '¿en qué posición se coloca al accidentado en shock?', 'Colocar al accidentado estirado con la cabeza más baja que los pies (posición de trendelenburg) y siempre que sus lesiones lo permitan.')
a('469', (6,), A_H4, 'shock, actuación', Q + '¿qué se hace con la ropa que comprime al accidentado en shock?', 'Aflojar todo aquello que comprima al accidentado, a fin de facilitar la circulación sanguínea.')
a('469', (6,), A_H4, 'shock, actuación', Q + '¿cómo se evita la pérdida de calor corporal en el shock?', 'Evitar la pérdida de calor corporal. Taparlo.')
a('469', (6,), A_H4, 'shock, actuación', Q + '¿cómo se evacua al accidentado en shock?', 'Evacuarlo urgentemente, controlando siempre los signos vitales, ya que la tendencia del shock siempre es a empeorar.')

# ---------------------------------------------------------------- NTP 546 fracturas, luxaciones y esguinces
Q = 'Según la NTP 546 del INSST, '
a('546', (1,), A_F1, 'introducción', Q + '¿por qué está formado el aparato osteomuscular?', 'El aparato osteomuscular está formado por los huesos, las articulaciones y los músculos.')
a('546', (1,), A_F1, 'introducción', Q + '¿cuántas partes tiene el esqueleto y qué es?', 'El conjunto de todos los huesos forma el esqueleto, que se puede dividir en 7 partes')
a('546', (1,), A_F1, 'introducción', Q + '¿qué forma la caja torácica?', 'Caja torácica: esternón y 12 pares de costillas.')
a('546', (1,), A_F1, 'introducción', Q + '¿qué forman las extremidades superiores del esqueleto?', 'Extremidad superior: húmero, cúbito, radio, carpo y falanges.')
a('546', (1,), A_F1, 'introducción', Q + '¿qué forman las extremidades inferiores del esqueleto?', 'Extremidad inferior: fémur, tibia, peroné, tarso y falanges.')
a('546', (1,), A_F1, 'introducción', Q + '¿qué huesos forman la cintura pelviana?', 'Cintura pelviana: íleon, isquion y pubis (hueso coxal).')
a('546', (1,), A_F1, 'introducción', Q + '¿qué huesos forman la cintura escapular?', 'Cintura escapular: clavícula y omóplatos.')
a('546', (1,), A_F1, 'huesos', Q + '¿cómo son los huesos dentro del sistema osteomuscular?', 'Constituidos por un tejido muy duro, son los elementos rígidos y pasivos del sistema.')
a('546', (2,), A_F1, 'articulaciones', Q + '¿qué son las articulaciones?', 'Constituyen las juntas de los distintos huesos, permitiendo el movimiento de un segmento óseo con respecto al contiguo.')
a('546', (2,), A_F1, 'músculos', Q + '¿qué son los músculos dentro del sistema osteomuscular?', 'Son los elementos activos y contráctiles del sistema. El motor de los movimientos.')
a('546', (2,), A_F1, 'tendones', Q + '¿qué función tienen los tendones?', 'A modo de cables, unen los músculos a los huesos transportando la energía producida en el seno del tejido muscular hasta el punto de inserción')
a('546', (3,), A_F1, 'lesiones del sistema osteoarticular', Q + '¿cuáles son los traumatismos directos?', 'Traumatismos directos, los más frecuentes, en los que existe un choque directo contra un cuerpo duro u obstáculo fijo.')
a('546', (3,), A_F1, 'lesiones del sistema osteoarticular', Q + '¿cómo se agrupan las lesiones del sistema osteoarticular?', 'Las lesiones derivadas de los mismos se pueden agrupar en fracturas, luxaciones y esguinces, principalmente')
a('546', (3,), A_F2, 'fracturas', Q + '¿qué es una fractura?', 'Se denomina fractura a la rotura de un hueso o bien a la discontinuidad del tejido óseo (fisura).')
a('546', (3,), A_F2, 'fracturas', Q + '¿por qué carecen de interés para el socorrismo los distintos tipos de fractura?', 'Existen distintos tipos de fractura, pero que carecen de interés desde el punto de vista del socorrismo, pues la sintomatología será común y el diagnóstico diferencial se realizará a través del estudio radiológico.')
a('546', (3,), A_F2, 'fracturas', Q + '¿en qué dos familias se clasifican de forma general las fracturas?', 'No obstante, de forma general, podemos clasificar a las fracturas en dos familias: las abiertas o complicadas, de especial gravedad ya que el hueso roto rasga la piel produciendo heridas y posibles hemorragias; y las cerradas o simples, menos graves, cuando no existe herida')
a('546', (4,), A_F2, 'síntomas y signos', Q + '¿qué síntomas o signos locales hacen sospechar una fractura?', 'dolor intenso que aumenta con la palpación, impotencia funcional, hinchazón y amoratamiento, deformidad más o menos acusada y/o acortamiento de una extremidad, existencia de una herida con fragmentos óseos visibles')
a('546', (4,), A_F2, 'actuación', Q + '¿qué se debe evitar en primer lugar ante una fractura?', 'Evitar movilizaciones (propias y del herido).')
a('546', (4,), A_F2, 'actuación', Q + '¿qué se valora para descartar hemorragias internas ante una fractura?', 'Valorar los pulsos distales (radial o pedio), para descartar la existencia de hemorragias internas.')
a('546', (4,), A_F2, 'actuación', Q + '¿qué se aplica sobre la herida en una fractura abierta?', 'En el caso de una fractura abierta, aplicar sobre la herida apósitos estériles.')
a('546', (4,), A_F2, 'inmovilización', Q + '¿qué complicaciones previene inmovilizar una fractura?', 'Prevenir o minimizar las complicaciones por lesión de estructuras vecinas como pueden ser los músculos, los nervios y los vasos sanguíneos.')
a('546', (4,), A_F2, 'inmovilización', Q + '¿qué hay que quitar antes de inmovilizar por si se produce inflamación?', 'Quitar todo aquello que pueda comprimir cuando se produzca la inflamación (anillos, brazaletes...)')
a('546', (4,), A_F2, 'inmovilización', Q + '¿con qué material se debe inmovilizar una fractura?', 'Inmovilizar con material (férulas) rígido o bien con aquel material que una vez colocado haga la misma función que el rígido (pañuelos triangulares)')
a('546', (4,), A_F2, 'inmovilización', Q + '¿qué se debe hacer con las férulas improvisadas?', 'Almohadillar las férulas que se improvisen (maderas, troncos...).')
a('546', (4,), A_F2, 'inmovilización', Q + '¿qué articulaciones se inmovilizan al inmovilizar una fractura?', 'Inmovilizar una articulación por encima y otra por debajo del punto de fractura.')
a('546', (4,), A_F2, 'inmovilización', Q + '¿en qué posición se inmoviliza una fractura y qué debe quedar visible?', 'Inmovilizar en posición funcional (si se puede) y con los dedos visibles.')
a('546', (4,), A_F2, 'inmovilización', Q + '¿se puede reducir una fractura?', 'Nunca reducir una fractura (no poner el hueso en su sitio).')
a('546', (5,), A_F3, 'fractura de cráneo', Q + '¿cómo se produce la fractura de la caja ósea del cráneo?', 'La fractura de la caja ósea se produce por traumatismos de considerable intensidad sobre la cabeza, ocasionando la rotura del hueso y una posible lesión cerebral.')
a('546', (6,), A_F3, 'fractura de cráneo, signos locales', Q + '¿cómo es la salida de líquido cefalorraquídeo en la fractura de cráneo?', 'Salida de líquido céfalo-raquídeo (L.C.R.) por nariz u oído.')
a('546', (6,), A_F3, 'fractura de cráneo, signos locales', Q + '¿dónde puede haber hematoma en una fractura de cráneo?', 'Presencia de hematoma detrás de la oreja o alrededor de los ojos.')
a('546', (6,), A_F3, 'fractura de cráneo, signos locales', Q + '¿qué deformidad puede presentar una fractura de cráneo?', 'Deformidad (hundimiento óseo) o inestabilidad a la palpación.')
a('546', (6,), A_F3, 'fractura de cráneo, signos generales', Q + '¿es necesario que exista fractura de cráneo para que haya lesión cerebral?', 'No es necesario que exista fractura de cráneo para que se presente una lesión cerebral, pues existen traumatismos que sin romper el hueso del cráneo, impactan o afectan al tejido nervioso.')
a('546', (6,), A_F3, 'fractura de cráneo, signos generales', Q + '¿qué es la amnesia retrógrada en una lesión cerebral?', 'La persona puede no ser coherente o incluso repetir continuamente la misma frase (amnesia retrógrada), lo que nos indica la existencia de lesión cerebral.')
a('546', (6,), A_F3, 'fractura de cráneo, signos generales', Q + '¿cómo es el vómito en una lesión cerebral?', 'Posible presencia de vómitos sin náuseas, en escopetazo (como un disparo).')
a('546', (6,), A_F3, 'fractura de cráneo, signos generales', Q + '¿cómo pueden ser las pupilas en una lesión cerebral?', 'Pupilas de los ojos de distinto tamaño, de reacción lenta a la luz o distinta velocidad de reacción.')
a('546', (6,), A_F3, 'fractura de cráneo, actuación', Q + '¿por qué se debe evacuar siempre a un accidentado con traumatismo craneal aunque no existan signos de lesión cerebral?', 'Evacuar siempre, aunque no existan signos de lesión cerebral, pues en este tipo de traumatismos a veces tardan en aparecer los síntomas (intervalo libre).')
a('546', (6,), A_F3, 'lesión de columna vertebral', Q + '¿qué protege la columna vertebral?', 'La columna vertebral es la estructura ósea que protege a la médula espinal')
a('546', (6,), A_F3, 'lesión de columna vertebral', Q + '¿qué tipos de mecanismos de lesión hay en la columna vertebral?', 'Los mecanismos de lesión pueden ser de dos tipos: uno directo, el cual produce la lesión en el punto de impacto y otro indirecto, lesionando a distancia, por fenómenos de hiperflexión.')
a('546', (6,), A_F3, 'lesión de columna vertebral, síntomas', Q + '¿qué síntomas presenta una lesión de columna con lesión medular?', 'Dolor. Hormigueos en extremidades. Pérdida de sensibilidad en extremidades. Parálisis. Alteración de la respiración incluso paro respiratorio. Pérdida del control de esfínteres. Priapismo no doloroso.')
a('546', (6,), A_F3, 'lesión de columna vertebral, síntomas', Q + '¿qué síntomas presenta una lesión de columna sin lesión medular?', 'Dolor a la compresión local y palpación. Heridas a nivel del raquis Sensibilidad y movilidad conservadas. Sintomatología típica de todas las fracturas.')
a('546', (7,), A_F3, 'lesión de columna vertebral, actuación', Q + '¿cuál es la prioridad de actuación en una lesión de columna?', 'Evitar movimientos de flexo-extensión.')
a('546', (7,), A_F3, 'lesión de columna vertebral, actuación', Q + '¿qué hay que respetar si es necesario mover al accidentado con lesión de columna?', 'Si hay que mover, respetar siempre el bloque de cabeza-cuello-cuerpo.')
a('546', (7,), A_F3, 'lesión de columna vertebral, actuación', Q + '¿en qué consiste el socorro en una lesión de columna?', 'Socorro: Signos vitales (NO hiperextensión del cuello). Apósito protector, si existe herida. Inmovilización completa (en plano duro). Protección térmica. No girar el cuello en caso de vómito.')
a('546', (7,), A_F3, 'lesión de columna vertebral, actuación', Q + '¿cómo debe ser la evacuación en una lesión de columna?', 'Evacuación: Vehículo adecuado. Camilla de tijera, plano duro')
a('546', (7,), A_F4, 'luxaciones y esguinces', Q + '¿qué son el esguince y la luxación?', 'Son lesiones articulares, bien de los ligamentos al producirse una distensión debida a un movimiento forzado, esto da lugar al esguince, o bien por la salida de un hueso de su cavidad natural, dando lugar a la luxación.')
a('546', (7,), A_F4, 'luxaciones y esguinces, síntomas', Q + '¿en qué se diferencian los síntomas del esguince y la luxación?', 'Los síntomas comunes a ambas lesiones son el dolor, la hinchazón y el amoratamiento, existiendo en el esguince la movilidad conservada aunque dolorosa, mientras que en la luxación no hay movilidad pudiendo presentar deformidad en la parte afectada.')
a('546', (7,), A_F4, 'luxaciones y esguinces, síntomas', Q + '¿qué debe alertar sobre sufrimiento vascular o nervioso en una luxación?', 'El entumecimiento o la parálisis por debajo de la localización de la luxación debe alertarnos sobre la existencia de sufrimiento vascular o nervioso.')
a('546', (7,), A_F4, 'luxaciones y esguinces, actuación', Q + '¿se debe intentar colocar los huesos en su posición normal en una luxación?', 'NO intentar NUNCA colocar los huesos en su posición normal')

# ---------------------------------------------------------------- NTP 568 contusiones y heridas
Q = 'Según la NTP 568 del INSST, '
a('568', (1,), A_C1, 'contusiones', Q + '¿qué son las contusiones?', 'Son lesiones producidas por un golpe o impacto sobre la piel, sin llegar a romperla, por lo que no produce herida.')
a('568', (1,), A_C1, 'contusiones leves', Q + '¿cómo se reconocen las contusiones leves?', 'Son aquellas en que la afectación es superficial y se reconocen por el enrojecimiento de la zona contusionada o por la aparición del típico «cardenal» (rotura de pequeños vasos sanguíneos).')
a('568', (1,), A_C1, 'contusiones graves', Q + '¿cómo se reconocen las contusiones graves?', 'Se reconocen por la aparición del hematoma o colección líquida de sangre (en forma de relieve), producida por la rotura de vasos sanguíneos de mayor calibre que el capilar.')
a('568', (1,), A_C1, 'contusiones graves', Q + '¿qué puede afectar una contusión grave?', 'En las contusiones graves la afectación del tejido subyacente puede afectar a músculos, nervios, huesos, etc.')
a('568', (1,), A_C1, 'contusiones, actuación', Q + '¿cuál es la actuación general ante las contusiones?', 'Como norma general cabe destacar que la actuación ante las contusiones va encaminada hacia la aplicación de frío (compresas, hielo...) y reposo de la zona afectada')
a('568', (1,), A_C1, 'contusiones, actuación', Q + '¿qué se debe hacer ante una contusión grave?', 'Ante una contusión grave es importante no vaciar los hematomas y si es preciso, se debe inmovilizar la zona y evacuar al herido, en condiciones idóneas, a un centro hospitalario')
a('568', (2,), A_C1, 'contusiones, actuación', Q + 'ante la duda, ¿qué lesión se sospecha?', 'Es importante reseñar que, ante la duda, siempre se atenderá sospechando la peor lesión.')
a('568', (2,), A_C2, 'heridas', Q + '¿qué es una herida?', 'Se denomina herida a toda discontinuidad de un tejido (generalmente la piel) y debida a un traumatismo.')
a('568', (2,), A_C2, 'heridas', Q + '¿cómo pueden dividirse las heridas?', 'Las heridas pueden dividirse en leves y graves, atendiendo a una serie de factores que hay que tener en cuenta a la hora de la clasificación.')
a('568', (2,), A_C2, 'heridas, factores de gravedad', Q + '¿cuáles son los factores de gravedad de una herida?', 'Extensión de la herida. Profundidad de la herida. Localización de la herida (cara, periorificios, abdomen, tórax...). Suciedad de la herida. Afectación de estructuras. Edad del herido (edades extremas). Estado general de salud del herido. Objeto causante de la herida. Complicaciones de la herida.')
a('568', (2,), A_C2, 'heridas, complicaciones', Q + '¿cuáles son las complicaciones locales de las heridas?', 'Afectación de estructuras (nervios, tendones, huesos, etc.). Infección de la herida. Problemas en la cicatrización.')
a('568', (2,), A_C2, 'heridas, complicaciones', Q + '¿cuáles son las complicaciones generales de las heridas?', 'Hemorragias. Infección generalizada (tétanos). Presencia de shock.')
a('568', (2,), A_C2, 'heridas leves', Q + '¿cuándo se clasifica una herida como leve?', 'Clasificaremos a una herida como leve cuando no reúna «factores de gravedad».')
a('568', (2,), A_C2, 'heridas leves', Q + '¿hacia qué va dirigido el tratamiento de una herida leve?', 'El tratamiento irá dirigido a prevenir la infección')
a('568', (3,), A_C2, 'heridas leves, higiene del socorrista', Q + '¿qué higiene debe tener el socorrista ante una herida leve?', 'Lavarse las manos (agua y jabón). Usar guantes estériles. Uso de material estéril o lo más limpio posible. Es recomendable el material desechable.')
a('568', (3,), A_C2, 'heridas leves, desinfección', Q + '¿cómo se limpia una herida leve?', 'Limpiar la herida con agua y jabón y siempre desde dentro hacia afuera de la herida')
a('568', (3,), A_C2, 'heridas leves, desinfección', Q + '¿qué antiséptico es el más recomendado en las heridas leves?', 'Se pueden utilizar antisépticos no colorantes, el más recomendado es la povidona yodada.')
a('568', (3,), A_C2, 'heridas leves, desinfección', Q + '¿qué se hace con la herida durante la desinfección antes de limpiarla?', 'Dejarla rezumar un poco. Dejarla visible (recortar pelo, cabellos...).')
a('568', (3,), A_C2, 'heridas leves, vendaje', Q + '¿cuándo es conveniente dejar la herida al aire libre?', 'Si el ambiente no es agresivo (no hay riesgo de infección) es conveniente dejar la herida al aire libre, pues así se favorece la cicatrización.')
a('568', (3,), A_C2, 'heridas leves, vendaje', Q + '¿cómo se tapa una herida en caso de sangrado o ambiente contaminante?', 'En caso de sangrado o de ambiente contaminante, lo mejor es taparla con una gasa estéril, fijada con bandas de esparadrapo')
a('568', (4,), A_C2, 'heridas leves, tétanos', Q + '¿qué es el tétanos y cuál es su letalidad?', 'El tétanos es una enfermedad grave poco frecuente pero de alta letalidad (mueren entre un 30-90% de todos los que presentan la enfermedad)')
a('568', (4,), A_C2, 'heridas leves, tétanos', Q + '¿cuándo se debería recomendar la profilaxis tetánica ante una herida?', 'La prevención del tétanos se basa en la vacunación de la población cuya cobertura en la edad adulta es inferior al 20-30% por lo que, ante una herida o quemadura se debería recomendar la posibilidad de una profilaxis tetánica si el accidentado no recuerda si está vacunado o si ha recibido menos de tres dosis o, si la última dosis recibida hace más de 10 años (heridas limpias leves) o más de 5 años (heridas anfractuosas, punzantes y/o contaminadas con polvo, heces, tierra, etc.)')
a('568', (4,), A_C2, 'heridas leves, qué NO hacer', Q + '¿qué NO hay que hacer ante una herida leve?', 'Utilizar algodón. Quitar cuerpos extraños enclavados. Manipular la herida. Utilizar antisépticos de color como la violeta de genciana o el mercurocromo. Utilizar polvos, cremas, pomadas, etc.')
a('568', (4,), A_C3, 'heridas graves', Q + '¿qué son las heridas graves?', 'Son aquellas que reúnen uno o más factores de gravedad.')
a('568', (4,), A_C3, 'heridas graves', Q + '¿qué debe hacer el socorrista ante una herida grave y por qué?', 'Este tipo de heridas suelen llevar una patología asociada más grave que la propia herida, por ello el socorrista sólo debe realizar la primera atención para que posteriormente sea tratada en un Centro Asistencial.')
a('568', (4,), A_C3, 'heridas graves, actuación', Q + '¿cuál es la actuación del socorrista ante una herida grave?', '1. Evaluación Primaria (control de signos vitales). 2. Evaluación Secundaria (coartación de las hemorragias, inmovilización de fracturas, etc ... ). 3. Cubrir la herida con material estéril o lo más limpio posible. 4. Evacuar a Centro Hospitalario.')
a('568', (4,), A_C3, 'herida penetrante en el abdomen', Q + '¿qué es una herida penetrante en el abdomen y qué complicaciones tiene?', 'Son aquellas que comunican el interior del abdomen con el exterior, siendo las complicaciones más graves de este tipo de heridas las lesiones viscerales, las hemorragias internas y la infección de la cavidad abdominal (peritonitis).')
a('568', (4,), A_C3, 'herida penetrante en el abdomen', Q + '¿qué no se debe hacer con un objeto clavado ni con las vísceras en una herida penetrante en el abdomen?', '1. No extraer ningún objeto clavado. 2. No reintroducir las vísceras.')
a('568', (4,), A_C3, 'herida penetrante en el abdomen', Q + '¿con qué se tapa una herida penetrante en el abdomen?', 'Tapar la herida con un trozo «grande» de tela limpia humedecida. NO utilizar gasas pequeñas, pues se pueden introducir en el abdomen.')
a('568', (4,), A_C3, 'herida penetrante en el abdomen', Q + '¿en qué posición se traslada a un herido con herida penetrante en el abdomen?', 'Trasladarlo urgentemente en posición de decúbito supino con las piernas flexionadas')
a('568', (5,), A_C3, 'herida perforante en el tórax', Q + '¿qué puede producir una herida perforante en el tórax?', 'Este tipo de heridas pueden producir el colapso pulmonar, debido a la entrada de aire ambiental en la cavidad torácica con la inspiración y a la salida de aire de la cavidad pleural con la espiración')
a('568', (5,), A_C3, 'herida perforante en el tórax', Q + '¿qué síntoma da la entrada y salida del aire por una herida perforante en el tórax?', 'La herida puede presentar «silbido» por la entrada y salida del aire a través de ella.')
a('568', (5,), A_C3, 'herida perforante en el tórax', Q + '¿con qué se tapa rápidamente una herida perforante en el tórax?', 'Tapar rápidamente la herida con algún material que no transpire (ej: el plástico de la bolsa de las gasas), a fin de evitar el colapso pulmonar.')
a('568', (5,), A_C3, 'herida perforante en el tórax', Q + '¿en qué posición se traslada a un herido con herida perforante en el tórax?', 'Trasladar urgentemente a Centro Hospitalario en posición de semi-incorporado y ladeado hacia el pulmón lesionado')
a('568', (5,), A_C3, 'herida perforante en el tórax', Q + '¿se puede sacar un objeto enclavado en una herida perforante en el tórax?', 'No sacar ningún objeto enclavado.')


def card(i: int, t: tuple) -> dict:
    ntp, pag, apartado, sec, q, r = t
    corto, titulo, anio = NTP[ntp]
    m = _m(ntp)
    pg = f'pág. {pag[0]}' if len(pag) == 1 else f'págs. {pag[0]}-{pag[-1]}'
    localizacion = f'INSST, {corto} «{titulo}» ({anio}), {sec}, {pg}'
    fuente = (f'{localizacion}. INSST-NTP{ntp} (PDF oficial, sha256 {m["sha256_pdf"][:8]}…): {m["url"]}#page={pag[0]}')
    h = hashlib.sha256(f'T17L2|{q}|{r}'.encode('utf8')).hexdigest()[:8].upper()
    return {'id': f'CPEI-T17-OF-{h}', 'orden': (i + 1) * 10, 'concepto': q, 'respuesta': r,
            'fuente': fuente, 'localizacion': localizacion, 'apartado': apartado}


TITLE = 'Tema 17 · lote 2: primeros auxilios (quemaduras, hemorragias y shock, fracturas, luxaciones, contusiones y heridas; NTP 469, 524, 546 y 568 del INSST)'
SOURCE = ('INSST, Notas Técnicas de Prevención NTP 524 (quemaduras), NTP 469 (hemorragias y shock), NTP 546 (fracturas, luxaciones y '
          'esguinces) y NTP 568 (contusiones y heridas); guías de buenas prácticas de 1997 a 2000; fichas literales')


def main() -> None:
    cards = [card(i, t) for i, t in enumerate(F)]
    assert len({c['id'] for c in cards}) == len(cards)
    assert len({c['concepto'] for c in cards}) == len(cards)
    assert len({c['respuesta'] for c in cards}) == len(cards), [r for r in {c['respuesta'] for c in cards}]
    out = {'tema': 17, 'lote': 'lote02',
           'epigrafe': 'Socorrismo: Definición. Normas generales de actuación ante un accidente. Anatomía y fisiología humana: Sistemas respiratorios, cardiocirculatorio y locomotor. Soporte vital básico. Atención inicial. Reanimación cardio pulmonar. Heridas y hemorragias: clasificación y comportamiento. Quemaduras: clasificación, manejo y complicaciones. Fracturas y luxaciones: clasificación, manejo. Traumatismo craneal, traumatismo de columna, politraumatizado. Atención inicial ante emergencias neurológicas, psiquiátricas-gestacionales y cuidados al neonato.',
           'fuentes': {f'INSST-NTP{k}': _m(k)['sha256_pdf'] for k in NTP}, 'fichas': cards}
    (ROOT / 'data/tema17/tema17_lote02_fichas.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    meta = {'tema': 17, 'lote': 'lote02', 'title': TITLE, 'count': len(cards), 'source': SOURCE}
    ts = ('/** Tema 17 · Socorrismo, lote 2. Fichas literales de cuatro NTP del INSST sobre primeros auxilios (NTP 524 quemaduras,\n'
          ' * NTP 469 hemorragias y shock, NTP 546 fracturas, luxaciones y esguinces, NTP 568 contusiones y heridas), cotejadas con\n'
          ' * scripts/verificar-t17-lote02.py (feat/t17-primeros-auxilios, 08/11/2026). Sin RCP ni soporte vital básico.\n'
          ' * Generado por data/tema17/fichas_tema17_lote02.py: no editar a mano. */\n\n'
          'export type Tema17Lote02RecallCard = {\n  id: string;\n  orden: number;\n  concepto: string;\n  respuesta: string;\n'
          '  fuente: string;\n  localizacion: string;\n  apartado: string;\n};\n\n'
          f'export const TEMA17_LOTE02_RECALL_META = {json.dumps(meta, ensure_ascii=False, indent=2)} as const;\n\n'
          f'export const TEMA17_LOTE02_RECALL_CARDS: Tema17Lote02RecallCard[] = {json.dumps(cards, ensure_ascii=False, indent=2)};\n')
    (ROOT / 'src/data/tema17Lote02Recall.ts').write_text(ts, encoding='utf8')
    print(len(cards), 'fichas')


if __name__ == '__main__':
    main()
