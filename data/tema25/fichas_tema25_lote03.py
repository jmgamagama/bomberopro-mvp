#!/usr/bin/env python3
"""Fichas literales del Tema 25 «Explosiones físicas, bleve y boilover», lote 03 (feat/t25-bleve, 08/11/2026).

Genera data/tema25/tema25_lote03_fichas.json y src/data/tema25Lote03Recall.ts. Cada respuesta es un fragmento LITERAL y
seguido de la página citada del PDF oficial (INSST, NTP 293 y NTP 294; Enciclopedia OIT cap. 41, pág. 41.7) o del bloque
citado del texto consolidado del BOE (RD 656/2017, ITC MIE APQ-1, art. 24, rebosamiento por ebullición / boil-over).
Cotejo: python3 scripts/verificar-t25-lote03.py.

Uso: python3 data/tema25/fichas_tema25_lote03.py
"""
from __future__ import annotations

import hashlib
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]

PDF = {
    'N293': ('INSST-NTP293', 'INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica»',
             'https://www.insst.es/documents/94886/7879342/ntp_293.pdf'),
    'N294': ('INSST-NTP294', 'INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas»',
             'https://www.insst.es/documents/94886/7879342/ntp_294.pdf'),
    'OIT': ('INSST-OIT-CAP41', 'INSST, Enciclopedia de Salud y Seguridad en el Trabajo (OIT), Tomo II, Capítulo 41 «Incendios»',
            'https://www.insst.es/documents/94886/162520/Cap%C3%ADtulo%2041.%20Incendios.pdf'),
}
BOE = {
    'APQ': ('BOE-A-2017-8755', 'RD 656/2017, Reglamento de Almacenamiento de Productos Químicos', '25/07/2017'),
}

A_DEF = 'Definición y naturaleza de la BLEVE'
A_COND = 'Condiciones para que se produzca una BLEVE'
A_CONS = 'Consecuencias de una BLEVE'
A_BOLA = 'Bola de fuego y radiación térmica'
A_PREV = 'Medidas preventivas frente a la BLEVE'
A_BOIL = 'Boilover (rebosamiento por ebullición)'

N293 = 'Según la NTP 293 del INSST, '
N294 = 'Según la NTP 294 del INSST, '
OIT = 'Según la Enciclopedia OIT del INSST, '
APQ1 = 'Según la ITC MIE APQ-1 (RD 656/2017), '

# (fuente, página del PDF o id de bloque BOE, localización, apartado, concepto, respuesta literal)
F = [
    # ===================== INSST, NTP 293 =====================
    ('N293', 1, 'introducción, pág. 1', A_DEF, N293 + '¿qué es una BLEVE?',
     'Una BLEVE es un tipo de explosión mecánica cuyo nombre procede de sus iniciales en inglés Boiling Liquid Expanding Vapor Explosion cuya traducción sería "Expansión explosiva del vapor de un líquido en ebullición".'),
    ('N293', 1, 'introducción, pág. 1', A_DEF, N293 + '¿qué es la BLEVE como caso especial de estallido?',
     'La BLEVE es un caso especial de estallido catastrófico de un recipiente a presión en el que ocurre un escape súbito a la atmósfera de una gran masa de líquido o gas licuado a presión sobrecalentados.'),
    ('N293', 1, 'introducción, pág. 1', A_DEF, N293 + '¿hace falta una reacción química o un fenómeno de combustión para que se produzca una explosión BLEVE?',
     'Para que se produzca una explosión BLEVE no es necesaria la existencia de reacciones químicas ni fenómenos de combustión.'),
    ('N293', 1, 'introducción, pág. 1', A_DEF, N293 + '¿en qué equipos podría producirse una BLEVE además de en depósitos de líquidos y gases licuados?',
     'Podría producirse incluso en calentadores de agua y calderas de vapor.'),
    ('N293', 1, 'introducción, pág. 1', A_DEF, N293 + '¿de qué son exclusivas las BLEVE?',
     'Las BLEVES son exclusivas de los líquidos o gases licuados en determinadas condiciones.'),
    ('N293', 1, 'introducción, pág. 1', A_COND, N293 + '¿cómo se originan normalmente las BLEVE y cuándo aparece la bola de fuego?',
     'Normalmente las BLEVE se originan por un incendio externo que incide sobre la superficie de un recipiente a presión, especialmente por encima del nivel líquido, debilitando su resistencia y acabando en una rotura repentina del mismo, dando lugar a un escape súbito del contenido, que cambia masivamente al estado de vapor, el cual si es inflamable da lugar a la conocida bola de fuego (fireball).'),
    ('N293', 1, 'introducción, pág. 1', A_BOLA, N293 + '¿cómo se forma la bola de fuego asociada a una BLEVE?',
     'Esta última se forma por deflagración (combustión rápida) de la masa de vapor liberada.'),
    ('N293', 1, 'introducción, pág. 1', A_BOLA, N293 + 'al hablar de explosiones BLEVE y sus consecuencias, ¿cuándo ocurre la bola de fuego?',
     'debe quedar claro que ésta última sólo ocurre cuando el producto es inflamable.'),
    ('N293', 1, 'introducción, pág. 1', A_DEF, N293 + '¿cuál es la característica fundamental de una BLEVE?',
     'La característica fundamental de una BLEVE es la expansión explosiva de toda la masa de líquido evaporada súbitamente, aumentando su volumen más de 200 veces.'),
    ('N293', 1, 'introducción, pág. 1', A_CONS, N293 + '¿qué proyecta la energía de esa explosión y qué prueba de confirmación supone?',
     'La gran energía desarrollada en esa explosión repentina proyecta fragmentos rotos de distintos tamaños del recipiente a considerables distancias. Precisamente ésta es una prueba de confirmación de una BLEVE.'),
    ('N293', 1, 'introducción, pág. 1', A_CONS, N293 + '¿qué pueden arrastrar los fragmentos proyectados en una BLEVE?',
     'Los fragmentos proyectados pueden arrastrar tras de sí a cierta masa de líquido en forma de gotículas de finísima lluvia, con posibilidad de inflamación a considerables distancias.'),

    ('N293', 2, 'apdo. «Producto en estado líquido sobrecalentado», pág. 2', A_COND, N293 + '¿cuándo se entiende que un producto está en estado líquido sobrecalentado?',
     'Se entiende como tal cuando su temperatura es superior a la que lo correspondería si se hallara en equilibrio con su presión de vapor.'),
    ('N293', 2, 'apdo. «Producto en estado líquido sobrecalentado», pág. 2', A_COND, N293 + '¿bajo qué situaciones se presenta esa inestabilidad del líquido sobrecalentado?',
     'Esta situación de inestabilidad se presenta bajo una exposición del recipiente a un incendio o en recipientes sobrellenados.'),
    ('N293', 2, 'apdo. «Producto en estado líquido sobrecalentado», pág. 2', A_COND, N293 + '¿basta cualquier temperatura de sobrecalentamiento para que se formen BLEVE?',
     'No toda temperatura de sobrecalentamiento permite la formación de BLEVES. Debe superarse una temperatura límite.'),
    ('N293', 2, 'apdo. «Bajada súbita de la presión (isoentrópica)», pág. 2', A_COND, N293 + '¿a qué causas puede deberse el descenso súbito de la presión en el interior del recipiente?',
     'Tal descenso de presión puede ser debido a causas tales como: desprendimiento del disco de ruptura, pérdida de resistencia del recipiente en un incendio con la consiguiente rotura del mismo, perforación del recipiente por impacto, rotura por sobrellenado e incluso disparo de válvulas de seguridad mal diseñadas.'),
    ('N293', 2, 'apdo. «Bajada súbita de la presión (isoentrópica)», pág. 2', A_COND, N293 + '¿qué puede ocurrir a un líquido sobrecalentado expuesto a un descenso súbito de presión?',
     'En determinadas condiciones de presión y temperatura un líquido sobrecalentado que se ha expuesto a un descenso súbito de presión puede evaporarse de forma extremadamente violenta al cambiar de estado masivamente por un proceso de formación espontánea y generalizada de burbujas de vapor (nucleación).'),
    ('N293', 2, 'apdo. «Bajada súbita de la presión (isoentrópica)», pág. 2', A_COND, N293 + 'si la nucleación espontánea es homogénea, ¿cómo es la explosión respecto de la heterogénea?',
     'Si esta nucleación espontánea es homogénea por afectar a todo el conjunto, la explosión es mucho mas violenta que en el caso de ser heterogénea, al concentrarse en zonas en contacto con la pared interior del recipiente.'),
    ('N293', 2, 'apdo. «Termodinámica de la BLEVE», pág. 2', A_COND, N293 + '¿cómo puede lograrse el sobrecalentamiento de una substancia?',
     'El sobrecalentamiento de una substancia puede lograrse mediante calentamiento, superando su punto de ebullición sin que llegue a transformarse en vapor, o bien disminuyendo la presión, permaneciendo la temperatura constante.'),
    ('N293', 2, 'apdo. «Termodinámica de la BLEVE», pág. 2', A_COND, N293 + '¿qué provoca originariamente la BLEVE?',
     'la BLEVE es provocada originariamente por un descenso brusco de la presión a temperatura constante por las causas ya expuestas.'),

    ('N293', 4, 'apdo. «Termodinámica de la BLEVE», pág. 4', A_COND, N293 + 'según datos experimentales, ¿cuánto oscila la diferencia entre el límite real de sobrecalentamiento que podría provocar la BLEVE y el límite de la tangente a la curva de saturación en el punto crítico a presión atmosférica?',
     'Según datos experimentales se ha comprobado que la diferencia entre el límite real de sobrecalentamiento que podría provocar la BLEVE y el límite establecido por la tangente a la curva de saturación en el punto crítico y a presión atmosférica oscila entre 20 y 35ºC.'),

    ('N293', 5, 'apdo. «Consecuencias de una BLEVE», pág. 5', A_DEF, N293 + 'en sentido estricto, ¿qué es la BLEVE?',
     'en sentido estricto la BLEVE es la explosión mecánica del recipiente'),
    ('N293', 5, 'apdo. «Consecuencias de una BLEVE», pág. 5', A_CONS, N293 + '¿cuál es el efecto más nocivo de una BLEVE?',
     'El efecto más nocivo de una BLEVE es el derivado de la radiación térmica, aspecto sobre el que se centra esta NTP.'),
    ('N293', 5, 'apdo. «Consecuencias de una BLEVE», pág. 5', A_CONS, N293 + '¿qué provocará la radiación térmica de la bola de fuego formada en una BLEVE?',
     'La altísima radiación térmica de la bola de fuego formada, provocará la muerte de todo ser vivo que quede encerrado en la misma y la posibilidad de propagación de incendios y BLEVE\'s a instalaciones y recipientes próximos generando un efecto dominó.'),
    ('N293', 5, 'apdo. «Consecuencias de una BLEVE», pág. 5', A_CONS, N293 + '¿hasta qué distancia podrá alcanzar la proyección de fragmentos metálicos del recipiente explosionado?',
     'La proyección de fragmentos metálicos de diferentes tamaños del recipiente explosionado podrá alcanzar distancias considerables, incluso de hasta 1000 m.'),
    ('N293', 5, 'apdo. «Consecuencias de una BLEVE», pág. 5', A_CONS, N293 + '¿hasta qué distancias suelen ocurrir los daños graves a personas por sobrepresión y los daños estructurales considerables?',
     'Si bien los daños graves a personas por lesiones pulmonares y/o rotura de tímpano no suelen ocurrir a más de 100 m de la superficie exterior de la bola de fuego, los daños estructurales considerables podrían alcanzar en casos extremos a 500 m desde el centro de la explosión.'),

    ('N293', 6, 'apdo. «Diámetro de la bola de fuego», pág. 6', A_BOLA, N293 + '¿mediante qué ecuación se puede obtener el diámetro de la bola de fuego?',
     'D = 6,48. W0,325 (T. N. O.)'),
    ('N293', 6, 'apdo. «Altura de la bola de fuego», pág. 6', A_BOLA, N293 + '¿cuál es la ecuación de la altura del centro de la bola de fuego?',
     'H = 0,75 D'),
    ('N293', 6, 'apdo. «Duración de la bola de fuego», pág. 6', A_BOLA, N293 + '¿mediante qué ecuación se obtiene el tiempo de duración de la bola de fuego?',
     't = 0,852 W0,26 (T. N. O.)'),
    ('N293', 6, 'apdo. «Duración de la bola de fuego», pág. 6', A_BOLA, N293 + 'según la experiencia, ¿hasta cuánto puede llegar a durar la bola de fuego en las esferas de gran capacidad?',
     'La experiencia demuestra que la duración puede llegar a durar hasta tres minutos para las esferas de gran capacidad.'),

    # ===================== INSST, NTP 294 =====================
    ('N294', 1, 'introducción, pág. 1', A_PREV, N294 + 'una vez producido el fenómeno, ¿qué es difícil evitar?',
     'Una vez el fenómeno se ha producido, es difícil evitar la propagación de incendios y posibles explosiones a recipientes próximos, como los que normalmente se encuentran en las áreas de almacenamiento de líquidos y gases inflamables.'),
    ('N294', 1, 'introducción, pág. 1', A_PREV, N294 + '¿por qué es fundamental evitar que se genere inicialmente una BLEVE y en qué objetivos se engloban las medidas de prevención?',
     'Por ello, es fundamental evitar que se pueda generar inicialmente una BLEVE, por lo que las medidas de prevención irán encaminadas a evitar las condiciones determinantes que permiten la BLEVE; tales medidas se pueden englobar en los siguientes objetivos: Limitación de presiones excesivas. Limitación de temperatura excesivas.'),
    ('N294', 1, 'introducción, pág. 1', A_PREV, N294 + '¿en qué fase deberán contemplarse las medidas de prevención y por qué?',
     'Tales medidas de prevención deberán ser contempladas en la fase de diseño de la instalación dada la dificultad que puede ocasionar el realizar modificaciones una vez los depósitos están en uso.'),

    ('N294', 2, 'apdo. «Diseño adecuado de válvulas de seguridad y discos de ruptura», pág. 2', A_PREV, N294 + 'aunque las válvulas de seguridad y los discos de ruptura estén diseñados para controlar ligeros aumentos de presión, ¿qué ocurre frente a explosiones BLEVE?',
     'aunque sí están diseñados para controlar ligeros aumentos de presión, sus funciones no sólo son poco eficaces frente a explosiones BLEVE, sino que además pueden contribuir a favorecerlas.'),
    ('N294', 2, 'apdo. «Diseño adecuado de válvulas de seguridad y discos de ruptura», pág. 2', A_PREV, N294 + '¿qué deberán hacer al menos las válvulas de seguridad bien diseñadas frente a una BLEVE?',
     'Las válvulas de seguridad bien diseñadas deberán al menos retrasar el tiempo de aparición de la BLEVE, al ir descargando al exterior y de no existir un incendio considerable hacerla más dificultosa por liberación de fluido interior.'),
    ('N294', 2, 'apdo. «Diseño adecuado de válvulas de seguridad y discos de ruptura», pág. 2', A_PREV, N294 + 'de ser posible, ¿cómo deberían estar dimensionadas las válvulas de alivio de presiones?',
     'las válvulas de alivio de presiones deberían estar dimensionadas para que abrieran antes de alcanzarse la presión correspondiente a la temperatura límite de sobrecalentamiento y ello con una inercia de respuesta mínima.'),
    ('N294', 2, 'apdo. «Diseño adecuado de válvulas de seguridad y discos de ruptura», pág. 2', A_PREV, N294 + 'respecto a los discos de ruptura, ¿qué sería recomendable para evitar caídas de presión excesivamente bruscas?',
     'serían recomendables varios discos de ruptura, que con distintas presiones de ruptura y capacidades de desalojo diferentes, eviten la generación de caídas de presión excesivamente bruscas.'),

    ('N294', 3, 'apdo. «Capacidad de vaciado rápido del recipiente afectado por el riesgo», pág. 3', A_PREV, N294 + '¿cuándo es necesario prever la evacuación rápida del contenido del recipiente?',
     'Es necesario prever la evacuación rápida del contenido del recipiente en el caso de una posible rotura, fisura, cualquier fuga incontrolada o por estar expuesto a una importante radiación térmica.'),
    ('N294', 3, 'apdo. «Control riguroso del grado de llenado de los recipientes», pág. 3', A_PREV, N294 + 'respecto al grado de llenado, ¿qué se considera una medida de seguridad fundamental?',
     'Es una medida de seguridad fundamental, no sobrepasar nunca el llenado máximo permitido por normativa, el cual está en función de las características del fluido y de sus condiciones de almacenamiento.'),
    ('N294', 3, 'apdo. «Medidas para la limitación de temperaturas excesivas», pág. 3', A_PREV, N294 + '¿por qué es fundamental un control riguroso de las medidas de prevención contra incendios?',
     'Dado que el calor radiante producido en los incendios es la principal fuente de generación de estas explosiones, es fundamental un riguroso control sobre las medidas de prevención contra los incendios.'),
    ('N294', 3, 'apdo. «Cubetos de retención», pág. 3', A_PREV, N294 + '¿qué accidentes se han producido por combustiones de la sustancia retenida en el cubeto?',
     'Se han producido accidentes precisamente por combustiones de la sustancia retenida en el cubeto que han provocado la BLEVE de los recipientes situados en él.'),
    ('N294', 3, 'apdo. «Refrigeración de los recipientes con agua», pág. 3', A_PREV, N294 + '¿para qué es imprescindible refrigerar con agua los recipientes?',
     'Esta medida es imprescindible para evitar el impacto térmico sobre la superficie de todo recipiente expuesto a fuego directo o a los efectos de radiación térmica de una BLEVE o incendio generado en un área próxima.'),
    ('N294', 3, 'apdo. «Refrigeración de los recipientes con agua», pág. 3', A_PREV, N294 + '¿qué parte del depósito deberá rociar en especial el agua contra incendios?',
     'El agua contra incendios deberá rociar todo el depósito pero en especial su parte superior en contacto con la fase vapor en donde pueden alcanzarse fácilmente temperaturas críticas.'),

    ('N294', 4, 'apdo. «Aislamiento térmico de recipientes», pág. 4', A_PREV, N294 + '¿cuál es el sistema más seguro de aislamiento térmico de los recipientes?',
     'El enterramiento es obviamente el sistema más seguro de aislamiento.'),
    ('N294', 4, 'apdo. «Aislamiento térmico de recipientes», pág. 4', A_PREV, N294 + '¿cuánto tiempo puede resistir a una BLEVE un recipiente expuesto a un incendio?',
     'un recipiente expuesto a un incendio puede resistir a una BLEVE entre unos 10 minutos para fuego directo y cercanos a una hora para fuegos no tan próximos.'),
    ('N294', 4, 'apdo. «Prevención de roturas en las paredes de los depósitos», pág. 4', A_PREV, N294 + '¿por qué es necesario prever los posibles impactos mecánicos sobre las superficies de los recipientes?',
     'Es necesario prever los posibles impactos mecánicos sobre las superficies de los recipientes ya que una perforación de los mismos ocasionaría una bajada brusca de presión que, junto con unas condiciones térmicas adversas, podría originar la BLEVE.'),
    ('N294', 4, 'apdo. «Prevención de roturas en las paredes de los depósitos», pág. 4', A_PREV, N294 + '¿cómo deben situarse los recipientes cilíndricos horizontales?',
     'Los recipientes cilíndricos horizontales deben situarse de tal forma que su eje longitudinal no apunte, ni a otros depósitos, ni a zonas con riesgos de incidencia.'),
    ('N294', 4, 'apdo. «Prevención de roturas en las paredes de los depósitos», pág. 4', A_PREV, N294 + 'para vagones o camiones-cisterna, además de lo anterior, ¿qué se recomienda?',
     'Para vagones o camiones-cisterna, además de lo anterior se recomienda reforzar la estructura portante para minimizar los efectos de choques o vuelcos, al tiempo que se exijan velocidades menores de circulación y evitar en lo posible el tránsito por zonas habitadas.'),

    # ===================== INSST, Enciclopedia OIT, cap. 41, pág. 41.7 =====================
    ('OIT', 7, 'pág. 41.7 del capítulo (pág. 7 del PDF)', A_DEF, OIT + '¿dónde tiene su origen el término BLEVE?',
     'tiene su origen aquí, en los problemas de las calderas de vapor.'),
    ('OIT', 7, 'pág. 41.7 del capítulo (pág. 7 del PDF)', A_DEF, OIT + 'además de su origen en las calderas de vapor, ¿cuándo se emplea también el término BLEVE?',
     'Actualmente, este término se emplea también cuando, en un depósito que contiene un gas licuado a presión, como el LPG (gas de petróleo licuado), se produce un incendio, que libera el contenido inflamable, y éste a su vez entra en combustión produciendo una “bola de fuego”.'),

    # ===================== BOE: RD 656/2017, ITC MIE APQ-1, art. 24 (boil-over) =====================
    ('APQ', 'ar-38', 'ITC MIE APQ-1, art. 24', A_BOIL, APQ1 + '¿qué se deberá tener en cuenta a la hora de diseñar la protección con agua de los recipientes?',
     'Se deberá tener en cuenta el rebosamiento por ebullición (boil-over) a la hora de diseñar la protección con agua de los recipientes.'),
    ('APQ', 'ar-38', 'ITC MIE APQ-1, art. 24', A_BOIL, APQ1 + 'en caso de incendio de un tanque, ¿cuándo puede vaporizarse bruscamente el agua del fondo?',
     'En caso de incendio de un tanque de un producto inmiscible con el agua y de punto de ebullición más alto que el de ésta, si existe agua en el fondo del tanque, la onda de calor de la superficie puede llegar a vaporizarla bruscamente.'),
    ('APQ', 'ar-38', 'ITC MIE APQ-1, art. 24', A_BOIL, APQ1 + 'si se vaporiza bruscamente el agua del fondo del tanque, ¿qué se produciría entonces?',
     'Se produciría entonces una eyección del producto inflamado (bola de fuego), con intenso flujo térmico.'),
]


def card(i: int, t: tuple) -> dict:
    src, ref, loc, apartado, concepto, respuesta = t
    if src in PDF:
        fid, nombre, url = PDF[src]
        sha = json.loads((ROOT / f'data/fuentes/{fid}/meta.json').read_text(encoding='utf8'))['sha256_pdf']
        localizacion = f'{nombre}, {loc}'
        fuente = f'{localizacion}. {fid} (PDF oficial, sha256 {sha[:8]}…): {url}#page={ref}'
    else:
        boe, nombre, act = BOE[src]
        localizacion = f'{nombre}, {loc}'
        fuente = f'{localizacion}. {boe}, texto consolidado (últ. actualización publicada el {act}): https://www.boe.es/buscar/act.php?id={boe}#{ref}'
    h = hashlib.sha256(f'T25L3|{concepto}|{respuesta}'.encode('utf8')).hexdigest()[:8].upper()
    return {'id': f'CPEI-T25-OF-{h}', 'orden': (i + 1) * 10, 'concepto': concepto, 'respuesta': respuesta,
            'fuente': fuente, 'localizacion': localizacion, 'apartado': apartado}


def main() -> None:
    cards = [card(i, t) for i, t in enumerate(F)]
    assert len({c['id'] for c in cards}) == len(cards)
    assert len({c['concepto'] for c in cards}) == len(cards)
    assert len({c['respuesta'] for c in cards}) == len(cards)
    out = {'tema': 25, 'lote': 'lote03',
           'epigrafe': 'Explosiones físicas, bleve y boilover (anexo I de las bases, BOP de Badajoz nº 135, 17/07/2026)',
           'fuentes': {k: v[0] for k, v in PDF.items()} | {k: v[0] for k, v in BOE.items()}, 'fichas': cards}
    (ROOT / 'data/tema25/tema25_lote03_fichas.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    meta = {
        'tema': 25,
        'lote': 'lote03',
        'title': 'Tema 25 · lote 3: explosiones físicas, BLEVE y boilover (INSST NTP 293 y 294, Enciclopedia OIT cap. 41 y RD 656/2017)',
        'count': len(cards),
        'source': 'INSST (NTP 293, NTP 294 y Enciclopedia OIT cap. 41) y RD 656/2017 ITC MIE APQ-1 art. 24 (BOE-A-2017-8755); fichas literales',
    }
    ts = ('/** Tema 25 · Explosiones físicas, BLEVE y boilover, lote 3. Fichas literales del INSST (NTP 293, NTP 294 y Enciclopedia OIT\n'
          ' * cap. 41, pág. 41.7) y del BOE (RD 656/2017, ITC MIE APQ-1, art. 24), cotejadas con scripts/verificar-t25-lote03.py\n'
          ' * (feat/t25-bleve, 08/11/2026). Generado por data/tema25/fichas_tema25_lote03.py: no editar a mano. */\n\n'
          'export type Tema25Lote03RecallCard = {\n  id: string;\n  orden: number;\n  concepto: string;\n  respuesta: string;\n'
          '  fuente: string;\n  localizacion: string;\n  apartado: string;\n};\n\n'
          f'export const TEMA25_LOTE03_RECALL_META = {json.dumps(meta, ensure_ascii=False, indent=2)} as const;\n\n'
          f'export const TEMA25_LOTE03_RECALL_CARDS: Tema25Lote03RecallCard[] = {json.dumps(cards, ensure_ascii=False, indent=2)};\n')
    (ROOT / 'src/data/tema25Lote03Recall.ts').write_text(ts, encoding='utf8')
    print(len(cards), 'fichas')


if __name__ == '__main__':
    main()
