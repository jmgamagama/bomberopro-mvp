#!/usr/bin/env python3
"""Fichas literales del Tema 8 «Teoría del fuego», lote 02 (feat/t8-fuego-lote02, 08/11/2026).

Genera data/tema08/tema08_lote02_fichas.json y src/data/tema8Lote02Recall.ts. Cada respuesta es un fragmento LITERAL y
seguido de la página citada del PDF oficial (INSST: Temas 33 y 41 del temario de Titulados Superiores, Enciclopedia OIT
cap. 41, NTP 379 y NTP 599; MITECO: manual «Evita el fuego... la diversidad es vida») o del bloque citado del texto
consolidado del BOE (RD 656/2017, ITC MIE APQ-0 y APQ-1; Ley 43/2003 de Montes).
Cotejo: python3 scripts/verificar-t8-lote02.py.

Uso: python3 data/tema08/fichas_tema08_lote02.py
"""
from __future__ import annotations

import hashlib
import json
import pathlib
import sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from citas_cortas import cita  # noqa: E402  (fuente ≤ 300 y localización ≤ 200; calidadTemario)

ROOT = pathlib.Path(__file__).resolve().parents[2]

# Fuentes PDF: clave -> (id de data/fuentes, nombre para la cita, versión/descripción, URL canónica)
PDF = {
    'T33': ('INSST-T33', 'INSST, Tema 33 «El riesgo de incendio (I)», temario de Titulados Superiores del INSST, parte 2 «Seguridad en el trabajo», v. abril 2025',
            'https://www.insst.es/documents/d/portal-insst/tema-33-el-riesgo-de-incendio-i-'),
    'T41': ('INSST-T41', 'INSST, Tema 41 «Explosiones» (RD 681/2003 y Guía técnica ATEX), temario de Titulados Superiores del INSST, parte 2 «Seguridad en el trabajo», v. 2026',
            'https://www.insst.es/documents/d/portal-insst/tema-41-explosiones'),
    'OIT': ('INSST-OIT-CAP41', 'INSST, Enciclopedia de Salud y Seguridad en el Trabajo (OIT), Tomo II, Capítulo 41 «Incendios», «La química y la física del fuego»',
            'https://www.insst.es/documents/94886/162520/Cap%C3%ADtulo%2041.%20Incendios.pdf'),
    'N379': ('INSST-NTP379', 'INSST, NTP 379 «Productos inflamables: variación de los parámetros de peligrosidad»',
             'https://www.insst.es/documents/94886/7873632/ntp_379.pdf'),
    'N599': ('INSST-NTP599', 'INSST, NTP 599 «Evaluación del riesgo de incendio: criterios»',
             'https://www.insst.es/documents/94886/7861730/ntp_599.pdf'),
    'MIT': ('MITECO-EVITA-FUEGO', 'MITECO, «Evita el fuego... la diversidad es vida», manual de orientación para docentes de la campaña escolar de prevención de incendios forestales',
            'https://www.miteco.gob.es/content/dam/miteco/es/biodiversidad/temas/incendios-forestales/dossier_tecnico_tcm30-153331.pdf'),
}
BOE = {
    'APQ': ('BOE-A-2017-8755', 'RD 656/2017, Reglamento de Almacenamiento de Productos Químicos', '25/07/2017'),
    'MONTES': ('BOE-A-2003-21339', 'Ley 43/2003, de Montes', '09/11/2024'),
}

A_COND = 'Condiciones y elementos del fuego'
A_TIPOS = 'Tipos de combustión'
A_COMB = 'Combustibles'
A_VEL = 'Velocidad y formas de propagación'
A_LIM = 'Límites y rango de inflamabilidad'
A_PI = 'Punto de inflamación y otras temperaturas'
A_CLAS = 'Clasificación de los fuegos'
A_EXP = 'Explosiones'

T33 = 'Según el INSST (tema «El riesgo de incendio»), '
T41 = 'Según el INSST (tema «Explosiones»), '
OIT = 'Según la Enciclopedia OIT del INSST, '
N379 = 'Según la NTP 379 del INSST, '
N599 = 'Según la NTP 599 del INSST, '
MIT = 'Según el manual del MITECO sobre incendios forestales, '
APQ0 = 'Según la ITC MIE APQ-0 (RD 656/2017), '
APQ1 = 'Según la ITC MIE APQ-1 (RD 656/2017), '

# (fuente, página del PDF o id de bloque BOE, localización, apartado, concepto, respuesta literal)
F = [
    # ===================== INSST, Tema 33 «El riesgo de incendio (I)» =====================
    ('T33', 1, 'apdo. 1.1 «Concepto de fuego», pág. 1', A_COND, T33 + '¿qué es el fuego?',
     'El fuego es una combustión (o reacción de combustiones) controlada en su duración y extensión espacial, que se caracteriza por la emisión de luz y calor acompañados de humos, llamas o ambos.'),
    ('T33', 1, 'introducción, pág. 1', A_COND, T33 + '¿qué se entiende por incendio?',
     'fuego no deseado ni controlado'),
    ('T33', 2, 'apdo. 1.2 «Formas de transmisión del calor en un incendio», pág. 2', A_VEL, T33 + '¿qué es la conducción?',
     'es la transmisión del calor a través de un cuerpo sólido cuando existe variación de temperatura entre distintos puntos de este'),
    ('T33', 2, 'apdo. 1.2 «Formas de transmisión del calor en un incendio», pág. 2', A_VEL, T33 + '¿en qué consiste el fenómeno de la convección en un incendio?',
     'el aire próximo al foco de calor, se calienta y comienza a ascender en virtud de que su peso es menor, a su vez el aire fresco, desplazado por el caliente y con un peso mayor, tiende a bajar con lo que se forman corrientes de aire de diferentes temperaturas'),
    ('T33', 2, 'apdo. 1.2 «Formas de transmisión del calor en un incendio», pág. 2', A_VEL, T33 + '¿qué ocurre por radiación cuando un fuego adquiere serias proporciones?',
     'Cuando un fuego adquiere serias proporciones, las llamas emiten radiación térmica a las superficies colindantes, consiguiendo que comiencen a arder.'),
    ('T33', 2, 'apdo. 1.3 «Cadena del incendio», pág. 2', A_COND, T33 + '¿cuántos elementos son necesarios para que se inicie un fuego y cómo deben coexistir?',
     'son tres y deben coexistir en el tiempo y en el espacio, dando lugar a lo que se conoce como “triángulo del fuego”'),
    ('T33', 2, 'apdo. 1.3 «Cadena del incendio», pág. 2', A_COND, T33 + '¿qué es el combustible?',
     'es la sustancia capaz de arder y que actuará como reductor, combinándose con la sustancia comburente en la reacción exotérmica.'),
    ('T33', 2, 'apdo. 1.3 «Cadena del incendio», pág. 2', A_COMB, T33 + '¿qué generará el combustible por el proceso de pirólisis?',
     'Por el proceso de pirólisis, el combustible generará iones o radicales libres.'),
    ('T33', 2, 'apdo. 1.3 «Cadena del incendio», pág. 2', A_COND, T33 + '¿qué es el comburente?',
     'es la sustancia oxidante y provoca o favorece la combustión al mezclarse por difusión con el combustible.'),
    ('T33', 2, 'apdo. 1.3 «Cadena del incendio», pág. 2', A_COND, T33 + '¿qué es la energía de activación?',
     'es el calor o energía suficiente, aportado por los focos de ignición, para que se inicie la combustión de la mezcla generada por el combustible y el comburente.'),
    ('T33', 3, 'apdo. 1.3 «Cadena del incendio», pág. 3', A_COND, T33 + '¿qué ocurre si se introduce en la reacción en cadena algún elemento químico que interfiera en ella?',
     'Si se introduce algún elemento químico que interfiera en esta reacción, esta se parará.'),
    ('T33', 3, 'apdo. 1.3 «Cadena del incendio», pág. 3', A_VEL, T33 + '¿por qué se origina fundamentalmente la propagación horizontal del incendio?',
     'La propagación horizontal se origina fundamentalmente por la disposición de los combustibles de forma que se favorezca la cadena alimentando y extendiendo el incendio'),
    ('T33', 3, 'apdo. 1.3 «Cadena del incendio», pág. 3', A_VEL, T33 + '¿qué es la propagación vertical y cómo puede provocarse?',
     'La propagación vertical es la propagación del incendio entre zonas a distinto nivel, y puede provocarse de forma ascendente por medio del calor de convección ya sea este natural o forzado o descendente por desplomes o derrames entre niveles.'),
    ('T33', 3, 'apdo. 2 «Clasificación de los fuegos en función de la naturaleza del combustible», pág. 3', A_CLAS, T33 + '¿qué naturaleza de combustible corresponde a la clase A (UNE-EN 2)?',
     'SÓLIDOS (normalmente orgánicos y con formación de brasas)'),
    ('T33', 3, 'apdo. 2 «Clasificación de los fuegos en función de la naturaleza del combustible», pág. 3', A_CLAS, T33 + '¿qué naturaleza de combustible corresponde a la clase B (UNE-EN 2)?',
     'LÍQUIDOS (y sólidos licuables)'),
    ('T33', 3, 'apdo. 2 «Clasificación de los fuegos en función de la naturaleza del combustible», pág. 3', A_CLAS, T33 + '¿qué ejemplos de combustible se dan para la clase A?',
     'Madera, papel, telas, gomas, corcho, trapos, caucho, etc.'),
    ('T33', 3, 'apdo. 2 «Clasificación de los fuegos en función de la naturaleza del combustible», pág. 3', A_CLAS, T33 + '¿qué ejemplos de combustible se dan para la clase B?',
     'Gasolina, petróleo, pintura, barnices, disolventes, alcohol, cera, etc.'),

    # ===================== INSST, Tema 41 «Explosiones» =====================
    ('T41', 1, 'introducción, «Concepto de explosión», pág. 1', A_EXP, T41 + '¿qué es la explosión o combustión explosiva?',
     'La explosión o combustión explosiva es una reacción química de oxidación de un material inflamable o combustible que se produce de forma muy rápida y que libera energía en forma de calor (reacción exotérmica).'),
    ('T41', 1, 'introducción, «Concepto de explosión», pág. 1', A_PI, T41 + '¿cuándo adquieren los líquidos combustibles la característica de inflamables?',
     'Los líquidos combustibles adquieren la característica de inflamables cuando se calientan a una temperatura igual o superior al punto de inflamación'),
    ('T41', 1, 'introducción, «Concepto de explosión», pág. 1', A_EXP, T41 + 'en una deflagración, ¿cómo avanza el frente de llama respecto del frente de presión?',
     'el frente de llama avanza por detrás del frente de presión'),
    ('T41', 1, 'introducción, «Concepto de explosión», pág. 1', A_EXP, T41 + 'en una detonación, ¿cómo avanzan el frente de llama y el frente de presión?',
     'el frente de llama y el frente de presión avanzan juntos'),
    ('T41', 1, 'introducción, «Concepto de explosión», pág. 1', A_EXP, T41 + '¿de qué factores depende que una explosión se comporte como deflagración o como detonación?',
     'la composición química de los materiales inflamables o combustibles, las condiciones de la iniciación o la geometría de la sustancia (confinamiento)'),
    ('T41', 2, 'introducción, «Efectos de las explosiones sobre las personas», pág. 2', A_EXP, T41 + '¿qué es el efecto primario de una explosión sobre las personas?',
     'resulta del efecto directo de la onda de presión en el cuerpo; se producen más daños en los órganos con contenido gaseoso (pulmones, etc.).'),
    ('T41', 4, 'apdo. 1, art. 2 del RD 681/2003 «Definición», pág. 4', A_EXP, T41 + '¿qué se entiende por atmósfera explosiva (ATEX)?',
     'mezcla con el aire, en condiciones atmosféricas, de sustancias inflamables en forma de gases, vapores, nieblas o polvos, en la que, tras una ignición, la combustión se propaga a la totalidad de la mezcla no quemada'),
    ('T41', 5, 'apdo. 1, art. 2 del RD 681/2003, condiciones para la explosión, pág. 5', A_EXP, T41 + '¿qué condición basta para que una sustancia en estado gaseoso pueda dar lugar a una explosión?',
     'En estado gaseoso (hidrógeno, metano, acetileno, butano), es suficiente con que la sustancia se mezcle adecuadamente con el aire.'),
    ('T41', 5, 'apdo. 1, art. 2 del RD 681/2003, condiciones para la explosión, pág. 5', A_EXP, T41 + '¿qué es necesario para que una sustancia en estado líquido pueda dar lugar a una explosión?',
     'En estado líquido (gasolina, gasóleo, acetona), es necesario que se emita una cantidad suficiente de vapor de la sustancia y se mezcle adecuadamente con el aire.'),
    ('T41', 5, 'apdo. 1, art. 2 del RD 681/2003, condiciones para la explosión, pág. 5', A_EXP, T41 + '¿qué es necesario para que una sustancia en estado sólido pueda dar lugar a una explosión?',
     'En estado sólido (sodio, harinas, …), es necesario que las partículas de la sustancia sean lo suficientemente pequeñas y estén adecuadamente suspendidas en el aire.'),
    ('T41', 5, 'apdo. 1, art. 2 del RD 681/2003, condiciones para la explosión, pág. 5', A_COMB, T41 + '¿qué es el polvo combustible?',
     'El polvo combustible es materia particulada finamente dividida que presenta un riesgo de incendio o explosión cuando se encuentra suspendida en el aire en una determinada concentración.'),
    ('T41', 5, 'apdo. 1, art. 2 del RD 681/2003, condiciones para la explosión, pág. 5', A_COMB, T41 + '¿cómo influye el tamaño de las partículas de polvo en la explosión?',
     'Cuanto más pequeñas sean las partículas, mayor será la probabilidad de inicio y propagación de una explosión.'),
    ('T41', 5, 'apdo. 1, art. 2 del RD 681/2003, condiciones para la explosión, pág. 5', A_LIM, T41 + '¿cuándo tiene propiedades explosivas una sustancia mezclada con el aire?',
     'una sustancia mezclada con el aire tiene propiedades explosivas si se encuentra en una concentración dentro de sus límites inferior y superior de explosividad; pero si la concentración está fuera de este rango, no se producirá la explosión.'),
    ('T41', 6, 'apdo. 1, art. 2 del RD 681/2003, condiciones para la explosión, pág. 6', A_EXP, T41 + '¿cuáles son las fuentes de ignición más habituales en entornos industriales?',
     'superficies calientes, llamas y gases calientes, chispas de origen mecánico, aparatos eléctricos, reacciones exotérmicas, descargas electrostáticas, etc.'),
    ('T41', 6, 'apdo. 1, art. 2 del RD 681/2003, condiciones para la explosión, pág. 6', A_COMB, T41 + '¿en qué grupos se clasifican las sustancias combustibles según su energía mínima de ignición (EMI)?',
     'Grupo I: gases (EMI bajas). - Grupo II: líquidos (EMI medias). - Grupo III: polvos combustibles (EMI altas).'),

    # ===================== INSST, Enciclopedia OIT, cap. 41 =====================
    ('OIT', 2, 'pág. 41.2, «La química y la física del fuego»', A_COND, OIT + '¿qué es un incendio?',
     'Un incendio es la manifestación de una combustión incontrolada.'),
    ('OIT', 2, 'pág. 41.2, «Llamas de difusión y de premezclado»', A_TIPOS, OIT + 'en una llama de difusión, ¿dónde se produce la combustión?',
     'produciéndose la combustión en aquellas zonas en que el combustible gaseoso y el aire se mezclan mediante un proceso de difusión'),
    ('OIT', 2, 'pág. 41.2, «Llamas de difusión y de premezclado»', A_TIPOS, OIT + '¿cuándo se produce una combustión de premezclado?',
     'cuando el gas y el aire se mezclan antes de la ignición y se produce una combustión de premezclado, siempre que el rango de concentración de la mezcla de gas y aire se encuentre entre los límites de inflamabilidad inferior y superior'),
    ('OIT', 2, 'pág. 41.2, «Llamas de difusión y de premezclado»', A_LIM, OIT + '¿qué mezcla de gas y aire es la que arde con mayor facilidad y por qué?',
     'La mezcla de tipo estequiométrico es la que arde con mayor facilidad, pues la proporción de oxígeno presente es la adecuada para quemar toda la sustancia combustible'),
    ('OIT', 2, 'pág. 41.2, «Llamas de difusión y de premezclado»', A_COMB, OIT + '¿en qué se diferencian los combustibles líquidos y los sólidos al generar los vapores que alimentan la llama?',
     'En los combustibles líquidos se trata de un simple proceso de evaporación, pero en los sólidos debe existir una cantidad suficiente de energía para lograr la descomposición química del combustible y romper las grandes moléculas de polímero en fragmentos más pequeños capaces de evaporarse y escapar de la superficie.'),
    ('OIT', 3, 'pág. 41.3, «Velocidad de combustión y velocidad de liberación de calor»', A_VEL, OIT + 'en la transferencia de calor desde la llama a la superficie del combustible, ¿qué mecanismos se combinan y cuál domina en incendios grandes?',
     'se combinan la convección y la radiación, aunque esta última es la que domina cuando el diámetro efectivo del incendio supera 1 m'),
    ('OIT', 3, 'pág. 41.3, «Velocidad de combustión y velocidad de liberación de calor»', A_VEL, OIT + '¿qué parámetro parece influir más en el comportamiento de combustión de un material?',
     'el parámetro que más influye en el comportamiento de combustión de un material (o de un conjunto de materiales) es la velocidad de liberación de calor (RHR)'),
    ('OIT', 3, 'pág. 41.3, «Ignición»', A_PI, OIT + '¿qué es el punto de ignición?',
     'Para producir un flujo de vapores capaz de mantener una llama de difusión es necesaria una temperatura ligeramente superior, conocida como punto de ignición.'),
    ('OIT', 3, 'pág. 41.3, «Ignición»', A_PI, OIT + 'en los sólidos combustibles, ¿dónde se encuentra normalmente el punto de ignición?',
     'El punto de ignición se encuentra normalmente por encima de 300 °C dependiendo del combustible.'),
    ('OIT', 4, 'pág. 41.4, «Ignición»', A_COMB, OIT + '¿por qué arden con gran facilidad los sólidos de espesores finos, como las virutas de madera?',
     'Los sólidos de espesores finos, como las virutas de madera, arden con gran facilidad porque tienen una masa térmica baja'),
    ('OIT', 4, 'pág. 41.4, «Fuentes de ignición»', A_PI, OIT + '¿qué se denomina ignición espontánea?',
     'si los vapores formados están suficientemente calientes (lo que supone que la temperatura de superficie sea muy superior al punto de ignición) pueden entrar en ignición de forma espontánea al mezclarse con el aire. Este proceso se denomina ignición espontánea.'),
    ('OIT', 4, 'pág. 41.4, «Fuentes de ignición»', A_TIPOS, OIT + '¿qué ocurre en la combustión sin llama?',
     'En la combustión sin llama se oxida la superficie carbonizada, generando localmente el calor suficiente para producir una nueva carbonización del combustible adyacente aún sin quemar.'),
    ('OIT', 5, 'pág. 41.5, «Propagación de la llama»', A_VEL, OIT + '¿cómo puede representarse la propagación de la llama?',
     'La propagación de la llama puede representarse como un frente de avance de la ignición en donde el extremo frontal de la llama actúa como fuente de ignición del combustible que todavía no está ardiendo.'),
    ('OIT', 5, 'pág. 41.5, «Propagación de la llama»', A_VEL, OIT + '¿cuál es la propagación más rápida de la llama y por qué?',
     'La propagación vertical en sentido ascendente es la más rápida, pues la flotabilidad garantiza que las llamas se desplacen hacia arriba'),

    # ===================== INSST, NTP 379 =====================
    ('N379', 1, 'pág. 1, «Temperatura de inflamación o destello»', A_PI, N379 + 'en el ensayo de inflamabilidad, ¿qué es el punto de inflamación?',
     'El punto de inflamación es la temperatura a la cual se observa un destello (flash) al aplicarse la llama o fuente de ignición.'),
    ('N379', 1, 'pág. 1, «Temperatura de inflamación o destello»', A_PI, N379 + '¿qué diferencia hay entre la temperatura de inflamación en vaso abierto y en vaso cerrado?',
     'La temperatura de inflamación en vaso abierto es un poco superior a la de vaso cerrado.'),
    ('N379', 2, 'pág. 2, «Temperatura de inflamación o destello»', A_PI, N379 + '¿qué ocurre si la temperatura de un líquido está por debajo de su punto de inflamación?',
     'Si la temperatura de un líquido está por debajo de su punto de inflamación, no puede existir suficiente concentración de vapor inflamable para que pueda ocurrir la ignición.'),
    ('N379', 2, 'pág. 2, «Temperatura de inflamación o destello»', A_PI, N379 + '¿pueden inflamarse las nieblas de líquidos inflamables por debajo de su punto de inflamación?',
     'en el caso de formarse nieblas de líquidos inflamables, pueden inflamarse al entrar en contacto con una fuente de ignición, por debajo de su punto de inflamación'),
    ('N379', 3, 'pág. 3, «Temperatura de autoignición o autoinflamación»', A_PI, N379 + '¿qué es la temperatura de autoignición o autoinflamación?',
     'Es la temperatura mínima, a presión de una atmósfera, a la que una sustancia en contacto con el aire, arde espontáneamente sin necesidad de una fuente de ignición.'),
    ('N379', 3, 'pág. 3, «Temperatura de autoignición o autoinflamación»', A_PI, N379 + '¿entre qué valores se encuentra la temperatura de autoignición para la mayoría de los compuestos?',
     'para una mayoría de compuestos se encuentra entre 200 y 700 ºC'),
    ('N379', 3, 'pág. 3, «Energía mínima de ignición (E.M.I.)»', A_COND, N379 + '¿qué indica la energía mínima de ignición (E.M.I.)?',
     'Este parámetro indica la energía mínima necesaria para iniciar la combustión de una mezcla inflamable.'),
    ('N379', 4, 'pág. 4, «Límites de inflamabilidad»', A_LIM, N379 + '¿qué definen los límites de inflamabilidad?',
     'Definen las concentraciones mínimas y máximas del vapor o gas en mezcla con el aire, en las que son inflamables.'),
    ('N379', 4, 'pág. 4, «Límites de inflamabilidad»', A_LIM, N379 + '¿qué delimitan los valores del límite inferior y superior de inflamabilidad?',
     'Los valores del límite inferior y superior de inflamabilidad nos delimitan el llamado Rango o Campo de Inflamabilidad o Explosividad.'),
    ('N379', 4, 'pág. 4, «Límite inferior de inflamabilidad o explosividad (L.I.I. o L.I.E.)»', A_LIM, N379 + '¿cómo se define el límite inferior de inflamabilidad (L.I.I.)?',
     'Se define como la concentración mínima de vapor o gas en mezcla con el aire, por debajo de la cual, no existe propagación de la llama al ponerse en contacto con una fuente de ignición.'),
    ('N379', 5, 'pág. 5, «Límite superior de inflamabilidad o explosividad (L.S.I. o L.S.E.)»', A_LIM, N379 + '¿cómo se define el límite superior de inflamabilidad (L.S.I.)?',
     'Se define como la concentración máxima de vapor o gas en aire, por encima de la cual, no tiene lugar la propagación de la llama, al entrar en contacto con una fuente de ignición.'),
    ('N379', 5, 'pág. 5, «Límite superior de inflamabilidad o explosividad (L.S.I. o L.S.E.)»', A_LIM, N379 + '¿cómo se puede conseguir la prevención de explosiones en procesos con aire en relación con el rango de inflamabilidad?',
     'La prevención de explosiones se puede conseguir operando fuera del rango de inflamabilidad en procesos con aire.'),
    ('N379', 8, 'pág. 8, «Concentración mínima de oxígeno. Inertización»', A_COND, N379 + '¿cómo se define la concentración mínima de oxígeno?',
     'el porcentaje mínimo de oxígeno en la mezcla considerada, capaz de propagar la llama'),
    ('N379', 8, 'pág. 8, «Concentración mínima de oxígeno. Inertización»', A_COND, N379 + '¿por debajo de qué contenido de oxígeno no propagarán la llama, en general, los compuestos orgánicos combustibles?',
     'no propagarán la llama si el contenido de O2 en la mezcla del compuesto orgánico, gas inerte y aire es inferior a aproximadamente 10,5 y 13 % v/v con nitrógeno y dióxido de carbono respectivamente como gases inertes'),

    # ===================== INSST, NTP 599 =====================
    ('N599', 1, 'pág. 1, «Introducción»', A_COND, N599 + '¿cuándo se dice que hay reacción en cadena?',
     'cuando esta energía es igual o superior a la necesaria, el proceso continúa mientras existan reactivos. Se dice entonces que hay reacción en cadena.'),
    ('N599', 1, 'pág. 1, «Introducción»', A_COND, N599 + '¿en qué se centra la prevención de incendios?',
     'La prevención de incendios se centra en la eliminación de uno de estos factores para evitar que coexistan.'),
    ('N599', 1, 'pág. 1, «Probabilidad de inicio del incendio»', A_COMB, N599 + '¿por qué es fundamental el grado de fragmentación de los combustibles sólidos?',
     'En el caso de combustibles sólidos su grado de fragmentación es fundamental ya que a mayor división se precisa de menor energía (en intensidad y duración) para iniciar la combustión.'),

    # ===================== BOE: RD 656/2017 (ITC MIE APQ-0 y APQ-1) =====================
    ('APQ', 'ar-14', 'ITC MIE APQ-0, art. 2.21', A_EXP, APQ0 + '¿cómo se define la explosión?',
     'Liberación súbita de energía en forma de onda de presión bien por la pérdida de contención de un recipiente y/o por la rápida generación de gases debido a una reacción química.'),
    ('APQ', 'ar-14', 'ITC MIE APQ-0, art. 2.17', A_EXP, APQ0 + '¿cómo se define la deflagración?',
     'Propagación de una onda de presión a una velocidad inferior que la del sonido en el medio de reacción.'),
    ('APQ', 'ar-14', 'ITC MIE APQ-0, art. 2.19', A_EXP, APQ0 + '¿cómo se define la detonación?',
     'Propagación de una zona de reacción a una velocidad igual o superior que la del sonido en el medio de reacción.'),
    ('APQ', 'ar-14', 'ITC MIE APQ-0, art. 2.35', A_PI, APQ0 + '¿qué es un líquido combustible?',
     'Líquido con un punto de inflamación superior a 60 °C.'),
    ('APQ', 'ar-14', 'ITC MIE APQ-0, art. 2.38', A_PI, APQ0 + '¿qué es un líquido inflamable?',
     'Líquido con un punto de inflamación no superior a 60 °C.'),
    ('APQ', 'ar-18', 'ITC MIE APQ-1, art. 4.2', A_PI, APQ1 + '¿qué productos forman la clase B?',
     'Productos cuyo punto de inflamación es inferior a 55 °C y no están comprendidos en la clase A.'),
    ('APQ', 'ar-18', 'ITC MIE APQ-1, art. 4.3', A_PI, APQ1 + '¿qué productos forman la clase C?',
     'Productos cuyo punto de inflamación está comprendido entre 55 °C y 100 °C.'),

    # ===================== BOE: Ley 43/2003, de Montes =====================
    ('MONTES', 'a6', 'art. 6.k)', A_CLAS, 'Según la Ley 43/2003, de Montes, ¿qué es un incendio forestal?',
     'el fuego que se extiende sin control sobre combustibles forestales situados en el monte.'),

    # ===================== MITECO, «Evita el fuego... la diversidad es vida» =====================
    ('MIT', 7, 'bloque I, «Conociendo el fuego: qué es y cómo se produce», pág. 7 del PDF', A_COND, MIT + '¿qué supone la conjunción de oxígeno, combustible y calor y la ausencia de alguno de ellos?',
     'En adecuadas proporciones, la conjunción de estos tres factores es suficiente para generar fuego y la ausencia de alguno de ellos supone su extinción.'),
    ('MIT', 10, 'bloque I, «La propagación del fuego por el monte», pág. 10 del PDF (folio 11)', A_VEL, MIT + '¿qué es el frente de desecación y qué constituye el frente de avance?',
     'Esta forma de energía que llega primero, y que tiene efectos devastadores sobre la vegetación, se conoce con el nombre de frente de desecación, mientras que el frente de avance lo constituyen las llamas que llegan con posterioridad.'),
    ('MIT', 10, 'bloque I, «La propagación del fuego por el monte», pág. 10 del PDF (folio 11)', A_VEL, MIT + '¿en qué tiene especial importancia la transmisión del calor por convección en un incendio forestal?',
     'La transmisión del calor por convección tiene especial importancia en la rapidez del avance de un incendio ladera arriba y en el paso del fuego del sotobosque a las copas de los árboles.'),
    ('MIT', 12, 'bloque I, «Clases de fuegos forestales», pág. 12 del PDF (folio 13)', A_CLAS, MIT + '¿en función de qué suelen clasificarse los fuegos forestales?',
     'Los fuegos forestales suelen clasificarse en función del estrato vegetal al que afecten.'),
    ('MIT', 12, 'bloque I, «Clases de fuegos forestales», pág. 12 del PDF (folio 13)', A_CLAS, MIT + '¿cuándo se habla de fuego de superficie o de suelo?',
     'ocurre cuando el incendio sólo afecta a las plantas y restos vegetales más próximos a la superficie del suelo y respeta las copas de los árboles, si es que los hay.'),
    ('MIT', 12, 'bloque I, «Clases de fuegos forestales», pág. 12 del PDF (folio 13)', A_CLAS, MIT + '¿por qué el fuego de copas avanza más rápido que el de superficie?',
     'Como normalmente el viento sopla con más fuerza a la altura de las copas que en el suelo, este tipo de fuego avanza más rápido que el de superficie.'),
    ('MIT', 12, 'bloque I, «Clases de fuegos forestales», pág. 12 del PDF (folio 13)', A_CLAS, MIT + '¿qué es el fuego de subsuelo?',
     'es el que se propaga bajo la superficie, alimentándose de materia orgánica seca, raíces o turba.'),
    ('MIT', 13, 'bloque I, partes de un incendio forestal, pág. 13 del PDF (folio 14)', A_CLAS, MIT + '¿qué son los focos secundarios de un incendio forestal?',
     'son zonas de propagación del incendio más allá del foco principal.'),
    ('MIT', 24, 'bloque II, «Las primeras acciones», pág. 24 del PDF (folio 25)', A_CLAS, MIT + '¿cuándo se califica un fuego como conato de incendio?',
     'Si el fuego no llega a consumir una hectárea de terreno no se considerará un incendio forestal propiamente dicho y se quedará con el calificativo de conato de incendio.'),
]


def card(i: int, t: tuple) -> dict:
    src, ref, loc, apartado, concepto, respuesta = t
    if src in PDF:
        fid, nombre, url = PDF[src]
        sha = json.loads((ROOT / f'data/fuentes/{fid}/meta.json').read_text(encoding='utf8'))['sha256_pdf']
        localizacion, fuente = cita(nombre, loc, f'{fid} (PDF oficial, sha256 {sha[:8]}…): {url}#page={ref}')
    else:
        boe, nombre, act = BOE[src]
        localizacion, fuente = cita(nombre, loc, f'{boe}, texto consolidado (últ. actualización publicada el {act}): https://www.boe.es/buscar/act.php?id={boe}#{ref}')
    h = hashlib.sha256(f'T08L2|{concepto}|{respuesta}'.encode('utf8')).hexdigest()[:8].upper()
    return {'id': f'CPEI-T08-OF-{h}', 'orden': (i + 1) * 10, 'concepto': concepto, 'respuesta': respuesta,
            'fuente': fuente, 'localizacion': localizacion, 'apartado': apartado}


def main() -> None:
    cards = [card(i, t) for i, t in enumerate(F)]
    assert len({c['id'] for c in cards}) == len(cards)
    assert len({c['concepto'] for c in cards}) == len(cards)
    assert len({c['respuesta'] for c in cards}) == len(cards)
    out = {'tema': 8, 'lote': 'lote02',
           'epigrafe': 'Teoría del fuego (anexo I de las bases, BOP de Badajoz nº 135, 17/07/2026)',
           'fuentes': {k: v[0] for k, v in PDF.items()} | {k: v[0] for k, v in BOE.items()}, 'fichas': cards}
    (ROOT / 'data/tema08/tema08_lote02_fichas.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    meta = {
        'tema': 8,
        'lote': 'lote02',
        'title': 'Tema 8 · lote 2: elementos del fuego, combustión, inflamabilidad, clasificación de los fuegos y explosiones (INSST, BOE y MITECO)',
        'count': len(cards),
        'source': 'INSST (Temas 33 y 41, Enciclopedia OIT cap. 41, NTP 379 y NTP 599), RD 656/2017 ITC MIE APQ-0 y APQ-1 (BOE-A-2017-8755), Ley 43/2003 de Montes (BOE-A-2003-21339) y MITECO; fichas literales',
    }
    ts = ('/** Tema 8 · Teoría del fuego, lote 2. Fichas literales del INSST (Temas 33 y 41, Enciclopedia OIT cap. 41, NTP 379 y NTP 599), del BOE\n'
          ' * (RD 656/2017, ITC MIE APQ-0 y APQ-1; Ley 43/2003 de Montes) y del MITECO, cotejadas con scripts/verificar-t8-lote02.py\n'
          ' * (feat/t8-fuego-lote02, 08/11/2026). Generado por data/tema08/fichas_tema08_lote02.py: no editar a mano. */\n\n'
          'export type Tema8Lote02RecallCard = {\n  id: string;\n  orden: number;\n  concepto: string;\n  respuesta: string;\n'
          '  fuente: string;\n  localizacion: string;\n  apartado: string;\n};\n\n'
          f'export const TEMA8_LOTE02_RECALL_META = {json.dumps(meta, ensure_ascii=False, indent=2)} as const;\n\n'
          f'export const TEMA8_LOTE02_RECALL_CARDS: Tema8Lote02RecallCard[] = {json.dumps(cards, ensure_ascii=False, indent=2)};\n')
    (ROOT / 'src/data/tema8Lote02Recall.ts').write_text(ts, encoding='utf8')
    print(len(cards), 'fichas')


if __name__ == '__main__':
    main()
