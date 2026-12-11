#!/usr/bin/env python3
"""Fichas literales del Tema 11 «Instalaciones de extinción con espuma» (feat/t11-espuma, 02/11/2026).

Genera data/tema11/tema11_fichas.json y src/data/tema11Recall.ts. Cada respuesta es un fragmento LITERAL y seguido
del bloque del BOE (texto consolidado vigente, data/fuentes/<ID>/bloques.json) o de la página del PDF del INSST
(data/fuentes/INSST-OIT-CAP41/capitulo41-incendios.pdf) citados. Cotejo: python3 scripts/verificar-t11-espuma.py.

Uso: python3 data/tema11/fichas_tema11.py
"""
from __future__ import annotations

import hashlib
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]

FUENTES = {
    'RIPCI': ('RIPCI (RD 513/2017)', 'BOE-A-2017-6606', 'texto consolidado (últ. actualización publicada el 03/09/2025)'),
    'APQ': ('RD 656/2017, ITC MIE APQ-1', 'BOE-A-2017-8755', 'texto consolidado (últ. actualización publicada el 25/07/2017)'),
    'RSCIEI': ('RD 164/2025 (RSCIEI)', 'BOE-A-2025-7190', 'texto consolidado (sin modificaciones; publicado el 10/04/2025)'),
}
OIT_URL = 'https://www.insst.es/documents/94886/162520/Cap%C3%ADtulo%2041.%20Incendios.pdf'
OIT_NOMBRE = 'INSST, Enciclopedia de Salud y Seguridad en el Trabajo (OIT), Tomo II, Capítulo 41 «Incendios»'

# (fuente, bloque BOE o página del PDF, localización, apartado, concepto, respuesta literal)
F = [
    # --- RIPCI, anexo I, sección 1.ª, 9: sistemas fijos de extinción por espuma física ---
    ('RIPCI', 's1-2', 'anexo I, sección 1.ª, 9.1', 'Instalaciones fijas de espuma',
     'Según el RIPCI, ¿cuáles son los componentes principales de los sistemas de extinción por espuma física?',
     'a) Red de tuberías. b) Tanque de almacenamiento de espumógeno. c) Dosificador o proporcionador. d) Boquillas de descarga.'),
    ('RIPCI', 's1-2', 'anexo I, sección 1.ª, 9.2', 'Instalaciones fijas de espuma',
     '¿A qué norma deben ajustarse el diseño y las condiciones de instalación de los sistemas de extinción por espuma física según el RIPCI?',
     'El diseño y las condiciones de instalación de los sistemas de extinción por espuma física serán conformes a la norma UNE-EN 13565-2.'),
    ('RIPCI', 's1-2', 'anexo I, sección 1.ª, 9.2', 'Instalaciones fijas de espuma',
     '¿A qué norma deben ajustarse los componentes de los sistemas fijos de extinción por espuma física según el RIPCI?',
     'Los componentes de los sistemas fijos de extinción por espuma física serán conformes a la norma UNE-EN 13565-1.'),
    ('RIPCI', 's1-2', 'anexo I, sección 1.ª, 9.2', 'Clases de espumógenos',
     'Según el RIPCI, ¿a qué normas deben ajustarse los espumógenos de alta, media y baja expansión?',
     'Los espumógenos de alta, media y baja expansión, serán conformes a las normas UNE-EN 1568-1, UNE-EN 1568-2, UNE-EN 1568-3 y UNE-EN 1568-4.'),
    ('RIPCI', 's1-2', 'anexo I, sección 1.ª, 9.3', 'Instalaciones fijas de espuma',
     'En los sistemas fijos de extinción por espuma física, ¿cómo deben estar los mecanismos de disparo y paro manuales según el RIPCI?',
     'Los mecanismos de disparo y paro manuales estarán señalizados, conforme indica el anexo I, sección 2.ª, del presente Reglamento.'),
    # --- RIPCI, apéndice del anexo I: normas de espumógenos ---
    ('RIPCI', 'ap', 'apéndice del anexo I, sistemas fijos de extinción por espuma física', 'Clases de espumógenos',
     'Según el apéndice del anexo I del RIPCI, ¿qué especifica la norma UNE-EN 1568-1:2019?',
     'Parte 1: Especificación para concentrados de espuma de media expansión para aplicación sobre la superficie en líquidos no miscibles con el agua.'),
    ('RIPCI', 'ap', 'apéndice del anexo I, sistemas fijos de extinción por espuma física', 'Clases de espumógenos',
     'Según el apéndice del anexo I del RIPCI, ¿qué especifica la norma UNE-EN 1568-2:2019?',
     'Parte 2: Especificación para concentrados de espuma de alta expansión para aplicación sobre la superficie en líquidos no miscibles con agua.'),
    ('RIPCI', 'ap', 'apéndice del anexo I, sistemas fijos de extinción por espuma física', 'Clases de espumógenos',
     'Según el apéndice del anexo I del RIPCI, ¿qué especifica la norma UNE-EN 1568-3:2019?',
     'Parte 3: Especificación para concentrados de espuma de baja expansión para aplicación sobre la superficie de líquidos no miscibles con agua.'),
    ('RIPCI', 'ap', 'apéndice del anexo I, sistemas fijos de extinción por espuma física', 'Clases de espumógenos',
     'Según el apéndice del anexo I del RIPCI, ¿qué especifica la norma UNE-EN 1568-4:2019, la única de la serie para líquidos miscibles con agua?',
     'Parte 4: Especificación para concentrados de espuma de baja expansión para aplicación sobre la superficie en líquidos miscibles con agua.'),
    ('RIPCI', 'ap', 'apéndice del anexo I, sistemas fijos de extinción por espuma física', 'Instalaciones fijas de espuma',
     'Según el apéndice del anexo I del RIPCI, ¿cuál es el título de la parte 2 de la norma UNE-EN 13565?',
     'Sistemas fijos de lucha contra incendios. Sistemas espumantes. Parte 2: Diseño, construcción y mantenimiento.'),
    # --- RIPCI, anexo IV: conocimientos de los operarios (espuma física) ---
    ('RIPCI', 'ai-4', 'anexo IV, Módulo II, sistemas fijos de extinción por espuma física, d', 'Proporcionadores y dosificadores',
     'Según el anexo IV del RIPCI (conocimientos de los operarios cualificados), ¿qué tipos de dosificadores de espuma se citan?',
     'Dosificadores: venturimétricos, membrana, volumétricos.'),
    ('RIPCI', 'ai-4', 'anexo IV, Módulo II, sistemas fijos de extinción por espuma física, g', 'Lanzas y equipos generadores',
     'Según el anexo IV del RIPCI, ¿qué equipos generadores de espuma se citan en los conocimientos de los operarios de espuma física?',
     'Equipos generadores: cámaras de espuma, lanzas, rociadores… tipología.'),
    ('RIPCI', 'ai-4', 'anexo IV, Módulo II, sistemas fijos de extinción por espuma física, c', 'Clases de espumógenos',
     'Según el anexo IV del RIPCI, ¿qué aspectos de los espumógenos debe conocer el operario cualificado de espuma física?',
     'Tipos de espumógeno y aplicaciones, caducidad y análisis en laboratorios.'),
    # --- RIPCI, anexo II, tabla II: prueba quinquenal de la espuma ---
    ('RIPCI', 's1-3', 'anexo II, tabla II (cada cinco años)', 'Características de las espumas',
     'Según la tabla II del anexo II del RIPCI, ¿qué se determina cada cinco años en los sistemas fijos de extinción por espuma?',
     'En sistemas fijos de extinción por espuma, determinación del coeficiente de expansión, tiempo de drenaje y concentración, según la parte de la norma UNE-EN 1568 que corresponda, de una muestra representativa de la instalación.'),
    ('RIPCI', 's1-3', 'anexo II, tabla II (cada año)', 'Instalaciones fijas de espuma',
     'Según la tabla II del anexo II del RIPCI, ¿qué se comprueba cada año del suministro de agua en los sistemas fijos de extinción por agua o por espuma?',
     'En sistemas fijos de extinción por agua o por espuma, comprobar que el suministro de agua está garantizado, en las condiciones de presión y caudal previstas.'),
    # --- RSCIEI, anexo III, 7.3 ---
    ('RSCIEI', 'ai-3', 'anexo III, 7.3', 'Instalaciones fijas de espuma',
     'Según el RSCIEI, ¿dónde se instalarán sistemas de espuma física en los establecimientos industriales?',
     'Se instalarán sistemas de espuma física en aquellos sectores y áreas de incendio donde sea preceptiva su instalación de acuerdo con las disposiciones vigentes que regulan la protección contra incendios en actividades industriales, sectoriales o específicas.'),
    ('RSCIEI', 'ai-3', 'anexo III, 7.3', 'Instalaciones fijas de espuma',
     'Según el RSCIEI, cuando se instalen sistemas fijos de extinción por espuma física, ¿qué debe verificarse?',
     'Cuando se instalen estos sistemas, debe verificarse que sean adecuados para el riesgo a proteger, conforme a sus especificaciones.'),
    # --- ITC MIE APQ-1, art. 26: protección con espuma (tasas, tiempos, consumo de espumógeno) ---
    ('APQ', 'ar-40', 'art. 26', 'Instalaciones básicas: tanques y cubetos',
     'Según la ITC MIE APQ-1, ¿qué tanques de almacenamiento deben estar dotados de protección con espuma?',
     'Los tanques de almacenamiento de líquidos de subclase B1 de capacidad unitaria igual o superior a 200 m3, deberán estar dotados de protección con espuma.'),
    ('APQ', 'ar-40', 'art. 26', 'Instalaciones básicas: tanques y cubetos',
     'Según la ITC MIE APQ-1, ¿qué cubetos deben estar dotados de protección de incendios con espuma contra derrames?',
     'Los cubetos que contengan recipientes que almacenen líquidos de la subclase B1 de capacidad global igual o mayor a 200 m3 deberán estar dotados de protección de incendios con espuma contra derrames en cubetos.'),
    ('APQ', 'ar-40', 'art. 26.1', 'Tasas de aplicación',
     'Según la ITC MIE APQ-1, ¿qué caudal mínimo de agua-espumógeno debe suministrarse a los tanques de techo fijo?',
     'Para los tanques de techo fijo se deberá suministrar un caudal mínimo de cuatro litros por minuto y metro cuadrado de superficie.'),
    ('APQ', 'ar-40', 'art. 26.1.a).1.º', 'Instalaciones básicas: tanques y cubetos',
     'En tanques de techo flotante con bocas de descarga por encima del cierre, ¿qué distancia máxima puede haber entre dos bocas según la ITC MIE APQ-1?',
     'La distancia máxima entre dos bocas de descarga será de 12 m, medidos sobre la circunferencia del tanque, si se utiliza una pantalla de espuma de 30 cm de altura y de 24 m si la pantalla es de 60 cm.'),
    ('APQ', 'ar-40', 'art. 26.1.a).2.º', 'Cálculo del consumo de espumógeno',
     'En tanques de techo flotante con bocas por encima del cierre, ¿con qué área se calcula el caudal de aplicación y suministro de espumógeno según la ITC MIE APQ-1?',
     'El caudal de aplicación y suministro de espumógeno debe calcularse utilizando el área de la corona circular comprendida entre la pantalla de espuma y el cuerpo cilíndrico del tanque.'),
    ('APQ', 'ar-40', 'art. 26.1.a).2.º', 'Tasas de aplicación',
     'En tanques de techo flotante con bocas de descarga por encima del cierre, ¿qué caudal mínimo de espumante exige la ITC MIE APQ-1?',
     'El caudal mínimo de espumante debe ser de 6,5 litros por minuto y metro cuadrado.'),
    ('APQ', 'ar-40', 'art. 26.1.b).1.º', 'Cálculo del consumo de espumógeno',
     'En tanques de techo flotante con bocas por debajo del cierre, ¿con qué área se calcula el caudal de aplicación y suministro de espumógeno según la ITC MIE APQ-1?',
     'El caudal de aplicación y suministro de espumógeno debe calcularse utilizando el área de la corona circular comprendida entre el cuerpo cilíndrico del tanque y el borde del techo flotante.'),
    ('APQ', 'ar-40', 'art. 26.1.b).1.º', 'Tasas de aplicación',
     'En tanques de techo flotante con bocas de descarga por debajo del cierre, ¿qué caudal mínimo de espumante exige la ITC MIE APQ-1?',
     'El caudal mínimo de espumante debe ser de 20 litros por minuto y metro cuadrado.'),
    ('APQ', 'ar-40', 'art. 26.1.b).2.º', 'Instalaciones básicas: tanques y cubetos',
     'En techo flotante con bocas por debajo del cierre, ¿qué distancia máxima entre dos bocas admite la ITC MIE APQ-1 si se utiliza el cierre tubular?',
     'Si se utiliza el cierre tubular, la distancia entre dos bocas no debe exceder de 18 metros.'),
    ('APQ', 'ar-40', 'art. 26.1.b).3.º', 'Instalaciones básicas: tanques y cubetos',
     'En techo flotante con bocas por debajo del cierre, ¿qué distancia máxima entre dos bocas admite la ITC MIE APQ-1 si se utiliza el cierre pantógrafo?',
     'Si se utiliza el cierre pantógrafo, la distancia entre dos bocas no debe exceder de 40 metros.'),
    ('APQ', 'ar-40', 'art. 26.2.a)', 'Tiempo de aplicación',
     'Según la ITC MIE APQ-1, ¿cuál es el tiempo mínimo de aplicación de espuma en tanques de techo fijo con productos de la subclase B1?',
     'Productos subclase B1: 55 minutos.'),
    ('APQ', 'ar-40', 'art. 26.2.a)', 'Tiempo de aplicación',
     'Según la ITC MIE APQ-1, ¿cuál es el tiempo mínimo de aplicación de espuma en tanques de techo fijo con productos de la subclase B2 y clase C?',
     'Productos subclase B2 y clase C: 30 minutos.'),
    ('APQ', 'ar-40', 'art. 26.2.b)', 'Tiempo de aplicación',
     'Según la ITC MIE APQ-1, ¿cuál es el tiempo mínimo de descarga en tanques de techo flotante con bocas de descarga por encima del cierre?',
     'Para los tanques de techo flotante con bocas de descarga por encima del cierre, el tiempo mínimo de descarga será de 20 min.'),
    ('APQ', 'ar-40', 'art. 26.2.c)', 'Tiempo de aplicación',
     'Según la ITC MIE APQ-1, ¿cuál es el tiempo mínimo de aplicación en tanques de techo flotante con bocas de descarga por debajo del cierre?',
     'Para los tanques de techo flotante con bocas de descarga por debajo del cierre, el tiempo mínimo de aplicación será de 10 min.'),
    ('APQ', 'ar-40', 'art. 26.3', 'Tasas de aplicación',
     'Para la protección de incendios de derrames en cubetos, ¿qué caudal unitario mínimo deben tener los generadores de espuma según la ITC MIE APQ-1?',
     'deberá contarse con generadores de espuma de un caudal unitario mínimo de 11,4 m3/h (190 l/min).'),
    ('APQ', 'ar-40', 'art. 26.3, tabla', 'Tiempo de aplicación',
     'En la tabla de la ITC MIE APQ-1 para derrames en cubetos (columnas: diámetro D en m del mayor de los tanques · n.º de generadores requerido · tiempo mínimo de aplicación), ¿qué valores se dan para cada tramo de diámetro?',
     'D < 20 1 20 20 ≤ D < 36 2 30 36 ≤ D 3 30'),
    ('APQ', 'ar-40', 'art. 26.3, nota de la tabla', 'Tiempo de aplicación',
     'Según la nota de la tabla de cubetos de la ITC MIE APQ-1, ¿en qué se basa el tiempo mínimo de aplicación?',
     'El tiempo mínimo de aplicación está basado en la operación simultánea del número de generadores requerido considerando un caudal unitario de 11,4 m3/h.'),
    ('APQ', 'ar-40', 'art. 26.3', 'Cálculo del consumo de espumógeno',
     'Si los generadores de espuma de los cubetos son de mayor capacidad, ¿qué permite la ITC MIE APQ-1?',
     'Cuando los generadores sean de mayor capacidad se podrán efectuar los correspondientes ajustes en tiempos mínimos de aplicación, manteniendo constante la cantidad total de agua-espuma a verter.'),
    ('APQ', 'ar-40', 'art. 26.3', 'Cálculo del consumo de espumógeno',
     'Según la ITC MIE APQ-1, ¿qué cantidad de espumógeno debe tenerse en un almacenamiento protegido con espuma?',
     'Se tendrá una cantidad de espumógeno suficiente para proteger el tanque de mayor superficie y su cubeto, en cada una de las zonas independientes en que está dividido el almacenamiento, con los caudales y tiempos de aplicación que se han indicado en los párrafos anteriores.'),
    ('APQ', 'ar-40', 'art. 26.3', 'Cálculo del consumo de espumógeno',
     'Además de la cantidad de espumógeno calculada, ¿qué reserva exige la ITC MIE APQ-1?',
     'Se dispondrá, además, de una reserva tal que en el plazo máximo de veinticuatro horas permita la reposición para la puesta en funcionamiento del sistema a plena carga.'),
    ('APQ', 'ar-40', 'art. 26.3', 'Instalaciones básicas: tanques y cubetos',
     '¿Puede sustituirse la protección por espuma de los cubetos por otro agente extintor según la ITC MIE APQ-1?',
     'La protección por espuma, a efectos de este apartado, puede sustituirse por otro agente extintor que, en los tiempos especificados anteriormente, dé lugar a una protección de eficacia equivalente'),
    ('APQ', 'ar-41', 'art. 27', 'Instalaciones básicas: tanques y cubetos',
     'Si un tanque de techo fijo de subclase B1 se protege con atmósfera inerte, ¿sigue siendo necesaria la protección con espuma según la ITC MIE APQ-1?',
     'Cuando se adopte este sistema deberá mantenerse el servicio permanente y, en este caso, no es necesario el requerimiento del artículo 26, sobre protección con espuma del recipiente, pero sí el relativo a la protección del cubeto.'),
    ('APQ', 'ar-39', 'art. 25, cuadro V-1', 'Cálculo de caudales',
     'En el cuadro V-1 de la ITC MIE APQ-1, para líquidos de clases B y C, ¿qué caudal de agua «para espuma» se prevé para el recipiente supuesto incendiado?',
     'Máximo caudal de agua necesaria para producir espuma en el tanque supuesto incendiado y/o en su cubeto.'),
    ('APQ', 'ar-38', 'art. 24', 'Instalaciones fijas de espuma',
     'Según la ITC MIE APQ-1, ¿con qué sistemas fijos deben protegerse los almacenamientos de líquidos situados en el interior de edificios cerrados?',
     'Los almacenamientos de líquidos situados en el interior de edificios cerrados deberán estar protegidos por sistemas fijos, bien de agua pulverizada, de espuma, de polvo u otro agente efectivo.'),
    ('APQ', 'ar-31', 'art. 17, nivel 1, 3.º', 'Instalaciones fijas de espuma',
     'Entre las medidas de nivel 1 para reducir distancias de la ITC MIE APQ-1, ¿cómo se describen los sistemas fijos de espuma?',
     'Sistemas fijos de espuma para la inundación o cubrición del elemento de instalación considerado, con accionamiento situado en lugar protegido y accesible durante el incendio.'),
    ('APQ', 'ar-31', 'art. 17, nivel 2, 4.º', 'Cálculo del consumo de espumógeno',
     'Entre las medidas de nivel 2 del artículo 17 de la ITC MIE APQ-1, ¿qué se exige respecto a la reserva y capacidad de aplicación de espuma?',
     'Doble reserva y doble capacidad de aplicación de espuma del que resulte por cálculo en la ITC.'),
    ('APQ', 'ar-65', 'art. 51, e)', 'Instalaciones fijas de espuma',
     'En las revisiones periódicas de la ITC MIE APQ-1, ¿qué se comprueba, si procede, sobre el espumógeno?',
     'Reserva de espumógeno y copia de resultado de análisis de calidad.'),
    # --- INSST, Enciclopedia OIT, cap. 41 ---
    ('OIT', 5, 'pág. 41.5, «Teoría de la extinción de incendios»', 'Características de las espumas',
     'Según la Enciclopedia OIT del INSST, ¿con qué se extinguen normalmente los incendios de materiales líquidos?',
     'Los incendios de materiales líquidos se extinguen normalmente utilizando espumas contra incendios'),
    ('OIT', 5, 'pág. 41.5, «Teoría de la extinción de incendios»', 'Espumógeno, espumante y espuma',
     'Según la Enciclopedia OIT del INSST, ¿cómo se produce la espuma contra incendios a partir del concentrado?',
     'Se introduce un concentrado de espuma en un chorro de agua y, a continuación, se aplica al incendio a través de una boquilla especial que permite la entrada de aire en el flujo.'),
    ('OIT', 5, 'pág. 41.5, «Teoría de la extinción de incendios»', 'Características de las espumas',
     'Según la Enciclopedia OIT del INSST, ¿cómo actúa la espuma sobre un líquido incendiado?',
     'Se produce así una espuma que flota sobre el líquido y reduce la velocidad de generación de los vapores combustibles mediante un efecto de bloqueo al tiempo que protege la superficie de la transferencia de calor de las llamas.'),
    ('OIT', 5, 'pág. 41.5, «Teoría de la extinción de incendios»', 'Características de las espumas',
     'Según la Enciclopedia OIT del INSST, ¿cómo debe aplicarse la espuma sobre la superficie del líquido?',
     'La espuma se aplica con cuidado para que vaya formando una “masa flotante”, que aumenta poco a poco de tamaño hasta que cubre toda la superficie del líquido.'),
    ('OIT', 5, 'pág. 41.5, «Teoría de la extinción de incendios»', 'Características de las espumas',
     'Según la Enciclopedia OIT del INSST, además del bloqueo de vapores, ¿qué otro efecto tiene la espuma al descomponerse?',
     'la espuma se va descomponiendo y liberando agua que contribuye a enfriar la superficie'),
    ('OIT', 5, 'pág. 41.5, «Teoría de la extinción de incendios»', 'Clases de espumógenos',
     'Según la Enciclopedia OIT del INSST, ¿qué criterio es importante al elegir un concentrado de espuma?',
     'De los distintos concentrados de espuma disponibles en el mercado es importante elegir uno compatible con los líquidos que se pretende proteger.'),
    ('OIT', 5, 'pág. 41.5, «Teoría de la extinción de incendios»', 'Clases de espumógenos',
     'Según la Enciclopedia OIT del INSST, ¿para qué se desarrollaron las primeras espumas de proteínas?',
     'Las primeras “espumas de proteínas” se desarrollaron para incendios de hidrocarburos líquidos'),
    ('OIT', 5, 'pág. 41.5, «Teoría de la extinción de incendios»', 'Clases de espumógenos',
     'Según la Enciclopedia OIT del INSST, ¿cuál es la desventaja de las espumas de proteínas?',
     'su desventaja es que se deshacen rápidamente cuando entran en contacto con combustibles líquidos solubles en agua'),
    ('OIT', 5, 'pág. 41.5, «Teoría de la extinción de incendios»', 'Clases de espumógenos',
     'Según la Enciclopedia OIT del INSST, ¿qué es la AFFF?',
     'la espuma formadora de película acuosa (AFFF), es una espuma universal que crea una película de agua sobre la superficie del combustible líquido, lo que aumenta su efectividad.'),
    ('OIT', 24, 'pág. 41.24, «Sistemas de espuma»', 'Instalaciones básicas de espumas',
     'Según la Enciclopedia OIT del INSST, ¿dónde se inyecta el concentrado líquido en un sistema de espuma?',
     'En un sistema de espuma se inyecta un concentrado líquido en el suministro de agua antes de la válvula de control.'),
    ('OIT', 24, 'pág. 41.24, «Sistemas de espuma»', 'Lanzas y equipos generadores',
     'Según la Enciclopedia OIT del INSST, ¿de qué dos formas se mezcla el concentrado de espuma con aire?',
     'se mezcla el concentrado de espuma con aire, bien mediante una descarga mecánica o aspirando aire en el dispositivo de descarga.'),
    ('OIT', 24, 'pág. 41.24, «Sistemas de espuma»', 'Características de las espumas',
     'Según la Enciclopedia OIT del INSST, ¿por qué la espuma expandida forma una capa por encima del líquido inflamable?',
     'El aire que entra en la solución de espuma produce una espuma expandida que, al ser menos densa que la mayoría de los hidrocarburos, forma una capa por encima del líquido inflamable.'),
    ('OIT', 24, 'pág. 41.24, «Sistemas de espuma»', 'Espumógeno, espumante y espuma',
     'Según la Enciclopedia OIT del INSST, ¿qué proporción de la solución de espuma representa el agua y qué aporta?',
     'El agua, que representa casi el 97 % de la solución de espuma, aporta un efecto de enfriamiento que reduce aún más la propagación del vapor y enfría los objetos calientes que podrían actuar como fuente de reignición.'),
]


def card(i: int, t: tuple) -> dict:
    src, ref, loc, apartado, concepto, respuesta = t
    if src == 'OIT':
        localizacion = f'{OIT_NOMBRE}, {loc}'
        fuente = f'{localizacion}. INSST-OIT-CAP41 (PDF de insst.es, sha256 5c847211…): {OIT_URL}#p{ref:02d}'
    else:
        nombre, boe, version = FUENTES[src]
        localizacion = f'{nombre}, {loc}'
        fuente = f'{localizacion}. {boe}, {version}: https://www.boe.es/buscar/act.php?id={boe}#{ref}'
    h = hashlib.sha256(f'T11|{concepto}|{respuesta}'.encode('utf8')).hexdigest()[:8].upper()
    return {'id': f'CPEI-T11-OF-{h}', 'orden': (i + 1) * 10, 'concepto': concepto, 'respuesta': respuesta,
            'fuente': fuente, 'localizacion': localizacion, 'apartado': apartado}


def main() -> None:
    cards = [card(i, t) for i, t in enumerate(F)]
    assert len({c['id'] for c in cards}) == len(cards)
    assert len({c['concepto'] for c in cards}) == len(cards)
    out = {'tema': 11, 'epigrafe': 'Instalaciones de extinción con espuma (anexo I de las bases, BOP de Badajoz nº 135, 17/07/2026)',
           'fuentes': {k: v[1] for k, v in FUENTES.items()} | {'OIT': 'INSST-OIT-CAP41'}, 'fichas': cards}
    (ROOT / 'data/tema11/tema11_fichas.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    meta = {
        'tema': 11,
        'title': 'Tema 11 · Instalaciones de extinción con espuma (RIPCI, APQ-1, RSCIEI e INSST)',
        'count': len(cards),
        'source': 'RD 513/2017 RIPCI (BOE-A-2017-6606), RD 656/2017 ITC MIE APQ-1 (BOE-A-2017-8755), RD 164/2025 RSCIEI (BOE-A-2025-7190) e INSST, Enciclopedia OIT cap. 41; fichas literales',
    }
    ts = ('/** Tema 11 · Instalaciones de extinción con espuma. Fichas literales del texto consolidado vigente del BOE (RIPCI, ITC MIE APQ-1, RSCIEI) y del\n'
          ' * capítulo 41 de la Enciclopedia OIT publicada por el INSST, cotejadas con scripts/verificar-t11-espuma.py (feat/t11-espuma, 02/11/2026).\n'
          ' * Generado por data/tema11/fichas_tema11.py: no editar a mano. */\n\n'
          'export type Tema11RecallCard = {\n  id: string;\n  orden: number;\n  concepto: string;\n  respuesta: string;\n'
          '  fuente: string;\n  localizacion: string;\n  apartado: string;\n};\n\n'
          f'export const TEMA11_RECALL_META = {json.dumps(meta, ensure_ascii=False, indent=2)} as const;\n\n'
          f'export const TEMA11_RECALL_CARDS: Tema11RecallCard[] = {json.dumps(cards, ensure_ascii=False, indent=2)};\n')
    (ROOT / 'src/data/tema11Recall.ts').write_text(ts, encoding='utf8')
    print(len(cards), 'fichas')


if __name__ == '__main__':
    main()
