#!/usr/bin/env python3
"""Fichas literales del Tema 18 «Incendios estructurales» (feat/t18-estructurales, 02/11/2026).

Genera data/tema18/tema18_fichas.json y src/data/tema18Recall.ts. Cada respuesta es un fragmento LITERAL y seguido
de la página citada del PDF oficial: el DB SI del CTE vigente publicado en codigotecnico.org
(data/fuentes/CTE-DBSI/DBSI.pdf, versión de 4 de marzo de 2025 con las modificaciones del RD 164/2025) o el capítulo 41
«Incendios» de la Enciclopedia OIT publicada por el INSST (data/fuentes/INSST-OIT-CAP41/capitulo41-incendios.pdf).
Cotejo: python3 scripts/verificar-t18-estructurales.py.

Uso: python3 data/tema18/fichas_tema18.py
"""
from __future__ import annotations

import hashlib
import json
import pathlib
import sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from citas_cortas import cita  # noqa: E402  (fuente ≤ 300 y localización ≤ 200; calidadTemario)

ROOT = pathlib.Path(__file__).resolve().parents[2]

SI_URL = 'https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf'
SI_NOMBRE = 'CTE DB SI'
SI_VERSION = ('DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; '
              'CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…)')
OIT_URL = 'https://www.insst.es/documents/94886/162520/Cap%C3%ADtulo%2041.%20Incendios.pdf'
OIT_NOMBRE = 'INSST, Enciclopedia de Salud y Seguridad en el Trabajo (OIT), Tomo II, Capítulo 41 «Incendios»'

# (fuente, página del PDF, localización, apartado, concepto, respuesta literal)
F = [
    # ===================== Enciclopedia OIT (INSST), cap. 41 =====================
    # --- pág. 41.3: incendio en espacio cerrado ---
    ('OIT', 3, 'pág. 41.3, «Velocidad de combustión y velocidad de liberación de calor»', 'Inicio, desarrollo y propagación',
     'Según la Enciclopedia OIT del INSST, cuando se produce un incendio en un espacio cerrado, ¿qué hacen los gases calientes que emergen de él?',
     'los gases calientes que emergen del mismo (impulsados por la flotabilidad) se quedan debajo del techo, calentando las superficies superiores del recinto.'),
    ('OIT', 3, 'pág. 41.3, «Velocidad de combustión y velocidad de liberación de calor»', 'Inicio, desarrollo y propagación',
     'Según la Enciclopedia OIT del INSST, en un incendio en un recinto, ¿qué efecto tienen la capa de humo y las superficies calientes sobre el combustible?',
     'La capa de humo resultante y las superficies calientes irradian calor hacia la parte inferior del recinto, especialmente hacia la superficie de combustible, y aumentan así la velocidad de combustión'),
    ('OIT', 3, 'pág. 41.3, «Velocidad de combustión y velocidad de liberación de calor»', 'Inicio, desarrollo y propagación',
     'Según la Enciclopedia OIT del INSST, ¿qué provoca el calor adicional radiado desde la parte superior del recinto y en qué recintos se produce el fenómeno de descarga?',
     'Esta reacción adicional provoca un aumento considerable de la velocidad de combustión, así como un fenómeno de descarga en los recintos cerrados en que existe un suministro adecuado de aire y una cantidad suficiente de combustible para mantener el incendio'),
    ('OIT', 3, 'pág. 41.3, «Velocidad de combustión y velocidad de liberación de calor»', 'Riesgos para las personas',
     'Según la Enciclopedia OIT del INSST, a medida que aumentan las proporciones de un incendio, ¿qué más se incrementa además de la velocidad de liberación de calor?',
     'no sólo se incrementa la velocidad de liberación de calor, sino también la velocidad de aparición de los “productos de combustión”, que contienen sustancias tóxicas y humo formado por partículas, cuyo volumen aumentará a medida que disminuye la ventilación en el recinto cerrado.'),
    # --- pág. 41.6: oxígeno en el recinto y reavivamiento ---
    ('OIT', 6, 'pág. 41.6, «Cortar el suministro de aire»', 'Inicio, desarrollo y propagación',
     'Según la Enciclopedia OIT del INSST, en un incendio que lleve ardiendo cierto tiempo, ¿con qué concentración de oxígeno puede mantenerse aún la llama?',
     'en un incendio que lleve ardiendo cierto tiempo, la llama se mantendrá aún en concentraciones bajas, próximas al 7 %.'),
    ('OIT', 6, 'pág. 41.6, «Cortar el suministro de aire»', 'Precauciones en la extinción y la ventilación',
     'Según la Enciclopedia OIT del INSST, ¿cómo puede controlarse un incendio en una habitación limitando el oxígeno?',
     'Un incendio en una habitación puede ser controlado e incluso llegar a autoextinguirse si se limita el suministro de oxígeno manteniendo puertas y ventanas cerradas.'),
    ('OIT', 6, 'pág. 41.6, «Cortar el suministro de aire»', 'Inicio, desarrollo y propagación',
     'Según la Enciclopedia OIT del INSST, en una habitación cerrada en la que se apagan las llamas por falta de oxígeno, ¿qué sigue ocurriendo?',
     'Las llamas se apagarán, pero la combustión sin llama continuará con concentraciones de oxígeno mucho más bajas.'),
    ('OIT', 6, 'pág. 41.6, «Cortar el suministro de aire»', 'Precauciones en la extinción y la ventilación',
     'Según la Enciclopedia OIT del INSST, ¿qué puede producirse si se deja entrar aire en la habitación del incendio antes de que se haya enfriado lo suficiente?',
     'Si se deja entrar aire al abrir una puerta o romper una ventana antes de que la habitación se haya enfriado lo suficiente, puede producirse un fuerte reavivamiento del incendio'),
    ('OIT', 6, 'pág. 41.6, «Insuflar aire»', 'Estrategia, táctica y operativa',
     'Según la Enciclopedia OIT del INSST, ¿cómo varía la facilidad de extinción de un incendio a medida que progresa?',
     'la facilidad de extinción de un incendio disminuye rápidamente a medida que éste progresa.'),
    # --- pág. 41.7: explosión dentro de un edificio ---
    ('OIT', 7, 'pág. 41.7, «Explosiones»', 'Riesgos para las edificaciones',
     'Según la Enciclopedia OIT del INSST, ¿qué daños puede causar la explosión de una mezcla inflamable formada dentro de un edificio y cuándo?',
     'Cuando se forma una mezcla inflamable dentro de un edificio, la explosión puede llegar a ocasionar daños estructurales importantes o incluso su destrucción total, si la explosión no se dirige hacia el exterior a través de aberturas originadas en las primeras fases de la explosión (p. ej. rotura de las ventanas).'),
    # --- pág. 41.20: protección pasiva, estructura y compartimentación ---
    ('OIT', 20, 'pág. 41.20, «Limitación de los incendios por compartimentación»', 'Estrategia, táctica y operativa',
     'Según la Enciclopedia OIT del INSST, ¿de qué tipo pueden ser las operaciones en un incendio y cuál es la máxima prioridad en cualquier operación contra incendios?',
     'En un incendio, las operaciones pueden ser de rescate, control del incendio y protección de los bienes, siendo la máxima prioridad en cualquier operación contra incendios la de garantizar la evacuación de todos los ocupantes del edificio antes de la aparición de situaciones críticas.'),
    ('OIT', 20, 'pág. 41.20, «Diseño estructural basado en clasificaciones y en cálculos»', 'Riesgos para las edificaciones',
     'Según la Enciclopedia OIT del INSST, ¿qué es la resistencia estándar contra incendios de un elemento?',
     'La resistencia estándar contra incendios es el tiempo que un elemento puede resistir el fuego sin derrumbarse.'),
    ('OIT', 20, 'pág. 41.20, «Diseño estructural basado en clasificaciones y en cálculos»', 'Riesgos para las edificaciones',
     'Según la Enciclopedia OIT del INSST, ¿qué se considera en los cálculos relativos a incendios naturales respecto de la estructura?',
     'En los cálculos relativos a incendios naturales se considera que los elementos estructurales (fundamentales para la estabilidad del edificio) y toda la estructura no deben derrumbarse durante todo el proceso de incendio ni durante su enfriamiento posterior.'),
    ('OIT', 20, 'pág. 41.20, «Compartimentación»', 'Compartimentación y propagación interior',
     'Según la Enciclopedia OIT del INSST, ¿qué es un compartimiento contra incendios?',
     'Un compartimiento contra incendios es un espacio dentro de un edificio que puede comprender uno o varios pisos y que está delimitado por elementos separadores, de forma que, en caso de incendio, éste no pueda propagarse fuera de él.'),
    ('OIT', 20, 'pág. 41.20, «Compartimentación»', 'Compartimentación y propagación interior',
     'Según la Enciclopedia OIT del INSST, ¿por qué es importante la compartimentación?',
     'La compartimentación es importante para evitar que el fuego se propague a espacios demasiado grandes o a todo el edificio.'),
    ('OIT', 20, 'pág. 41.20, «Compartimentación»', 'Compartimentación y propagación interior',
     'Según la Enciclopedia OIT del INSST, ¿qué deben resistir los elementos separadores que limitan un compartimiento?',
     'Los elementos separadores que limitan el compartimiento deben resistir el máximo incendio posible o contener el fuego hasta que los ocupantes puedan ser evacuados.'),
    ('OIT', 20, 'pág. 41.20, «Integridad estructural durante un incendio»', 'Riesgos para las edificaciones',
     'Según la Enciclopedia OIT del INSST, ¿qué se trata de conseguir con la exigencia de mantenimiento de la integridad estructural durante un incendio?',
     'Con la exigencia de mantenimiento de la integridad estructural durante un incendio se trata de evitar el derrumbamiento de la estructura y garantizar la capacidad de los elementos separadores de evitar la ignición y la propagación de la llama a los espacios colindantes.'),
    ('OIT', 20, 'pág. 41.20, «Acabado interior»', 'Inicio, desarrollo y propagación',
     'Según la Enciclopedia OIT del INSST, ¿en qué cuatro aspectos se relaciona el acabado interior con los incendios?',
     'El acabado interior se relaciona con los incendios en cuatro aspectos: puede aumentar la velocidad del incendio hasta alcanzar condiciones de descarga, puede incrementar el incendio propagando la llama, puede aumentar la liberación de calor al añadir combustible y puede producir humo y gases tóxicos.'),
    ('OIT', 20, 'pág. 41.20, «Propagación del humo»', 'Riesgos para las personas',
     'Según la Enciclopedia OIT del INSST, ¿qué se considera actualmente el máximo factor de riesgo en un incendio?',
     'Actualmente se considera que, en un incendio, el humo es el máximo factor de riesgo'),
    ('OIT', 20, 'pág. 41.20, «Propagación del humo»', 'Ventilación de humos y gases',
     'Según la Enciclopedia OIT del INSST, ¿qué puede ocurrir con los huecos de la escalera y de los ascensores cuando se declara un incendio en un edificio?',
     'Los huecos de la escalera y de los ascensores pueden verse invadidos por el humo, bloqueando la evacuación y dificultando la extinción del incendio.'),
    ('OIT', 20, 'pág. 41.20, «Propagación del humo»', 'Ventilación de humos y gases',
     'Según la Enciclopedia OIT del INSST, ¿qué fuerzas de desplazamiento del humo se incluyen?',
     'Entre las fuerzas de desplazamiento del humo se incluyen el tiro natural, la flotabilidad de los gases de combustión, el efecto del viento, los sistemas de ventilación y el efecto de pistón de los ascensores.'),
    ('OIT', 20, 'pág. 41.20, «Propagación del humo»', 'Edificios de gran altura',
     'Según la Enciclopedia OIT del INSST, ¿qué fenómeno se conoce como tiro natural?',
     'La fuerza de flotabilidad hace que el aire ascienda por los huecos de los ascensores, fenómeno conocido como tiro natural'),
    # --- pág. 41.21: humo y evacuación ---
    ('OIT', 21, 'pág. 41.21, «Evacuación de los ocupantes»', 'Riesgos para las personas',
     'Según la Enciclopedia OIT del INSST, ¿qué efectos tiene el humo en el edificio durante la evacuación?',
     'El humo limita la visibilidad en el edificio y crea un ambiente irrespirable.'),
    ('OIT', 21, 'pág. 41.21, «Propagación del humo»', 'Ventilación de humos y gases',
     'Según la Enciclopedia OIT del INSST, ¿cómo se comporta el humo a elevada temperatura en un incendio?',
     'En un incendio, el humo a elevada temperatura flota por su baja densidad.'),
    ('OIT', 21, 'pág. 41.21, «Propagación del humo»', 'Edificios de gran altura',
     'Según la Enciclopedia OIT del INSST, ¿qué es el efecto de pistón en los ascensores?',
     'No debe olvidarse el efecto de pistón en los ascensores, pues cuando un ascensor se desplaza en su caja, se producen presiones transitorias.'),
    ('OIT', 21, 'pág. 41.21, «Propagación del humo»', 'Ventilación de humos y gases',
     'Según la Enciclopedia OIT del INSST, ¿qué riesgo plantea el sistema HVAC cuando se inicia un incendio en una zona desocupada y cómo debe diseñarse?',
     'Cuando se inicia un incendio en una zona desocupada de un edificio, este sistema HVAC puede transportar el humo a otro espacio habitado, por lo que debe diseñarse de forma que, en caso de incendio, la ventilación se apague o el sistema pase a un modo especial de control de humo.'),
    ('OIT', 21, 'pág. 41.21, «Propagación del humo»', 'Técnicas de ventilación',
     'Según la Enciclopedia OIT del INSST, ¿mediante qué mecanismos puede controlarse el movimiento del humo?',
     'El movimiento del humo puede controlarse mediante mecanismos de compartimentación, dilución, flujo de aire, presurización o flotabilidad.'),
    ('OIT', 21, 'pág. 41.21, «Diseño de las vías de escape»', 'Riesgos para las personas',
     'Según la Enciclopedia OIT del INSST, ¿cuáles son las tres fases de una evacuación?',
     'Las tres fases de una evacuación son: aviso, reacción y evacuación.'),
    ('OIT', 21, 'pág. 41.21, «Diseño de las vías de escape»', 'Riesgos para las personas',
     'Según la Enciclopedia OIT del INSST, ¿en función de qué deben proyectarse los recorridos de evacuación?',
     'Los recorridos de evacuación deben proyectarse en función del peligro del incendio, ya que cuanto mayor sea el peligro, menor debe ser la distancia hasta la salida de emergencia.'),
    # --- pág. 41.22: vías de escape y ascensores en edificios altos ---
    ('OIT', 22, 'pág. 41.22, «Diseño de las vías de escape»', 'Riesgos para las personas',
     'Según la Enciclopedia OIT del INSST, ¿cuántas vías de escape alternativas debería haber como mínimo y por qué?',
     'Debería haber, como mínimo, una vía de escape alternativa, dado que, por ejemplo, el incendio, el humo y las características de los ocupantes pueden llegar a impedir el uso de las vías de escape.'),
    ('OIT', 22, 'pág. 41.22, «Comportamiento humano en caso de incendio»', 'Riesgos para las personas',
     'Según la Enciclopedia OIT del INSST, ¿con qué frecuencia se producen los episodios de comportamiento desadaptado o de pánico en un incendio?',
     'los episodios de comportamiento desadaptado o de pánico se producen raras veces y en condiciones específicas.'),
    ('OIT', 22, 'pág. 41.22, «Sistemas de transporte en edificios»', 'Edificios de gran altura',
     'Según la Enciclopedia OIT del INSST, ¿qué papel tiene el ascensor en las operaciones de lucha contra incendios en los edificios altos?',
     'un ascensor es una herramienta necesaria en las operaciones de lucha contraincendios en los edificios altos.'),
    ('OIT', 22, 'pág. 41.22, «Sistemas de transporte en edificios»', 'Edificios de gran altura',
     'Según la Enciclopedia OIT del INSST, ¿por qué el hueco del ascensor puede agravar los problemas de seguridad en un incendio?',
     'el hueco del ascensor actúa como una chimenea debido al tiro natural del humo caliente y los gases del incendio. Esto suele dar lugar a un ascenso del humo y de los productos de combustión desde los niveles inferiores del edificio a los superiores.'),
    ('OIT', 22, 'pág. 41.22, «Sistemas de transporte en edificios»', 'Edificios de gran altura',
     'Según la Enciclopedia OIT del INSST, entre las razones por las que es peligroso usar los ascensores en un incendio, ¿qué puede ocurrir con la electricidad?',
     'La electricidad puede fallar en cualquier momento durante el incendio, dejando a las personas atrapadas en el ascensor'),
    # --- pág. 41.23: detección, control de humos y primera medida ---
    ('OIT', 23, 'pág. 41.23, «Sistemas de detección de incendios y de alarma»', 'Edificios de gran altura',
     'Según la Enciclopedia OIT del INSST, ¿por qué la alarma de un sistema de detección es especialmente importante en edificios grandes o de gran altura?',
     'Esto es especialmente importante en edificios grandes o de gran altura, donde es difícil para la mayoría de los ocupantes saber si se ha iniciado un incendio en la estructura, y es bastante improbable o imposible que un ocupante pueda avisar a todos los demás.'),
    ('OIT', 23, 'pág. 41.23, «Sistemas de control de humos»', 'Técnicas de ventilación',
     'Según la Enciclopedia OIT del INSST, ¿para qué pueden utilizarse los sistemas de control de humos?',
     'Para reducir el peligro de que, en caso de incendio, el humo se introduzca en las vías de escape durante la evacuación, pueden utilizarse sistemas de control de humos.'),
    ('OIT', 23, 'pág. 41.23, «Sistemas de control de humos»', 'Técnicas de ventilación',
     'Según la Enciclopedia OIT del INSST, ¿qué sistemas se utilizan por lo general para el control de humos y para qué suele utilizarse este método?',
     'Por lo general, se utilizan sistemas mecánicos de ventilación para introducir aire fresco en las vías de escape. Este método suele utilizarse para presurizar los huecos de la escalera o edificios con patios, y mejorar así el nivel de seguridad personal.'),
    ('OIT', 23, 'pág. 41.23, «Extintores portátiles y mangueras»', 'Estrategia, táctica y operativa',
     'Según la Enciclopedia OIT del INSST, en cualquier incendio, sea cual fuere su tamaño, ¿cuál es siempre la primera medida?',
     'En cualquier incendio, sea cual fuere su tamaño, la primera medida que hay que tomar es siempre avisar a los demás ocupantes del edificio y pedir ayuda a un centro de bomberos profesional.'),
    # --- pág. 41.27: evacuaciones y rescates masivos ---
    ('OIT', 27, 'pág. 41.27, «Organización de la lucha contra incendios»', 'Estrategia, táctica y operativa',
     'Según la Enciclopedia OIT del INSST, ¿cuándo será necesario realizar evacuaciones u operaciones de rescate masivas en un incendio?',
     'Cuando en un incendio exista la posibilidad de que el humo liberado por el material en combustión o el propio fuego alcance a otras partes del inmueble y/o deje a personas atrapadas, será necesario realizar evacuaciones u operaciones de rescate masivas.'),

    # ===================== CTE DB SI (codigotecnico.org, versión 4 marzo 2025) =====================
    # --- SI 1, apdo. 1: compartimentación en sectores de incendio ---
    ('SI', 10, 'SI 1, apdo. 1.1, pág. 10', 'Compartimentación y propagación interior',
     'Según el DB SI, ¿cuándo pueden duplicarse las superficies máximas de los sectores de incendio de la tabla 1.1?',
     'Las superficies máximas indicadas en dicha tabla para los sectores de incendio pueden duplicarse cuando estén protegidos con una instalación automática de extinción.'),
    ('SI', 10, 'SI 1, apdo. 1.4, pág. 10', 'Compartimentación y propagación interior',
     'Según el DB SI, ¿qué deben disponer los ascensores en cada acceso cuando comunican sectores de incendio diferentes?',
     'Los ascensores dispondrán en cada acceso, o bien de puertas E 30 (*) o bien de un vestíbulo de independencia con una puerta EI2 30-C5, excepto en zonas de riesgo especial o de uso Aparcamiento, en las que se debe disponer siempre el citado vestíbulo.'),
    ('SI', 11, 'SI 1, apdo. 1, tabla 1.1 (Residencial Vivienda), pág. 11', 'Incendios en vivienda',
     'Según la tabla 1.1 del DB SI, en uso Residencial Vivienda, ¿qué resistencia al fuego mínima deben tener los elementos que separan viviendas entre sí?',
     'Los elementos que separan viviendas entre sí deben ser al menos EI 60.'),
    ('SI', 12, 'SI 1, apdo. 1, tabla 1.1 (Aparcamiento), pág. 12', 'Aparcamientos subterráneos',
     'Según la tabla 1.1 del DB SI, ¿cuándo debe un aparcamiento constituir un sector de incendio diferenciado y cómo debe comunicarse con los otros usos?',
     'Debe constituir un sector de incendio diferenciado cuando esté integrado en un edificio con otros usos. Cualquier comunicación con ellos se debe hacer a través de un vestíbulo de independencia.'),
    ('SI', 12, 'SI 1, apdo. 1, tabla 1.1 (Aparcamiento), pág. 12', 'Aparcamientos subterráneos',
     'Según la tabla 1.1 del DB SI, ¿cómo deben compartimentarse los aparcamientos robotizados situados debajo de otro uso?',
     'Los aparcamientos robotizados situados debajo de otro uso estarán compartimentados en sectores de incendio que no excedan de 10.000 m3.'),
    ('SI', 12, 'SI 1, apdo. 1, tabla 1.1, nota (2), pág. 12', 'Aparcamientos subterráneos',
     'Según la nota (2) de la tabla 1.1 del DB SI, ¿cómo se consideran los aparcamientos convencionales que no exceden de 100 m2?',
     'Los aparcamientos convencionales que no excedan de 100 m2 se consideran locales de riesgo especial bajo.'),
    # --- SI 1, apdos. 2 y 3: zonas de riesgo especial, espacios ocultos y pasos de instalaciones ---
    ('SI', 16, 'SI 1, apdo. 2, tabla 2.2, nota (3), pág. 16', 'Riesgos para las edificaciones',
     'Según el DB SI, cuando el techo de una zona de riesgo especial separa de una planta superior, ¿qué resistencia al fuego debe tener?',
     'Cuando el techo separe de una planta superior debe tener al menos la misma resistencia al fuego que se exige a las paredes, pero con la característica REI en lugar de EI, al tratarse de un elemento portante y compartimentador de incendios.'),
    ('SI', 16, 'SI 1, apdo. 3.1, pág. 16', 'Compartimentación y propagación interior',
     'Según el DB SI, ¿qué continuidad debe tener la compartimentación contra incendios en los espacios ocultos (patinillos, cámaras, falsos techos, suelos elevados)?',
     'La compartimentación contra incendios de los espacios ocupables debe tener continuidad en los espacios ocultos, tales como patinillos, cámaras, falsos techos, suelos elevados, etc., salvo cuando éstos estén compartimentados respecto de los primeros al menos con la misma resistencia al fuego, pudiendo reducirse ésta a la mitad en los registros para mantenimiento.'),
    ('SI', 16, 'SI 1, apdo. 3.2, pág. 16', 'Compartimentación y propagación interior',
     'Según el DB SI, ¿dónde debe mantenerse la resistencia al fuego de los elementos de compartimentación y qué penetraciones se excluyen?',
     'La resistencia al fuego requerida a los elementos de compartimentación de incendios se debe mantener en los puntos en los que dichos elementos son atravesados por elementos de las instalaciones, tales como cables, tuberías, conducciones, conductos de ventilación, etc., excluidas las penetraciones cuya sección de paso no exceda de 50 cm².'),
    ('SI', 17, 'SI 1, apdo. 3.2 a), pág. 17', 'Compartimentación y propagación interior',
     'Según el DB SI, ¿cuál es la primera alternativa para mantener la resistencia al fuego en el paso de instalaciones a través de elementos de compartimentación?',
     'Disponer un elemento que, en caso de incendio, obture automáticamente la sección de paso y garantice en dicho punto una resistencia al fuego al menos igual a la del elemento atravesado'),
    # --- SI 2: propagación exterior ---
    ('SI', 19, 'SI 2, apdo. 1.1, pág. 19', 'Propagación exterior',
     'Según el DB SI, ¿qué resistencia al fuego mínima deben tener los elementos verticales separadores de otro edificio?',
     'Los elementos verticales separadores de otro edificio deben ser al menos EI 120.'),
    ('SI', 19, 'SI 2, apdo. 1.2, pág. 19', 'Propagación exterior',
     'Según el DB SI, para limitar la propagación exterior horizontal del incendio por fachada, ¿cómo deben estar separados los puntos de fachada que no sean al menos EI 60?',
     'los puntos de sus fachadas que no sean al menos EI 60 deben estar separados la distancia d en proyección horizontal que se indica a continuación, como mínimo, en función del ángulo α formado por los planos exteriores de dichas fachadas.'),
    ('SI', 20, 'SI 2, apdo. 1.3, pág. 20', 'Propagación exterior',
     'Según el DB SI, para limitar la propagación vertical del incendio por fachada entre dos sectores de incendio, ¿qué debe cumplir la fachada?',
     'dicha fachada debe ser al menos EI 60 en una franja de 1 m de altura, como mínimo, medida sobre el plano de la fachada (véase figura 1.7).'),
    ('SI', 20, 'SI 2, apdo. 1.3, pág. 20', 'Propagación exterior',
     'Según el DB SI, ¿cuándo puede reducirse la altura de la franja EI 60 de fachada que limita la propagación vertical?',
     'En caso de existir elementos salientes aptos para impedir el paso de las llamas, la altura de dicha franja podrá reducirse en la dimensión del citado saliente (véase figura 1.8).'),
    ('SI', 20, 'SI 2, apdo. 1.4, pág. 20', 'Propagación exterior',
     'Según el DB SI, ¿qué clase de reacción al fuego deben tener los sistemas constructivos de fachada que ocupen más del 10 % de su superficie, en función de la altura total de la fachada?',
     'D-s3,d0 en fachadas de altura hasta 10 m; - C-s3,d0 en fachadas de altura hasta 18 m; - B-s3,d0 en fachadas de altura superior a 18 m.'),
    ('SI', 20, 'SI 2, apdo. 1.5, pág. 20', 'Propagación exterior',
     'Según el DB SI, ¿qué clasificación de reacción al fuego deben tener los sistemas de aislamiento situados en el interior de cámaras ventiladas, en función de la altura total de la fachada?',
     'D-s3,d0 en fachadas de altura hasta 10 m; - B-s3,d0 en fachadas de altura hasta 28 m; - A2-s3,d0 en fachadas de altura superior a 28 m.'),
    ('SI', 20, 'SI 2, apdo. 1.5, pág. 20', 'Propagación exterior',
     'Según el DB SI, ¿qué debe limitarse en las cámaras ventiladas de fachada y qué procedimiento se considera válido para ello?',
     'Debe limitarse el desarrollo vertical de las cámaras ventiladas de fachada en continuidad con los forjados resistentes al fuego que separan sectores de incendio. La inclusión de barreras E 30 se puede considerar un procedimiento válido para limitar dicho desarrollo vertical.'),
    ('SI', 20, 'SI 2, apdo. 2.1, pág. 20', 'Propagación exterior',
     'Según el DB SI, para limitar la propagación exterior del incendio por la cubierta, ¿qué resistencia al fuego debe tener la cubierta junto al edificio colindante?',
     'esta tendrá una resistencia al fuego REI 60, como mínimo, en una franja de 0,50 m de anchura medida desde el edificio colindante'),
    ('SI', 21, 'SI 2, apdo. 2.1, pág. 21', 'Propagación exterior',
     'Según el DB SI, ¿qué alternativa se admite a la franja de cubierta REI 60 sobre el encuentro con un elemento compartimentador?',
     'Como alternativa a la condición anterior puede optarse por prolongar la medianería o el elemento compartimentador 0,60 m por encima del acabado de la cubierta.'),
    # --- SI 3, apdo. 8: control del humo de incendio ---
    ('SI', 30, 'SI 3, apdo. 8.1, pág. 30', 'Ventilación de humos y gases',
     'Según el DB SI, ¿qué debe garantizar el sistema de control del humo de incendio en los casos en que es obligatorio?',
     'se debe instalar un sistema de control del humo de incendio capaz de garantizar dicho control durante la evacuación de los ocupantes, de forma que ésta se pueda llevar a cabo en condiciones de seguridad'),
    ('SI', 30, 'SI 3, apdo. 8.1 a), pág. 30', 'Aparcamientos subterráneos',
     'Según el DB SI, ¿qué zonas de uso Aparcamiento deben tener un sistema de control del humo de incendio?',
     'Zonas de uso Aparcamiento que no tengan la consideración de aparcamiento abierto;'),
    ('SI', 30, 'SI 3, apdo. 8.1 b), pág. 30', 'Ventilación de humos y gases',
     'Según el DB SI, ¿qué establecimientos de uso Comercial o Pública concurrencia deben tener un sistema de control del humo de incendio?',
     'Establecimientos de uso Comercial o Pública concurrencia cuya ocupación exceda de 1000 personas;'),
    ('SI', 30, 'SI 3, apdo. 8.1 c), pág. 30', 'Ventilación de humos y gases',
     'Según el DB SI, ¿cuándo deben tener los atrios un sistema de control del humo de incendio?',
     'Atrios, cuando su ocupación en el conjunto de las zonas y plantas que constituyan un mismo sector de incendio, exceda de 500 personas, o bien cuando esté previsto para ser utilizado para la evacuación de más de 500 personas.'),
    ('SI', 30, 'SI 3, apdo. 8.2 a), pág. 30', 'Aparcamientos subterráneos',
     'Según el DB SI, en aparcamientos con ventilación mecánica, ¿qué caudal debe extraer el sistema y cómo debe activarse?',
     'El sistema debe ser capaz de extraer un caudal de aire de 150 l/plaza·s con una aportación máxima de 120 l/plaza·s y debe activarse automáticamente en caso de incendio mediante una instalación de detección.'),
    ('SI', 31, 'SI 3, apdo. 8.2 b), pág. 31', 'Aparcamientos subterráneos',
     'Según el DB SI, en el control de humo de aparcamientos con ventilación mecánica, ¿qué clasificación deben tener los ventiladores?',
     'Los ventiladores, incluidos los de impulsión para vencer pérdidas de carga y/o regular el flujo, deben tener una clasificación F300 60.'),
    ('SI', 31, 'SI 3, apdo. 8.2 c), pág. 31', 'Aparcamientos subterráneos',
     'Según el DB SI, en el control de humo de aparcamientos con ventilación mecánica, ¿qué clasificación deben tener los conductos?',
     'Los conductos que transcurran por un único sector de incendio deben tener una clasificación E300 60. Los que atraviesen elementos separadores de sectores de incendio deben tener una clasificación EI 60.'),
    # --- Anejo SI A: terminología ---
    ('SI', 42, 'anejo SI A, «Altura de evacuación», pág. 42', 'Edificios de gran altura',
     'Según el anejo SI A del DB SI, ¿qué es la altura de evacuación?',
     'Máxima diferencia de cotas entre un origen de evacuación y la salida de edificio que le corresponda.'),
    ('SI', 42, 'anejo SI A, «Aparcamiento abierto», pág. 42', 'Aparcamientos subterráneos',
     'Según el anejo SI A del DB SI, ¿qué área abierta deben presentar las fachadas de un aparcamiento abierto?',
     'Sus fachadas presentan en cada planta un área total permanentemente abierta al exterior no inferior a 1/20 de su superficie construida, de la cual al menos 1/40 está distribuida de manera uniforme entre las dos paredes opuestas que se encuentren a menor distancia;'),
    ('SI', 42, 'anejo SI A, «Ascensor de emergencia», pág. 42', 'Edificios de gran altura',
     'Según el anejo SI A del DB SI, ¿qué capacidad, dimensiones y velocidad mínimas debe tener un ascensor de emergencia?',
     'Tendrá como mínimo una capacidad de carga de 630 kg, unas dimensiones de cabina de 1,10 m x 1,40 m, una anchura de paso de 1,00 m y una velocidad tal que permita realizar todo su recorrido en menos de 60 s.'),
    ('SI', 42, 'anejo SI A, «Ascensor de emergencia», pág. 42', 'Edificios de gran altura',
     'Según el anejo SI A del DB SI, ¿qué debe provocar la activación del pulsador «USO EXCLUSIVO BOMBEROS» del ascensor de emergencia?',
     'La activación del pulsador debe provocar el envío del ascensor a la planta de acceso y permitir su maniobra exclusivamente desde la cabina.'),
    ('SI', 42, 'anejo SI A, «Ascensor de emergencia», pág. 42', 'Edificios de gran altura',
     'Según el anejo SI A del DB SI, ¿qué autonomía mínima debe tener la fuente propia de energía del ascensor de emergencia?',
     'En caso de fallo del abastecimiento normal, la alimentación eléctrica al ascensor pasará a realizarse de forma automática desde una fuente propia de energía que disponga de una autonomía de 1 h como mínimo.'),
    ('SI', 42, 'anejo SI A, «Ascensor de emergencia», pág. 42', 'Edificios de gran altura',
     'Según el anejo SI A del DB SI, ¿cómo se determina el número necesario de ascensores de emergencia?',
     'El número necesario de ascensores de emergencia se determinará en función de la previsión de ocupantes en la totalidad del edificio, a razón de un ascensor de emergencia accesible por cada mil ocupantes o fracción.'),
    ('SI', 43, 'anejo SI A, «Atrio», pág. 43', 'Ventilación de humos y gases',
     'Según el anejo SI A del DB SI, ¿qué es un atrio?',
     'Espacio diáfano con altura equivalente a la de varias plantas del edificio comunicadas con dicho espacio mediante huecos, ventanas, balcones, pasillos abiertos, etc.'),
    ('SI', 44, 'anejo SI A, «Escalera especialmente protegida», pág. 44', 'Edificios de gran altura',
     'Según el anejo SI A del DB SI, ¿qué es una escalera especialmente protegida?',
     'Escalera que reúne las condiciones de escalera protegida y que además dispone de un vestíbulo de independencia diferente en cada uno de sus accesos desde cada planta.'),
    ('SI', 44, 'anejo SI A, «Escalera protegida», condición 1, pág. 44', 'Compartimentación y propagación interior',
     'Según el anejo SI A del DB SI, ¿cómo debe estar compartimentado el recinto de una escalera protegida?',
     'Es un recinto destinado exclusivamente a circulación y compartimentado del resto del edificio mediante elementos separadores EI 120.'),
    ('SI', 45, 'anejo SI A, «Escalera protegida», condición 4 a), pág. 45', 'Técnicas de ventilación',
     'Según el anejo SI A del DB SI, ¿qué superficie de ventilación natural debe tener una escalera protegida para su protección frente al humo?',
     'Ventilación natural mediante ventanas practicables o huecos abiertos al exterior con una superficie útil de ventilación de al menos 1 m² en cada planta.'),
    ('SI', 45, 'anejo SI A, «Escalera protegida», condición 4 b), pág. 45', 'Técnicas de ventilación',
     'Según el anejo SI A del DB SI, si la escalera protegida se ventila con dos conductos independientes, ¿qué sección útil total deben tener?',
     'la superficie de la sección útil total es de 50 cm² por cada m3 de recinto en cada planta, tanto para la entrada como para la salida de aire'),
    ('SI', 45, 'anejo SI A, «Espacio exterior seguro», condición 4, pág. 45', 'Estrategia, táctica y operativa',
     'Según el anejo SI A del DB SI, además de la dispersión de los ocupantes, ¿qué debe permitir un espacio exterior seguro respecto del calor y el humo?',
     'Permite una amplia disipación del calor, del humo y de los gases producidos por el incendio.'),
    ('SI', 45, 'anejo SI A, «Espacio exterior seguro», condición 5, pág. 45', 'Estrategia, táctica y operativa',
     'Según el anejo SI A del DB SI, ¿qué acceso debe permitir un espacio exterior seguro?',
     'Permite el acceso de los efectivos de bomberos y de los medios de ayuda a los ocupantes que, en cada caso, se consideren necesarios.'),
    ('SI', 46, 'anejo SI A, «Fuego totalmente desarrollado», pág. 46', 'Inicio, desarrollo y propagación',
     'Según el anejo SI A del DB SI, ¿qué es un fuego totalmente desarrollado?',
     'Estado en el que todas las superficies combustibles existentes en un determinado espacio participan en el fuego (UNE-EN 1991-1-2:2004).'),
    ('SI', 46, 'anejo SI A, «Fuego localizado», pág. 46', 'Inicio, desarrollo y propagación',
     'Según el anejo SI A del DB SI, ¿qué es un fuego localizado?',
     'Fuego que sólo afecta a una zona limitada de la carga de fuego del sector de incendio'),
    ('SI', 46, 'anejo SI A, «Pasillo protegido», pág. 46', 'Técnicas de ventilación',
     'Según el anejo SI A del DB SI, si un pasillo protegido se ventila mediante ventanas o huecos, ¿qué superficie de ventilación mínima debe tener?',
     'Si su ventilación es mediante ventanas o huecos, su superficie de ventilación debe ser como mínimo 0,2L m², siendo L la longitud del pasillo en m.'),
    ('SI', 49, 'anejo SI A, «Sector de incendio», pág. 49', 'Compartimentación y propagación interior',
     'Según el anejo SI A del DB SI, ¿qué es un sector de incendio?',
     'Espacio de un edificio separado de otras zonas del mismo por elementos constructivos delimitadores resistentes al fuego durante un período de tiempo determinado, en el interior del cual se puede confinar (o excluir) el incendio para que no se pueda propagar a (o desde) otra parte del edificio.'),
    ('SI', 49, 'anejo SI A, «Sistema de presión diferencial», pág. 49', 'Técnicas de ventilación',
     'Según el anejo SI A del DB SI, ¿qué es un sistema de presión diferencial?',
     'Sistema de ventiladores, conductos, aberturas y otros elementos característicos previstos con el propósito de generar una presión más baja en la zona del incendio que en el espacio protegido'),
    ('SI', 49, 'anejo SI A, «Tiempo equivalente de exposición al fuego», pág. 49', 'Riesgos para las edificaciones',
     'Según el anejo SI A del DB SI, ¿qué es el tiempo equivalente de exposición al fuego?',
     'Es el tiempo de exposición a la curva normalizada tiempo-temperatura que se supone que tiene un efecto térmico igual al de un incendio real en el sector de incendio considerado'),
    ('SI', 51, 'anejo SI A, «Ventilación forzada», pág. 51', 'Técnicas de ventilación',
     'Según el anejo SI A del DB SI, ¿qué es la ventilación forzada?',
     'Extracción de humos mediante el uso de ventiladores mecánicos.'),
    ('SI', 51, 'anejo SI A, «Ventilación natural», pág. 51', 'Técnicas de ventilación',
     'Según el anejo SI A del DB SI, ¿qué es la ventilación natural?',
     'Extracción de humos basada en la fuerza ascensional de éstos debida a la diferencia de densidades entre masas de aire a diferentes temperaturas.'),
    ('SI', 51, 'anejo SI A, «Vestíbulo de independencia», pág. 51', 'Compartimentación y propagación interior',
     'Según el anejo SI A del DB SI, ¿qué resistencia al fuego deben tener las paredes y las puertas de un vestíbulo de independencia?',
     'Sus paredes serán EI 120. Sus puertas de paso entre los recintos o zonas a independizar tendrán la cuarta parte de la resistencia al fuego exigible al elemento compartimentador que separa dichos recintos y al menos EI2 30-C5.'),
]


def card(i: int, t: tuple) -> dict:
    src, pag, loc, apartado, concepto, respuesta = t
    if src == 'OIT':
        localizacion, fuente = cita(OIT_NOMBRE, loc, f'INSST-OIT-CAP41 (PDF de insst.es, sha256 5c847211…): {OIT_URL}#p{pag:02d}')
    else:
        localizacion = f'{SI_NOMBRE}, {loc}'
        fuente = f'{localizacion}. {SI_VERSION}: {SI_URL}#page={pag}'
    h = hashlib.sha256(f'T18|{concepto}|{respuesta}'.encode('utf8')).hexdigest()[:8].upper()
    return {'id': f'CPEI-T18-OF-{h}', 'orden': (i + 1) * 10, 'concepto': concepto, 'respuesta': respuesta,
            'fuente': fuente, 'localizacion': localizacion, 'apartado': apartado}


def main() -> None:
    cards = [card(i, t) for i, t in enumerate(F)]
    assert len({c['id'] for c in cards}) == len(cards)
    assert len({c['concepto'] for c in cards}) == len(cards)
    out = {'tema': 18, 'epigrafe': 'Incendios estructurales (anexo I de las bases, BOP de Badajoz nº 135, 17/07/2026)',
           'fuentes': {'SI': 'CTE-DBSI', 'OIT': 'INSST-OIT-CAP41'}, 'fichas': cards}
    (ROOT / 'data/tema18/tema18_fichas.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    meta = {
        'tema': 18,
        'title': 'Tema 18 · Incendios estructurales (CTE DB SI e INSST)',
        'count': len(cards),
        'source': 'CTE DB SI (codigotecnico.org, versión de 4 de marzo de 2025, RD 164/2025) e INSST, Enciclopedia OIT cap. 41; fichas literales',
    }
    ts = ('/** Tema 18 · Incendios estructurales. Fichas literales del DB SI del CTE vigente (codigotecnico.org, versión de 4 de marzo de 2025) y del\n'
          ' * capítulo 41 de la Enciclopedia OIT publicada por el INSST, cotejadas con scripts/verificar-t18-estructurales.py (feat/t18-estructurales, 02/11/2026).\n'
          ' * Generado por data/tema18/fichas_tema18.py: no editar a mano. */\n\n'
          'export type Tema18RecallCard = {\n  id: string;\n  orden: number;\n  concepto: string;\n  respuesta: string;\n'
          '  fuente: string;\n  localizacion: string;\n  apartado: string;\n};\n\n'
          f'export const TEMA18_RECALL_META = {json.dumps(meta, ensure_ascii=False, indent=2)} as const;\n\n'
          f'export const TEMA18_RECALL_CARDS: Tema18RecallCard[] = {json.dumps(cards, ensure_ascii=False, indent=2)};\n')
    (ROOT / 'src/data/tema18Recall.ts').write_text(ts, encoding='utf8')
    print(len(cards), 'fichas')


if __name__ == '__main__':
    main()
