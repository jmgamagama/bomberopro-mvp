#!/usr/bin/env python3
"""Fichas literales del Tema 18, lote 02: flashover, backdraft, explosión de humo e inflamabilidad (feat/t18-flashover, 08/11/2026).

Fuente: Manual de incendios (Manual 1) del CEIS Guadalajara y Grupo Tragsa, versión 6 (PDF de 13/10/2015), partes 1
«Teoría del fuego» y 3 «Incendios de interior. Ventilación de incendios», licencia CC BY-NC-SA 4.0 (petición expresa de
José del 08/11/2026; ver docs/PERMISOS_FUENTES.md). Las definiciones de flashover y backdraft del manual citan la NFPA 921
(2008), apdos. 3.3.78 y 3.3.14.

Genera data/tema18/tema18_lote02_fichas.json y src/data/tema18Lote02Recall.ts. Cada respuesta es una frase o un fragmento
LITERAL y seguido de la página citada del PDF (las preguntas son de redacción propia). Cotejo:
python3 scripts/verificar-t18-lote02.py [--online].

Excluido a propósito (ver docs/REVISION_T18_FLASHOVER_2026-11-08.md): la tabla 3 «Rangos de inflamabilidad» de la parte 1
(sin unidades ni condiciones de medida y con un LII del CO, 15,5, que contradice el 12 % que da el propio manual en la
parte 3), las cifras de CO (LII y temperatura de ignición), los puntos «ideal de combustión» y «estequiométrico» y el
«64 veces» de radiación a 500 ºC (no cuadra con la Ley de Stefan-Boltzmann referida a 20 ºC).

Uso: python3 data/tema18/fichas_tema18_lote02.py
"""
from __future__ import annotations

import hashlib
import json
import pathlib
import sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from citas_cortas import cita  # noqa: E402  (fuente ≤ 300 y localización ≤ 200; calidadTemario)

ROOT = pathlib.Path(__file__).resolve().parents[2]

PDF = {
    'P1': ('CEIS-M1-P1', 'CEIS Guadalajara, Manual de incendios, parte 1 «Teoría del fuego» (v6, 2015)'),
    'P3': ('CEIS-M1-P3', 'CEIS Guadalajara, Manual de incendios, parte 3 «Incendios de interior. Ventilación de incendios» (v6, 2015)'),
}

A_DES = 'Inicio, desarrollo y propagación'
A_ILV = 'Incendios limitados por el combustible y por la ventilación'
A_FO = 'Flashover y rollover'
A_FIV = 'Incendio infraventilado y flashover inducido por la ventilación'
A_BD = 'Backdraft'
A_EH = 'Explosión de humo'
A_INF = 'Inflamabilidad de los gases de incendio'
A_LIM = 'Límites y rango de inflamabilidad'

C = 'Según el Manual de incendios del CEIS Guadalajara, '
NFPA = 'Según el Manual de incendios del CEIS Guadalajara (definición tomada de la NFPA 921, 2008), '

# (fuente, página del PDF, apartado del manual, apartado de la ficha, concepto, respuesta literal)
F = [
    # ===================== Parte 3: desarrollo del incendio de interior =====================
    ('P3', 5, 'apdo. 1 «Desarrollo de incendios de interior»', A_DES, C + '¿qué es un incendio de interior?',
     'Un incendio de interior es aquel fuego que se desarrolla fuera de control en un espacio físico limitado, de modo que no existe transferencia libre de calor ni intercambio libre de fluidos (ya sean gases de incendio o aire fresco) hacia el exterior.'),
    ('P3', 5, 'apdo. 1 «Desarrollo de incendios de interior»', A_DES, C + '¿qué distingue a un incendio confinado en cuanto al intercambio de gases con el exterior?',
     'En un incendio confinado, la transferencia de gases con el exterior es nula.'),
    ('P3', 5, 'apdo. 1.1 «Desarrollo genérico de un incendio de interior»', A_DES, C + '¿qué fases muestra el estudio clásico en laboratorio del desarrollo de un incendio de interior?',
     'El estudio clásico en laboratorio del desarrollo de incendio de interior muestra tres fases bien diferenciadas: crecimiento, pleno desarrollo y decaimiento.'),
    ('P3', 5, 'apdo. 1.1 a) «Fase de crecimiento»', A_DES, C + '¿qué es lo característico de la fase de crecimiento en cuanto a la temperatura?',
     'lo característico de esta etapa es un aumento exponencial de la temperatura.'),
    ('P3', 6, 'apdo. 1.1 a) «Fase de crecimiento»', A_DES, C + 'en la fase de crecimiento se forman dos estratos en el recinto; ¿qué es el plano neutro?',
     'La división entre ambos coincide, aproximadamente, con el denominado plano neutro, límite horizontal donde las presiones son idénticas a las exteriores.'),
    ('P3', 6, 'apdo. 1.1 a) «Fase de crecimiento»', A_FO, C + 'cuando el colchón de gases de incendio alcanza su punto de inflamabilidad, ¿qué diferencia un rollover de un flashover?',
     'Esta inflamación puede localizarse en zonas puntuales del colchón de gases, generándose los denominados rollover, o producirse de forma generalizada en todo el recinto, en cuyo caso se hablaría de flashover.'),
    ('P3', 6, 'apdo. 1.1 a) «Fase de crecimiento»', A_FO, C + '¿desembocan todos los incendios de interior en un flashover?',
     'No todos los incendios de interior desembocan en un estado de flashover.'),
    ('P3', 6, 'apdo. 1.1 a) «Fase de crecimiento»', A_FO, C + 'además de la temperatura o del oxígeno insuficientes, ¿qué otra causa puede impedir el flashover relacionada con el límite inferior de inflamabilidad?',
     'En otras ocasiones, simplemente la fracción de combustible (la proporción de combustible disponible) en el colchón de gases es insuficiente para alcanzar el límite inferior de inflamabilidad.'),
    ('P3', 7, 'apdo. 1.1 b) «Fase de pleno desarrollo»', A_DES, C + 'en un incendio confinado en fase de pleno desarrollo, ¿dónde queda el plano neutro?',
     'Sin embargo, en incendios confinados, el plano neutro cae prácticamente hasta el suelo.'),
    ('P3', 7, 'apdo. 1.1 c) «Fase de decaimiento»', A_DES, C + '¿por qué decae un incendio de interior en la fase de decaimiento?',
     'Con el tiempo, el recinto pierde temperatura y el incendio decae, bien porque el combustible se consume, bien porque, ante la falta de ventilación, la potencia del incendio no es suficiente para compensar las pérdidas de calor hacia el entorno.'),

    # ===================== Parte 3: ILC e ILV =====================
    ('P3', 8, 'apdo. 1.2 «Incendios limitados por el combustible (ILC)»', A_ILV, NFPA + '¿qué es un incendio limitado por el combustible (ILC)?',
     'Incendio limitado por el combustible es aquél en el que la emisión de calor y su crecimiento están limitados por características del combustible (cantidad y distribución), habiendo una proporción adecuada de aire para la combustión.'),
    ('P3', 8, 'apdo. 1.3 «Incendios limitados por la ventilación (ILV)»', A_ILV, C + '¿qué es un incendio limitado por la ventilación (ILV)?',
     'Incendio limitado por la ventilación es aquél en el que su crecimiento y potencia queda limitado por la cantidad de oxígeno disponible.'),
    ('P3', 9, 'apdo. 1.4 «Diferencias entre ILC e ILV»', A_ILV, C + '¿qué le ocurre a la concentración de oxígeno en la transición de ILC a ILV?',
     'En la transición de ILC a ILV, la concentración de oxígeno cae rápidamente.'),
    ('P3', 9, 'apdo. 1.4 «Diferencias entre ILC e ILV»', A_INF, C + 'en los recintos con ILV llenos de gases de incendio a alta temperatura, ¿por qué esos gases suelen estar fuera de su punto de inflamabilidad?',
     'En la mayoría de los casos, estos gases se encuentran fuera de su punto de inflamabilidad, no porque no exista temperatura, sino porque la mezcla es excesivamente rica en combustible frente a la proporción de comburente.'),

    # ===================== Parte 3: flashover =====================
    ('P3', 10, 'apdo. 1.5 «Flashover»', A_FO, NFPA + '¿qué es el flashover?',
     'Flashover es la fase transitoria en el desarrollo de un incendio de interior en el que las superficies expuestas a la radiación térmica alcanzan su temperatura de inflamación de una manera casi simultánea y el incendio se extiende rápidamente por todo el espacio disponible generalizando el incendio en el recinto.'),
    ('P3', 10, 'apdo. 1.5 «Flashover»', A_FO, C + '¿pasa siempre el desarrollo de un incendio por una fase de flashover?',
     'El desarrollo de un incendio no siempre transcurre por una fase de flashover.'),
    ('P3', 10, 'apdo. 1.5 «Flashover»', A_FO, C + '¿qué circunstancia relativa a la carga de combustible debe darse para que concurra el flashover?',
     'Carga de combustible suficiente como para generar un colchón de gases cuya radiación permita que las superficies expuestas alcancen su temperatura de inflamación.'),
    ('P3', 10, 'apdo. 1.5 «Flashover»', A_FO, C + '¿qué circunstancia relativa al oxígeno debe darse para que concurra el flashover?',
     'Proporción de oxígeno adecuada de modo que la mezcla de gases se encuentre en su ventana de inflamabilidad (temperatura y relación combustible/comburente).'),
    ('P3', 10, 'apdo. 1.5 «Flashover»', A_FO, C + '¿cómo deben interpretarse los indicadores de que un incendio puede producir un flashover en corto espacio de tiempo?',
     'Podemos esperar que el incendio produzca un flashover en corto espacio de tiempo cuando se presentan distintos indicadores que, en ningún caso, deben interpretarse como señal inequívoca de que se vaya a producir este fenómeno'),
    ('P3', 10, 'apdo. 1.5 «Flashover»', A_FO, C + '¿qué indicador de flashover se refiere al momento de la fase de crecimiento en que está el incendio?',
     'Incendio próximo a concluir su fase de crecimiento.'),
    ('P3', 10, 'apdo. 1.5 «Flashover»', A_FO, C + '¿qué aspecto del colchón de gases de incendio es un indicador de flashover?',
     'Colchón de gases de incendio denso y muy oscuro.'),
    ('P3', 10, 'apdo. 1.5 «Flashover»', A_FO, C + '¿qué indicador de flashover se refiere al plano neutro aunque el incendio esté ventilado?',
     'A pesar de la ventilación, el plano neutro desciende hasta casi el nivel de suelo.'),
    ('P3', 10, 'apdo. 1.5 «Flashover»', A_FO, C + '¿qué indicador de flashover tiene que ver con los rollover?',
     'Lenguas de gases inflamados (rollover) en el colchón de gases de incendio.'),
    ('P3', 10, 'apdo. 1.5 «Flashover»', A_FO, C + '¿qué se produce durante la fase de flashover que intensifica el riesgo para los bomberos del interior?',
     'Durante la fase de flashover se produce un pico puntual en la potencia del incendio, una ligera sobrepresión y un elevado nivel de radiación térmica que intensifica el riesgo para los bomberos que se encuentren en el interior.'),
    ('P3', 10, 'apdo. 1.5 «Flashover»', A_FO, C + 'para evitar un flashover con efectivos en el interior, ¿qué se busca al actuar sobre la temperatura del colchón de gases?',
     'Reducir la temperatura del colchón de gases de incendio de forma que se reduzca su inflamabilidad.'),
    ('P3', 10, 'apdo. 1.5 «Flashover»', A_FO, C + 'para evitar un flashover con efectivos en el interior, ¿para qué se diluye el colchón de gases con vapor de agua?',
     'Diluir el colchón de gases con vapor de agua para situarlo fuera de rango de inflamabilidad.'),
    ('P3', 10, 'apdo. 1.5 «Flashover»', A_FO, C + 'al barrer los gases de incendio con ventilación forzada para evitar un flashover, ¿cómo debe hacerse ese barrido?',
     'Este barrido deberá hacerse sin provocar excesivas turbulencias que mezclen los gases de incendio con el aire aportado.'),

    # ===================== Parte 3: infraventilado y flashover inducido por la ventilación =====================
    ('P3', 11, 'apdo. 1.6 «Incendios infraventilados»', A_FIV, C + '¿qué es un incendio infraventilado?',
     'Un incendio infraventilado es un incendio de interior que alcanza el estado de incendio limitado por la ventilación sin transcurrir por un etapa de flashover.'),
    ('P3', 11, 'apdo. 1.6 «Incendios infraventilados»', A_FIV, C + '¿qué se denomina fracción de combustible?',
     'Denominamos fracción de combustible a la proporción de combustible disponible en el colchón de gases.'),
    ('P3', 11, 'apdo. 1.6 «Incendios infraventilados»', A_FIV, C + 'con edificaciones muy aisladas y combustibles sintéticos, ¿qué lugar ocupan hoy los incendios infraventilados a la llegada a siniestro?',
     'los incendios infraventilados son comunes y constituyen el escenario más frecuente a la llegada a siniestro.'),
    ('P3', 11, 'apdo. 1.7 «Flashover inducido por la ventilación»', A_FIV, C + '¿qué es el flashover inducido por la ventilación?',
     'El flashover inducido por la ventilación es un flashover producto de la ventilación realizada en un incendio infraventilado.'),
    ('P3', 12, 'apdo. 1.7 «Flashover inducido por la ventilación»', A_FIV, C + 'además de los indicadores clásicos de flashover, ¿qué es característico del flashover inducido por la ventilación desde que se practica la apertura?',
     'es característica la formación creciente de flujos de entrada de aire y salida de gases desde el momento en que se practica la apertura.'),
    ('P3', 12, 'apdo. 1.7 «Flashover inducido por la ventilación»', A_FIV, C + '¿qué puede generar una ventilación inadecuada cuando los efectivos ya están dentro del recinto?',
     'Una ventilación inadecuada puede generar un flashover inducido por la ventilación cuando los efectivos ya están en el interior del recinto.'),
    ('P3', 12, 'apdo. 1.7 «Flashover inducido por la ventilación»', A_FIV, C + 'en los experimentos de Underwriters Laboratories en viviendas de tamaño real con mobiliario moderno, ¿cuánto tiempo pasó desde la apertura de ventilación hasta el flashover inducido por la ventilación?',
     'arrojaron un rango de dos minutos aproximadamente desde la apertura de ventilación hasta que se produce el flashover inducido por la ventilación.'),

    # ===================== Parte 3: backdraft =====================
    ('P3', 12, 'apdo. 1.8 «Backdraft»', A_BD, NFPA + '¿qué es el backdraft?',
     'El backdraft es una deflagración como consecuencia de un aporte de aire repentino a un incendio en un espacio confinado en el que existen productos incompletos de combustión por de la falta de oxígeno.'),
    ('P3', 12, 'apdo. 1.8 «Backdraft»', A_BD, C + '¿en qué se diferencian el flashover inducido por la ventilación y el backdraft en cuanto al aumento de potencia?',
     'La diferencia estriba en que, en el flashover inducido por la ventilación el aumento de potencia del incendio se produce paulatinamente mientras que en un backdraft el aumento de potencia es repentino y consecuencia de una deflagración.'),
    ('P3', 13, 'apdo. 1.8 «Backdraft»', A_BD, C + 'al abrir el recinto de un incendio, ¿cómo se denomina la lámina de aire fresco que entra y se extiende por las zonas más bajas?',
     'A este flujo se le denomina corriente de gravedad.'),
    ('P3', 13, 'apdo. 1.8 «Backdraft»', A_BD, C + '¿qué fracción de combustible es necesaria en el recinto para que se produzca un backdraft?',
     'Para que se produzca un backdraft es necesaria una fracción de combustible realmente alta en el interior del recinto (>15% según autores).'),
    ('P3', 13, 'apdo. 1.8 «Backdraft»', A_BD, C + '¿con qué gas se asocia erróneamente el fenómeno del backdraft?',
     'Erróneamente se asocia el fenómeno del backdraft a la concentración de monóxido de carbono en el recinto.'),
    ('P3', 13, 'apdo. 1.8 «Backdraft»', A_BD, C + '¿cómo deben tomarse los indicadores que pueden preceder a un backdraft?',
     'El desencadenamiento de un backdraft puede ir precedido de distintos indicadores, sin que ninguno de ellos pueda tomarse como señal inequívoca de que vaya realmente a producirse.'),
    ('P3', 13, 'apdo. 1.8 «Backdraft»', A_BD, C + '¿qué indicador de backdraft se refiere a las presiones del interior del recinto?',
     'Las presiones en el interior pasan de ser negativas a positivas en corto espacio de tiempo.'),
    ('P3', 13, 'apdo. 1.8 «Backdraft»', A_BD, C + '¿qué color en el exterior del colchón de gases recoge el manual como indicador de backdraft?',
     'Colchón de gases de incendio denso que en el exterior tiene tonos anaranjados y amarillentos.'),
    ('P3', 13, 'apdo. 1.8 «Backdraft»', A_BD, C + '¿qué se produce durante un backdraft y por qué debe evitarse a toda costa?',
     'Durante un backdraft se produce un aumento brusco de la potencia del incendio que lleva asociada una onda de presión susceptible de ocasionar daños materiales de importancia y, en la mayoría de los casos, resultados trágicos al personal en el interior, por lo que debe ser una situación a evitar a toda costa.'),
    ('P3', 13, 'apdo. 1.8 «Backdraft»', A_BD, C + 'frente a un posible backdraft, ¿por qué una apertura de ventilación en cubierta no produce una mezcla efectiva de gases y aire?',
     'Este tipo de aperturas no permite que se introduzca una corriente de gravedad por lo que no existe una mezcla efectiva de gases de incendio y aire.'),
    ('P3', 13, 'apdo. 1.8 «Backdraft»', A_BD, C + 'frente a un posible backdraft, ¿qué ocurre al limitar el aporte de aire y esperar a que la temperatura del recinto caiga?',
     'A medida que la temperatura cae en el interior del recinto, la inflamabilidad del colchón de gases (y el riesgo potencial de backdraft) se reducen.'),
    ('P3', 13, 'apdo. 1.8 «Backdraft»', A_BD, C + 'frente a un posible backdraft, ¿cómo se reduce la temperatura del interior?',
     'Reducir la temperatura del interior mediante ataque indirecto con agua desde la puerta de acceso o aperturas practicables que puedan cerrarse.'),
    ('P3', 13, 'apdo. 1.8 «Backdraft»', A_BD, C + '¿qué cabe hacer cuando el backdraft es inminente?',
     'Cuando el backdraft sea inminente, solo cabe asegurar que se produzca preservando que el personal se encuentre en el exterior en situación defensiva.'),
    ('P3', 74, 'apdo. 2.4 «Calor» (lectura del incendio), pág. 156', A_BD, C + 'además de las pulsaciones del incendio, ¿qué sonido puede aparecer como signo de backdraft?',
     'A través de rendijas pueden aparecer los clásicos silbidos.'),

    # ===================== Parte 3: explosión de humo =====================
    ('P3', 13, 'apdo. 1.9 «Explosión de humo»', A_EH, C + '¿qué es la explosión de humo?',
     'La explosión de humo es una deflagración como consecuencia de la presencia de una fuente de ignición en una mezcla de gases de incendio y aire dentro de su rango de inflamabilidad.'),
    ('P3', 13, 'apdo. 1.9 «Explosión de humo»', A_EH, C + '¿en qué se diferencia el desencadenante de la explosión de humo del de un backdraft?',
     'En comparación con el backdraft, el desencadenante de la deflagración no es el acceso a la ventilación, sino la presencia de una fuente de ignición en una mezcla previa situada en rango de inflamabilidad.'),
    ('P3', 13, 'apdo. 1.9 «Explosión de humo»', A_INF, C + 'para que una mezcla de gases de incendio y aire alcance su punto de inflamabilidad, ¿qué dos condiciones debe cumplir?',
     'temperatura superior a la de ignición y concentración de combustible dentro del rango de inflamabilidad'),
    ('P3', 13, 'apdo. 1.9 «Explosión de humo»', A_EH, C + '¿cómo se producirá, en la mayoría de los casos, la ignición en una explosión de humo?',
     'En la mayoría de los casos, se producirá al accionar circuitos eléctricos o por contacto con recintos o elementos incandescentes.'),
    ('P3', 13, 'apdo. 1.9 «Explosión de humo»', A_EH, C + '¿qué indicador de explosión de humo se refiere al humo fuera de la zona de incendio?',
     'Humo caliente, no excesivamente denso, en espacio confinado fuera de la zona de incendio.'),
    ('P3', 13, 'apdo. 1.9 «Explosión de humo»', A_EH, C + 'frente a una posible explosión de humo, ¿qué debe evitarse en primer lugar?',
     'Evitar cualquier tipo de fuente de ignición.'),

    # ===================== Parte 3: inflamabilidad de los gases de incendio =====================
    ('P3', 17, 'apdo. 4.1 «Inflamabilidad y fenómenos de rápido desarrollo»', A_INF, C + '¿qué fenómenos de rápido desarrollo pueden generar los gases de incendio al alcanzar su punto de inflamabilidad?',
     'los gases de incendio pueden alcanzar su punto de inflamabilidad generando los fenómenos de rápido desarrollo explicados (flashover, backdraft o explosión de humo).'),
    ('P3', 18, 'apdo. 4.1 «Inflamabilidad y fenómenos de rápido desarrollo»', A_INF, C + '¿se puede equiparar la inflamabilidad de los gases de incendio a unas cifras predeterminadas?',
     'La extrema complejidad de la inflamabilidad de los gases de incendio hace imposible equipararla a unas cifras predeterminadas.'),
    ('P3', 37, 'técnicas de intervención, enfriamiento de gases, pág. 119', A_INF, C + 'en condiciones reales de incendio, ¿se puede determinar el rango y la temperatura de inflamabilidad de una mezcla de gases?',
     'Por tanto, en condiciones reales de incendio resulta imposible determinar el rango y la temperatura de inflamabilidad de una mezcla de gases.'),
    ('P3', 39, 'tabla 12 «Enfriamiento de gases», pág. 121', A_INF, C + '¿garantiza el enfriamiento de gases que estos no sean inflamables?',
     'La realización de enfriamiento de gases no garantiza la no inflamabilidad de los gases.'),

    # ===================== Parte 1: límites y rango de inflamabilidad =====================
    ('P1', 20, 'apdo. 5.1.2 «Concentración de vapores», pág. 36', A_LIM, C + '¿son todas las mezclas combustible/comburente susceptibles de entrar en combustión?',
     'No todas las mezclas combustible/comburente son susceptibles de entrar en combustión.'),
    ('P1', 20, 'apdo. 5.1.2 «Concentración de vapores», pág. 36', A_LIM, C + '¿qué es el límite inferior de inflamabilidad (LII)?',
     'Es la mínima concentración de vapores combustibles mezclados en el aire capaz de entrar en combustión.'),
    ('P1', 20, 'apdo. 5.1.2 «Concentración de vapores», pág. 36', A_LIM, C + '¿por qué no se produce la combustión por debajo del LII?',
     'Por debajo del LII no se produce la combustión por falta de combustible.'),
    ('P1', 20, 'apdo. 5.1.2 «Concentración de vapores», pág. 36', A_LIM, C + '¿qué es el límite superior de inflamabilidad (LSI)?',
     'Es la máxima concentración de vapores combustibles mezclados en el aire capaz de entrar en combustión.'),
    ('P1', 20, 'apdo. 5.1.2 «Concentración de vapores», pág. 36', A_LIM, C + '¿por qué no se produce la combustión por encima del LSI?',
     'Por encima del LSI no se produce la combustión por falta de comburente.'),
    ('P1', 20, 'apdo. 5.1.2 «Concentración de vapores», pág. 36', A_LIM, C + '¿cómo se denomina el intervalo entre el LII y el LSI?',
     'El intervalo entre ambos límites se denomina rango de inflamabilidad.'),
    ('P1', 21, 'apdo. 5.3 «Energía de activación. Calor», pág. 37', A_LIM, C + '¿son las llamas una fuente de ignición segura para una mezcla de vapor inflamable y aire, y con qué condición?',
     'Las llamas son una fuente segura de ignición para la mezcla de vapor inflamable y aire que se encuentre dentro de su margen de inflamabilidad.'),
    ('P1', 32, 'apdo. 1.1 «Desalimentación o eliminación del combustible», pág. 48', A_LIM, C + '¿cómo se denomina lograr que la concentración de combustible baje hasta que los vapores generados queden por debajo del LII?',
     'Cuando se logra disminuir la concentración de combustible para que los vapores generados queden por debajo del LII se denomina dilución.'),
]


def card(i: int, t: tuple) -> dict:
    src, pag, loc, apartado, concepto, respuesta = t
    fid, nombre = PDF[src]
    m = json.loads((ROOT / f'data/fuentes/{fid}/meta.json').read_text(encoding='utf8'))
    impresa = pag + m['desfase_pagina_impresa']
    loc_pag = loc if f'pág. {impresa}' in loc else f'{loc}, pág. {impresa}'
    # La página índice del CEIS (m['pagina_indice']) queda en data/fuentes/<fid>/meta.json y en docs/PERMISOS_FUENTES.md;
    # en la ficha van autoría y licencia (CC BY-NC-SA 4.0 exige reconocimiento) y la página del PDF.
    localizacion, fuente = cita(nombre, f'{loc_pag} (pág. {pag} del PDF)',
                                f'{fid} (PDF oficial, sha256 {m["sha256_pdf"][:8]}…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): '
                                f'{m["url"]}#page={pag}')
    h = hashlib.sha256(f'T18L2|{concepto}|{respuesta}'.encode('utf8')).hexdigest()[:8].upper()
    return {'id': f'CPEI-T18-OF-{h}', 'orden': (i + 1) * 10, 'concepto': concepto, 'respuesta': respuesta,
            'fuente': fuente, 'localizacion': localizacion, 'apartado': apartado}


def main() -> None:
    cards = [card(i, t) for i, t in enumerate(F)]
    assert len({c['id'] for c in cards}) == len(cards)
    assert len({c['concepto'] for c in cards}) == len(cards)
    assert len({c['respuesta'] for c in cards}) == len(cards)
    out = {'tema': 18, 'lote': 'lote02',
           'epigrafe': 'Incendios estructurales: inicio, desarrollo y propagación de un incendio en el interior de edificaciones (anexo I de las bases, BOP de Badajoz nº 135, 17/07/2026)',
           'licencia_fuente': 'CC BY-NC-SA 4.0 (Grupo Tragsa y CEIS Guadalajara); estas fichas, como obra derivada, se comparten con la misma licencia',
           'fuentes': {k: v[0] for k, v in PDF.items()}, 'fichas': cards}
    (ROOT / 'data/tema18/tema18_lote02_fichas.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    meta = {
        'tema': 18,
        'lote': 'lote02',
        'title': 'Tema 18 · lote 2: flashover, backdraft, explosión de humo e inflamabilidad (Manual de incendios del CEIS Guadalajara)',
        'count': len(cards),
        'source': 'CEIS Guadalajara y Grupo Tragsa, Manual de incendios v6 (2015), partes 1 y 3, licencia CC BY-NC-SA 4.0; fichas literales',
    }
    ts = ('/** Tema 18 · lote 2: flashover, backdraft, explosión de humo e inflamabilidad. Fichas literales del Manual de incendios\n'
          ' * del CEIS Guadalajara y Grupo Tragsa (v6, 2015; partes 1 y 3; licencia CC BY-NC-SA 4.0: obra derivada con la misma licencia),\n'
          ' * cotejadas con scripts/verificar-t18-lote02.py (feat/t18-flashover, 08/11/2026). Generado por\n'
          ' * data/tema18/fichas_tema18_lote02.py: no editar a mano. */\n\n'
          'export type Tema18Lote02RecallCard = {\n  id: string;\n  orden: number;\n  concepto: string;\n  respuesta: string;\n'
          '  fuente: string;\n  localizacion: string;\n  apartado: string;\n};\n\n'
          f'export const TEMA18_LOTE02_RECALL_META = {json.dumps(meta, ensure_ascii=False, indent=2)} as const;\n\n'
          f'export const TEMA18_LOTE02_RECALL_CARDS: Tema18Lote02RecallCard[] = {json.dumps(cards, ensure_ascii=False, indent=2)};\n')
    (ROOT / 'src/data/tema18Lote02Recall.ts').write_text(ts, encoding='utf8')
    print(len(cards), 'fichas')


if __name__ == '__main__':
    main()
