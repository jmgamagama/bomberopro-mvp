/** Tema 25 · Explosiones físicas, BLEVE y boilover, lote 3. Fichas literales del INSST (NTP 293, NTP 294 y Enciclopedia OIT
 * cap. 41, pág. 41.7) y del BOE (RD 656/2017, ITC MIE APQ-1, art. 24), cotejadas con scripts/verificar-t25-lote03.py
 * (feat/t25-bleve, 08/11/2026). Generado por data/tema25/fichas_tema25_lote03.py: no editar a mano. */

export type Tema25Lote03RecallCard = {
  id: string;
  orden: number;
  concepto: string;
  respuesta: string;
  fuente: string;
  localizacion: string;
  apartado: string;
};

export const TEMA25_LOTE03_RECALL_META = {
  "tema": 25,
  "lote": "lote03",
  "title": "Tema 25 · lote 3: explosiones físicas, BLEVE y boilover (INSST NTP 293 y 294, Enciclopedia OIT cap. 41 y RD 656/2017)",
  "count": 52,
  "source": "INSST (NTP 293, NTP 294 y Enciclopedia OIT cap. 41) y RD 656/2017 ITC MIE APQ-1 art. 24 (BOE-A-2017-8755); fichas literales"
} as const;

export const TEMA25_LOTE03_RECALL_CARDS: Tema25Lote03RecallCard[] = [
  {
    "id": "CPEI-T25-OF-C01A6A02",
    "orden": 10,
    "concepto": "Según la NTP 293 del INSST, ¿qué es una BLEVE?",
    "respuesta": "Una BLEVE es un tipo de explosión mecánica cuyo nombre procede de sus iniciales en inglés Boiling Liquid Expanding Vapor Explosion cuya traducción sería \"Expansión explosiva del vapor de un líquido en ebullición\".",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», introducción, pág. 1. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=1",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», introducción, pág. 1",
    "apartado": "Definición y naturaleza de la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-83B3CD86",
    "orden": 20,
    "concepto": "Según la NTP 293 del INSST, ¿qué es la BLEVE como caso especial de estallido?",
    "respuesta": "La BLEVE es un caso especial de estallido catastrófico de un recipiente a presión en el que ocurre un escape súbito a la atmósfera de una gran masa de líquido o gas licuado a presión sobrecalentados.",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», introducción, pág. 1. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=1",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», introducción, pág. 1",
    "apartado": "Definición y naturaleza de la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-D50B27CB",
    "orden": 30,
    "concepto": "Según la NTP 293 del INSST, ¿hace falta una reacción química o un fenómeno de combustión para que se produzca una explosión BLEVE?",
    "respuesta": "Para que se produzca una explosión BLEVE no es necesaria la existencia de reacciones químicas ni fenómenos de combustión.",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», introducción, pág. 1. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=1",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», introducción, pág. 1",
    "apartado": "Definición y naturaleza de la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-EAD087E7",
    "orden": 40,
    "concepto": "Según la NTP 293 del INSST, ¿en qué equipos podría producirse una BLEVE además de en depósitos de líquidos y gases licuados?",
    "respuesta": "Podría producirse incluso en calentadores de agua y calderas de vapor.",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», introducción, pág. 1. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=1",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», introducción, pág. 1",
    "apartado": "Definición y naturaleza de la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-3E96F9DA",
    "orden": 50,
    "concepto": "Según la NTP 293 del INSST, ¿de qué son exclusivas las BLEVE?",
    "respuesta": "Las BLEVES son exclusivas de los líquidos o gases licuados en determinadas condiciones.",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», introducción, pág. 1. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=1",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», introducción, pág. 1",
    "apartado": "Definición y naturaleza de la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-D13C0561",
    "orden": 60,
    "concepto": "Según la NTP 293 del INSST, ¿cómo se originan normalmente las BLEVE y cuándo aparece la bola de fuego?",
    "respuesta": "Normalmente las BLEVE se originan por un incendio externo que incide sobre la superficie de un recipiente a presión, especialmente por encima del nivel líquido, debilitando su resistencia y acabando en una rotura repentina del mismo, dando lugar a un escape súbito del contenido, que cambia masivamente al estado de vapor, el cual si es inflamable da lugar a la conocida bola de fuego (fireball).",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», introducción, pág. 1. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=1",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», introducción, pág. 1",
    "apartado": "Condiciones para que se produzca una BLEVE"
  },
  {
    "id": "CPEI-T25-OF-ED68A78D",
    "orden": 70,
    "concepto": "Según la NTP 293 del INSST, ¿cómo se forma la bola de fuego asociada a una BLEVE?",
    "respuesta": "Esta última se forma por deflagración (combustión rápida) de la masa de vapor liberada.",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», introducción, pág. 1. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=1",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», introducción, pág. 1",
    "apartado": "Bola de fuego y radiación térmica"
  },
  {
    "id": "CPEI-T25-OF-8DD0B658",
    "orden": 80,
    "concepto": "Según la NTP 293 del INSST, al hablar de explosiones BLEVE y sus consecuencias, ¿cuándo ocurre la bola de fuego?",
    "respuesta": "debe quedar claro que ésta última sólo ocurre cuando el producto es inflamable.",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», introducción, pág. 1. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=1",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», introducción, pág. 1",
    "apartado": "Bola de fuego y radiación térmica"
  },
  {
    "id": "CPEI-T25-OF-13145849",
    "orden": 90,
    "concepto": "Según la NTP 293 del INSST, ¿cuál es la característica fundamental de una BLEVE?",
    "respuesta": "La característica fundamental de una BLEVE es la expansión explosiva de toda la masa de líquido evaporada súbitamente, aumentando su volumen más de 200 veces.",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», introducción, pág. 1. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=1",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», introducción, pág. 1",
    "apartado": "Definición y naturaleza de la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-DBAEE362",
    "orden": 100,
    "concepto": "Según la NTP 293 del INSST, ¿qué proyecta la energía de esa explosión y qué prueba de confirmación supone?",
    "respuesta": "La gran energía desarrollada en esa explosión repentina proyecta fragmentos rotos de distintos tamaños del recipiente a considerables distancias. Precisamente ésta es una prueba de confirmación de una BLEVE.",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», introducción, pág. 1. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=1",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», introducción, pág. 1",
    "apartado": "Consecuencias de una BLEVE"
  },
  {
    "id": "CPEI-T25-OF-7685E092",
    "orden": 110,
    "concepto": "Según la NTP 293 del INSST, ¿qué pueden arrastrar los fragmentos proyectados en una BLEVE?",
    "respuesta": "Los fragmentos proyectados pueden arrastrar tras de sí a cierta masa de líquido en forma de gotículas de finísima lluvia, con posibilidad de inflamación a considerables distancias.",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», introducción, pág. 1. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=1",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», introducción, pág. 1",
    "apartado": "Consecuencias de una BLEVE"
  },
  {
    "id": "CPEI-T25-OF-8CD6DE03",
    "orden": 120,
    "concepto": "Según la NTP 293 del INSST, ¿cuándo se entiende que un producto está en estado líquido sobrecalentado?",
    "respuesta": "Se entiende como tal cuando su temperatura es superior a la que lo correspondería si se hallara en equilibrio con su presión de vapor.",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Producto en estado líquido sobrecalentado», pág. 2. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=2",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Producto en estado líquido sobrecalentado», pág. 2",
    "apartado": "Condiciones para que se produzca una BLEVE"
  },
  {
    "id": "CPEI-T25-OF-5343E73E",
    "orden": 130,
    "concepto": "Según la NTP 293 del INSST, ¿bajo qué situaciones se presenta esa inestabilidad del líquido sobrecalentado?",
    "respuesta": "Esta situación de inestabilidad se presenta bajo una exposición del recipiente a un incendio o en recipientes sobrellenados.",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Producto en estado líquido sobrecalentado», pág. 2. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=2",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Producto en estado líquido sobrecalentado», pág. 2",
    "apartado": "Condiciones para que se produzca una BLEVE"
  },
  {
    "id": "CPEI-T25-OF-61DDF4E5",
    "orden": 140,
    "concepto": "Según la NTP 293 del INSST, ¿basta cualquier temperatura de sobrecalentamiento para que se formen BLEVE?",
    "respuesta": "No toda temperatura de sobrecalentamiento permite la formación de BLEVES. Debe superarse una temperatura límite.",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Producto en estado líquido sobrecalentado», pág. 2. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=2",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Producto en estado líquido sobrecalentado», pág. 2",
    "apartado": "Condiciones para que se produzca una BLEVE"
  },
  {
    "id": "CPEI-T25-OF-84D90411",
    "orden": 150,
    "concepto": "Según la NTP 293 del INSST, ¿a qué causas puede deberse el descenso súbito de la presión en el interior del recipiente?",
    "respuesta": "Tal descenso de presión puede ser debido a causas tales como: desprendimiento del disco de ruptura, pérdida de resistencia del recipiente en un incendio con la consiguiente rotura del mismo, perforación del recipiente por impacto, rotura por sobrellenado e incluso disparo de válvulas de seguridad mal diseñadas.",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Bajada súbita de la presión (isoentrópica)», pág. 2. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=2",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Bajada súbita de la presión (isoentrópica)», pág. 2",
    "apartado": "Condiciones para que se produzca una BLEVE"
  },
  {
    "id": "CPEI-T25-OF-0F3284E5",
    "orden": 160,
    "concepto": "Según la NTP 293 del INSST, ¿qué puede ocurrir a un líquido sobrecalentado expuesto a un descenso súbito de presión?",
    "respuesta": "En determinadas condiciones de presión y temperatura un líquido sobrecalentado que se ha expuesto a un descenso súbito de presión puede evaporarse de forma extremadamente violenta al cambiar de estado masivamente por un proceso de formación espontánea y generalizada de burbujas de vapor (nucleación).",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Bajada súbita de la presión (isoentrópica)», pág. 2. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=2",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Bajada súbita de la presión (isoentrópica)», pág. 2",
    "apartado": "Condiciones para que se produzca una BLEVE"
  },
  {
    "id": "CPEI-T25-OF-4E9B6DDD",
    "orden": 170,
    "concepto": "Según la NTP 293 del INSST, si la nucleación espontánea es homogénea, ¿cómo es la explosión respecto de la heterogénea?",
    "respuesta": "Si esta nucleación espontánea es homogénea por afectar a todo el conjunto, la explosión es mucho mas violenta que en el caso de ser heterogénea, al concentrarse en zonas en contacto con la pared interior del recipiente.",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Bajada súbita de la presión (isoentrópica)», pág. 2. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=2",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Bajada súbita de la presión (isoentrópica)», pág. 2",
    "apartado": "Condiciones para que se produzca una BLEVE"
  },
  {
    "id": "CPEI-T25-OF-A7CCDD85",
    "orden": 180,
    "concepto": "Según la NTP 293 del INSST, ¿cómo puede lograrse el sobrecalentamiento de una substancia?",
    "respuesta": "El sobrecalentamiento de una substancia puede lograrse mediante calentamiento, superando su punto de ebullición sin que llegue a transformarse en vapor, o bien disminuyendo la presión, permaneciendo la temperatura constante.",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Termodinámica de la BLEVE», pág. 2. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=2",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Termodinámica de la BLEVE», pág. 2",
    "apartado": "Condiciones para que se produzca una BLEVE"
  },
  {
    "id": "CPEI-T25-OF-D53EBEF2",
    "orden": 190,
    "concepto": "Según la NTP 293 del INSST, ¿qué provoca originariamente la BLEVE?",
    "respuesta": "la BLEVE es provocada originariamente por un descenso brusco de la presión a temperatura constante por las causas ya expuestas.",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Termodinámica de la BLEVE», pág. 2. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=2",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Termodinámica de la BLEVE», pág. 2",
    "apartado": "Condiciones para que se produzca una BLEVE"
  },
  {
    "id": "CPEI-T25-OF-1123D5C5",
    "orden": 200,
    "concepto": "Según la NTP 293 del INSST, según datos experimentales, ¿cuánto oscila la diferencia entre el límite real de sobrecalentamiento que podría provocar la BLEVE y el límite de la tangente a la curva de saturación en el punto crítico a presión atmosférica?",
    "respuesta": "Según datos experimentales se ha comprobado que la diferencia entre el límite real de sobrecalentamiento que podría provocar la BLEVE y el límite establecido por la tangente a la curva de saturación en el punto crítico y a presión atmosférica oscila entre 20 y 35ºC.",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Termodinámica de la BLEVE», pág. 4. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=4",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Termodinámica de la BLEVE», pág. 4",
    "apartado": "Condiciones para que se produzca una BLEVE"
  },
  {
    "id": "CPEI-T25-OF-F52E2352",
    "orden": 210,
    "concepto": "Según la NTP 293 del INSST, en sentido estricto, ¿qué es la BLEVE?",
    "respuesta": "en sentido estricto la BLEVE es la explosión mecánica del recipiente",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Consecuencias de una BLEVE», pág. 5. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=5",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Consecuencias de una BLEVE», pág. 5",
    "apartado": "Definición y naturaleza de la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-8F3D1789",
    "orden": 220,
    "concepto": "Según la NTP 293 del INSST, ¿cuál es el efecto más nocivo de una BLEVE?",
    "respuesta": "El efecto más nocivo de una BLEVE es el derivado de la radiación térmica, aspecto sobre el que se centra esta NTP.",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Consecuencias de una BLEVE», pág. 5. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=5",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Consecuencias de una BLEVE», pág. 5",
    "apartado": "Consecuencias de una BLEVE"
  },
  {
    "id": "CPEI-T25-OF-3BC35C70",
    "orden": 230,
    "concepto": "Según la NTP 293 del INSST, ¿qué provocará la radiación térmica de la bola de fuego formada en una BLEVE?",
    "respuesta": "La altísima radiación térmica de la bola de fuego formada, provocará la muerte de todo ser vivo que quede encerrado en la misma y la posibilidad de propagación de incendios y BLEVE's a instalaciones y recipientes próximos generando un efecto dominó.",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Consecuencias de una BLEVE», pág. 5. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=5",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Consecuencias de una BLEVE», pág. 5",
    "apartado": "Consecuencias de una BLEVE"
  },
  {
    "id": "CPEI-T25-OF-6FABF06C",
    "orden": 240,
    "concepto": "Según la NTP 293 del INSST, ¿hasta qué distancia podrá alcanzar la proyección de fragmentos metálicos del recipiente explosionado?",
    "respuesta": "La proyección de fragmentos metálicos de diferentes tamaños del recipiente explosionado podrá alcanzar distancias considerables, incluso de hasta 1000 m.",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Consecuencias de una BLEVE», pág. 5. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=5",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Consecuencias de una BLEVE», pág. 5",
    "apartado": "Consecuencias de una BLEVE"
  },
  {
    "id": "CPEI-T25-OF-77C475B7",
    "orden": 250,
    "concepto": "Según la NTP 293 del INSST, ¿hasta qué distancias suelen ocurrir los daños graves a personas por sobrepresión y los daños estructurales considerables?",
    "respuesta": "Si bien los daños graves a personas por lesiones pulmonares y/o rotura de tímpano no suelen ocurrir a más de 100 m de la superficie exterior de la bola de fuego, los daños estructurales considerables podrían alcanzar en casos extremos a 500 m desde el centro de la explosión.",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Consecuencias de una BLEVE», pág. 5. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=5",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Consecuencias de una BLEVE», pág. 5",
    "apartado": "Consecuencias de una BLEVE"
  },
  {
    "id": "CPEI-T25-OF-34B39A8F",
    "orden": 260,
    "concepto": "Según la NTP 293 del INSST, ¿mediante qué ecuación se puede obtener el diámetro de la bola de fuego?",
    "respuesta": "D = 6,48. W0,325 (T. N. O.)",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Diámetro de la bola de fuego», pág. 6. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=6",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Diámetro de la bola de fuego», pág. 6",
    "apartado": "Bola de fuego y radiación térmica"
  },
  {
    "id": "CPEI-T25-OF-3A856007",
    "orden": 270,
    "concepto": "Según la NTP 293 del INSST, ¿cuál es la ecuación de la altura del centro de la bola de fuego?",
    "respuesta": "H = 0,75 D",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Altura de la bola de fuego», pág. 6. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=6",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Altura de la bola de fuego», pág. 6",
    "apartado": "Bola de fuego y radiación térmica"
  },
  {
    "id": "CPEI-T25-OF-F6960903",
    "orden": 280,
    "concepto": "Según la NTP 293 del INSST, ¿mediante qué ecuación se obtiene el tiempo de duración de la bola de fuego?",
    "respuesta": "t = 0,852 W0,26 (T. N. O.)",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Duración de la bola de fuego», pág. 6. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=6",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Duración de la bola de fuego», pág. 6",
    "apartado": "Bola de fuego y radiación térmica"
  },
  {
    "id": "CPEI-T25-OF-29FFFD31",
    "orden": 290,
    "concepto": "Según la NTP 293 del INSST, según la experiencia, ¿hasta cuánto puede llegar a durar la bola de fuego en las esferas de gran capacidad?",
    "respuesta": "La experiencia demuestra que la duración puede llegar a durar hasta tres minutos para las esferas de gran capacidad.",
    "fuente": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Duración de la bola de fuego», pág. 6. INSST-NTP293 (PDF oficial, sha256 20d486a5…): https://www.insst.es/documents/94886/7879342/ntp_293.pdf#page=6",
    "localizacion": "INSST, NTP 293 «Explosiones BLEVE (I): evaluación de la radiación térmica», apdo. «Duración de la bola de fuego», pág. 6",
    "apartado": "Bola de fuego y radiación térmica"
  },
  {
    "id": "CPEI-T25-OF-B847A0CC",
    "orden": 300,
    "concepto": "Según la NTP 294 del INSST, una vez producido el fenómeno, ¿qué es difícil evitar?",
    "respuesta": "Una vez el fenómeno se ha producido, es difícil evitar la propagación de incendios y posibles explosiones a recipientes próximos, como los que normalmente se encuentran en las áreas de almacenamiento de líquidos y gases inflamables.",
    "fuente": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», introducción, pág. 1. INSST-NTP294 (PDF oficial, sha256 50bb2e08…): https://www.insst.es/documents/94886/7879342/ntp_294.pdf#page=1",
    "localizacion": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», introducción, pág. 1",
    "apartado": "Medidas preventivas frente a la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-180088D2",
    "orden": 310,
    "concepto": "Según la NTP 294 del INSST, ¿por qué es fundamental evitar que se genere inicialmente una BLEVE y en qué objetivos se engloban las medidas de prevención?",
    "respuesta": "Por ello, es fundamental evitar que se pueda generar inicialmente una BLEVE, por lo que las medidas de prevención irán encaminadas a evitar las condiciones determinantes que permiten la BLEVE; tales medidas se pueden englobar en los siguientes objetivos: Limitación de presiones excesivas. Limitación de temperatura excesivas.",
    "fuente": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», introducción, pág. 1. INSST-NTP294 (PDF oficial, sha256 50bb2e08…): https://www.insst.es/documents/94886/7879342/ntp_294.pdf#page=1",
    "localizacion": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», introducción, pág. 1",
    "apartado": "Medidas preventivas frente a la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-BBBED8E1",
    "orden": 320,
    "concepto": "Según la NTP 294 del INSST, ¿en qué fase deberán contemplarse las medidas de prevención y por qué?",
    "respuesta": "Tales medidas de prevención deberán ser contempladas en la fase de diseño de la instalación dada la dificultad que puede ocasionar el realizar modificaciones una vez los depósitos están en uso.",
    "fuente": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», introducción, pág. 1. INSST-NTP294 (PDF oficial, sha256 50bb2e08…): https://www.insst.es/documents/94886/7879342/ntp_294.pdf#page=1",
    "localizacion": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», introducción, pág. 1",
    "apartado": "Medidas preventivas frente a la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-795BFBF5",
    "orden": 330,
    "concepto": "Según la NTP 294 del INSST, aunque las válvulas de seguridad y los discos de ruptura estén diseñados para controlar ligeros aumentos de presión, ¿qué ocurre frente a explosiones BLEVE?",
    "respuesta": "aunque sí están diseñados para controlar ligeros aumentos de presión, sus funciones no sólo son poco eficaces frente a explosiones BLEVE, sino que además pueden contribuir a favorecerlas.",
    "fuente": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Diseño adecuado de válvulas de seguridad y discos de ruptura», pág. 2. INSST-NTP294 (PDF oficial, sha256 50bb2e08…): https://www.insst.es/documents/94886/7879342/ntp_294.pdf#page=2",
    "localizacion": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Diseño adecuado de válvulas de seguridad y discos de ruptura», pág. 2",
    "apartado": "Medidas preventivas frente a la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-CB3BF8A4",
    "orden": 340,
    "concepto": "Según la NTP 294 del INSST, ¿qué deberán hacer al menos las válvulas de seguridad bien diseñadas frente a una BLEVE?",
    "respuesta": "Las válvulas de seguridad bien diseñadas deberán al menos retrasar el tiempo de aparición de la BLEVE, al ir descargando al exterior y de no existir un incendio considerable hacerla más dificultosa por liberación de fluido interior.",
    "fuente": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Diseño adecuado de válvulas de seguridad y discos de ruptura», pág. 2. INSST-NTP294 (PDF oficial, sha256 50bb2e08…): https://www.insst.es/documents/94886/7879342/ntp_294.pdf#page=2",
    "localizacion": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Diseño adecuado de válvulas de seguridad y discos de ruptura», pág. 2",
    "apartado": "Medidas preventivas frente a la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-89117CA5",
    "orden": 350,
    "concepto": "Según la NTP 294 del INSST, de ser posible, ¿cómo deberían estar dimensionadas las válvulas de alivio de presiones?",
    "respuesta": "las válvulas de alivio de presiones deberían estar dimensionadas para que abrieran antes de alcanzarse la presión correspondiente a la temperatura límite de sobrecalentamiento y ello con una inercia de respuesta mínima.",
    "fuente": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Diseño adecuado de válvulas de seguridad y discos de ruptura», pág. 2. INSST-NTP294 (PDF oficial, sha256 50bb2e08…): https://www.insst.es/documents/94886/7879342/ntp_294.pdf#page=2",
    "localizacion": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Diseño adecuado de válvulas de seguridad y discos de ruptura», pág. 2",
    "apartado": "Medidas preventivas frente a la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-9742C360",
    "orden": 360,
    "concepto": "Según la NTP 294 del INSST, respecto a los discos de ruptura, ¿qué sería recomendable para evitar caídas de presión excesivamente bruscas?",
    "respuesta": "serían recomendables varios discos de ruptura, que con distintas presiones de ruptura y capacidades de desalojo diferentes, eviten la generación de caídas de presión excesivamente bruscas.",
    "fuente": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Diseño adecuado de válvulas de seguridad y discos de ruptura», pág. 2. INSST-NTP294 (PDF oficial, sha256 50bb2e08…): https://www.insst.es/documents/94886/7879342/ntp_294.pdf#page=2",
    "localizacion": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Diseño adecuado de válvulas de seguridad y discos de ruptura», pág. 2",
    "apartado": "Medidas preventivas frente a la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-10F3A022",
    "orden": 370,
    "concepto": "Según la NTP 294 del INSST, ¿cuándo es necesario prever la evacuación rápida del contenido del recipiente?",
    "respuesta": "Es necesario prever la evacuación rápida del contenido del recipiente en el caso de una posible rotura, fisura, cualquier fuga incontrolada o por estar expuesto a una importante radiación térmica.",
    "fuente": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Capacidad de vaciado rápido del recipiente afectado por el riesgo», pág. 3. INSST-NTP294 (PDF oficial, sha256 50bb2e08…): https://www.insst.es/documents/94886/7879342/ntp_294.pdf#page=3",
    "localizacion": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Capacidad de vaciado rápido del recipiente afectado por el riesgo», pág. 3",
    "apartado": "Medidas preventivas frente a la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-DF516AF8",
    "orden": 380,
    "concepto": "Según la NTP 294 del INSST, respecto al grado de llenado, ¿qué se considera una medida de seguridad fundamental?",
    "respuesta": "Es una medida de seguridad fundamental, no sobrepasar nunca el llenado máximo permitido por normativa, el cual está en función de las características del fluido y de sus condiciones de almacenamiento.",
    "fuente": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Control riguroso del grado de llenado de los recipientes», pág. 3. INSST-NTP294 (PDF oficial, sha256 50bb2e08…): https://www.insst.es/documents/94886/7879342/ntp_294.pdf#page=3",
    "localizacion": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Control riguroso del grado de llenado de los recipientes», pág. 3",
    "apartado": "Medidas preventivas frente a la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-6B451CD0",
    "orden": 390,
    "concepto": "Según la NTP 294 del INSST, ¿por qué es fundamental un control riguroso de las medidas de prevención contra incendios?",
    "respuesta": "Dado que el calor radiante producido en los incendios es la principal fuente de generación de estas explosiones, es fundamental un riguroso control sobre las medidas de prevención contra los incendios.",
    "fuente": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Medidas para la limitación de temperaturas excesivas», pág. 3. INSST-NTP294 (PDF oficial, sha256 50bb2e08…): https://www.insst.es/documents/94886/7879342/ntp_294.pdf#page=3",
    "localizacion": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Medidas para la limitación de temperaturas excesivas», pág. 3",
    "apartado": "Medidas preventivas frente a la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-B66C8139",
    "orden": 400,
    "concepto": "Según la NTP 294 del INSST, ¿qué accidentes se han producido por combustiones de la sustancia retenida en el cubeto?",
    "respuesta": "Se han producido accidentes precisamente por combustiones de la sustancia retenida en el cubeto que han provocado la BLEVE de los recipientes situados en él.",
    "fuente": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Cubetos de retención», pág. 3. INSST-NTP294 (PDF oficial, sha256 50bb2e08…): https://www.insst.es/documents/94886/7879342/ntp_294.pdf#page=3",
    "localizacion": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Cubetos de retención», pág. 3",
    "apartado": "Medidas preventivas frente a la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-837814A1",
    "orden": 410,
    "concepto": "Según la NTP 294 del INSST, ¿para qué es imprescindible refrigerar con agua los recipientes?",
    "respuesta": "Esta medida es imprescindible para evitar el impacto térmico sobre la superficie de todo recipiente expuesto a fuego directo o a los efectos de radiación térmica de una BLEVE o incendio generado en un área próxima.",
    "fuente": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Refrigeración de los recipientes con agua», pág. 3. INSST-NTP294 (PDF oficial, sha256 50bb2e08…): https://www.insst.es/documents/94886/7879342/ntp_294.pdf#page=3",
    "localizacion": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Refrigeración de los recipientes con agua», pág. 3",
    "apartado": "Medidas preventivas frente a la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-AF6900E3",
    "orden": 420,
    "concepto": "Según la NTP 294 del INSST, ¿qué parte del depósito deberá rociar en especial el agua contra incendios?",
    "respuesta": "El agua contra incendios deberá rociar todo el depósito pero en especial su parte superior en contacto con la fase vapor en donde pueden alcanzarse fácilmente temperaturas críticas.",
    "fuente": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Refrigeración de los recipientes con agua», pág. 3. INSST-NTP294 (PDF oficial, sha256 50bb2e08…): https://www.insst.es/documents/94886/7879342/ntp_294.pdf#page=3",
    "localizacion": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Refrigeración de los recipientes con agua», pág. 3",
    "apartado": "Medidas preventivas frente a la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-7F2545AE",
    "orden": 430,
    "concepto": "Según la NTP 294 del INSST, ¿cuál es el sistema más seguro de aislamiento térmico de los recipientes?",
    "respuesta": "El enterramiento es obviamente el sistema más seguro de aislamiento.",
    "fuente": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Aislamiento térmico de recipientes», pág. 4. INSST-NTP294 (PDF oficial, sha256 50bb2e08…): https://www.insst.es/documents/94886/7879342/ntp_294.pdf#page=4",
    "localizacion": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Aislamiento térmico de recipientes», pág. 4",
    "apartado": "Medidas preventivas frente a la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-42C443CE",
    "orden": 440,
    "concepto": "Según la NTP 294 del INSST, ¿cuánto tiempo puede resistir a una BLEVE un recipiente expuesto a un incendio?",
    "respuesta": "un recipiente expuesto a un incendio puede resistir a una BLEVE entre unos 10 minutos para fuego directo y cercanos a una hora para fuegos no tan próximos.",
    "fuente": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Aislamiento térmico de recipientes», pág. 4. INSST-NTP294 (PDF oficial, sha256 50bb2e08…): https://www.insst.es/documents/94886/7879342/ntp_294.pdf#page=4",
    "localizacion": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Aislamiento térmico de recipientes», pág. 4",
    "apartado": "Medidas preventivas frente a la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-63F9A464",
    "orden": 450,
    "concepto": "Según la NTP 294 del INSST, ¿por qué es necesario prever los posibles impactos mecánicos sobre las superficies de los recipientes?",
    "respuesta": "Es necesario prever los posibles impactos mecánicos sobre las superficies de los recipientes ya que una perforación de los mismos ocasionaría una bajada brusca de presión que, junto con unas condiciones térmicas adversas, podría originar la BLEVE.",
    "fuente": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Prevención de roturas en las paredes de los depósitos», pág. 4. INSST-NTP294 (PDF oficial, sha256 50bb2e08…): https://www.insst.es/documents/94886/7879342/ntp_294.pdf#page=4",
    "localizacion": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Prevención de roturas en las paredes de los depósitos», pág. 4",
    "apartado": "Medidas preventivas frente a la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-A1B31E36",
    "orden": 460,
    "concepto": "Según la NTP 294 del INSST, ¿cómo deben situarse los recipientes cilíndricos horizontales?",
    "respuesta": "Los recipientes cilíndricos horizontales deben situarse de tal forma que su eje longitudinal no apunte, ni a otros depósitos, ni a zonas con riesgos de incidencia.",
    "fuente": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Prevención de roturas en las paredes de los depósitos», pág. 4. INSST-NTP294 (PDF oficial, sha256 50bb2e08…): https://www.insst.es/documents/94886/7879342/ntp_294.pdf#page=4",
    "localizacion": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Prevención de roturas en las paredes de los depósitos», pág. 4",
    "apartado": "Medidas preventivas frente a la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-7B4DB24E",
    "orden": 470,
    "concepto": "Según la NTP 294 del INSST, para vagones o camiones-cisterna, además de lo anterior, ¿qué se recomienda?",
    "respuesta": "Para vagones o camiones-cisterna, además de lo anterior se recomienda reforzar la estructura portante para minimizar los efectos de choques o vuelcos, al tiempo que se exijan velocidades menores de circulación y evitar en lo posible el tránsito por zonas habitadas.",
    "fuente": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Prevención de roturas en las paredes de los depósitos», pág. 4. INSST-NTP294 (PDF oficial, sha256 50bb2e08…): https://www.insst.es/documents/94886/7879342/ntp_294.pdf#page=4",
    "localizacion": "INSST, NTP 294 «Explosiones BLEVE (II): medidas preventivas», apdo. «Prevención de roturas en las paredes de los depósitos», pág. 4",
    "apartado": "Medidas preventivas frente a la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-B96B859E",
    "orden": 480,
    "concepto": "Según la Enciclopedia OIT del INSST, ¿dónde tiene su origen el término BLEVE?",
    "respuesta": "tiene su origen aquí, en los problemas de las calderas de vapor.",
    "fuente": "INSST, Enciclopedia de Salud y Seguridad en el Trabajo (OIT), Tomo II, Capítulo 41 «Incendios», pág. 41.7 del capítulo (pág. 7 del PDF). INSST-OIT-CAP41 (PDF oficial, sha256 5c847211…): https://www.insst.es/documents/94886/162520/Cap%C3%ADtulo%2041.%20Incendios.pdf#page=7",
    "localizacion": "INSST, Enciclopedia de Salud y Seguridad en el Trabajo (OIT), Tomo II, Capítulo 41 «Incendios», pág. 41.7 del capítulo (pág. 7 del PDF)",
    "apartado": "Definición y naturaleza de la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-159D4531",
    "orden": 490,
    "concepto": "Según la Enciclopedia OIT del INSST, además de su origen en las calderas de vapor, ¿cuándo se emplea también el término BLEVE?",
    "respuesta": "Actualmente, este término se emplea también cuando, en un depósito que contiene un gas licuado a presión, como el LPG (gas de petróleo licuado), se produce un incendio, que libera el contenido inflamable, y éste a su vez entra en combustión produciendo una “bola de fuego”.",
    "fuente": "INSST, Enciclopedia de Salud y Seguridad en el Trabajo (OIT), Tomo II, Capítulo 41 «Incendios», pág. 41.7 del capítulo (pág. 7 del PDF). INSST-OIT-CAP41 (PDF oficial, sha256 5c847211…): https://www.insst.es/documents/94886/162520/Cap%C3%ADtulo%2041.%20Incendios.pdf#page=7",
    "localizacion": "INSST, Enciclopedia de Salud y Seguridad en el Trabajo (OIT), Tomo II, Capítulo 41 «Incendios», pág. 41.7 del capítulo (pág. 7 del PDF)",
    "apartado": "Definición y naturaleza de la BLEVE"
  },
  {
    "id": "CPEI-T25-OF-469EA541",
    "orden": 500,
    "concepto": "Según la ITC MIE APQ-1 (RD 656/2017), ¿qué se deberá tener en cuenta a la hora de diseñar la protección con agua de los recipientes?",
    "respuesta": "Se deberá tener en cuenta el rebosamiento por ebullición (boil-over) a la hora de diseñar la protección con agua de los recipientes.",
    "fuente": "RD 656/2017, Reglamento de Almacenamiento de Productos Químicos, ITC MIE APQ-1, art. 24. BOE-A-2017-8755, texto consolidado (últ. actualización publicada el 25/07/2017): https://www.boe.es/buscar/act.php?id=BOE-A-2017-8755#ar-38",
    "localizacion": "RD 656/2017, Reglamento de Almacenamiento de Productos Químicos, ITC MIE APQ-1, art. 24",
    "apartado": "Boilover (rebosamiento por ebullición)"
  },
  {
    "id": "CPEI-T25-OF-6D39DE59",
    "orden": 510,
    "concepto": "Según la ITC MIE APQ-1 (RD 656/2017), en caso de incendio de un tanque, ¿cuándo puede vaporizarse bruscamente el agua del fondo?",
    "respuesta": "En caso de incendio de un tanque de un producto inmiscible con el agua y de punto de ebullición más alto que el de ésta, si existe agua en el fondo del tanque, la onda de calor de la superficie puede llegar a vaporizarla bruscamente.",
    "fuente": "RD 656/2017, Reglamento de Almacenamiento de Productos Químicos, ITC MIE APQ-1, art. 24. BOE-A-2017-8755, texto consolidado (últ. actualización publicada el 25/07/2017): https://www.boe.es/buscar/act.php?id=BOE-A-2017-8755#ar-38",
    "localizacion": "RD 656/2017, Reglamento de Almacenamiento de Productos Químicos, ITC MIE APQ-1, art. 24",
    "apartado": "Boilover (rebosamiento por ebullición)"
  },
  {
    "id": "CPEI-T25-OF-D8A8B3A8",
    "orden": 520,
    "concepto": "Según la ITC MIE APQ-1 (RD 656/2017), si se vaporiza bruscamente el agua del fondo del tanque, ¿qué se produciría entonces?",
    "respuesta": "Se produciría entonces una eyección del producto inflamado (bola de fuego), con intenso flujo térmico.",
    "fuente": "RD 656/2017, Reglamento de Almacenamiento de Productos Químicos, ITC MIE APQ-1, art. 24. BOE-A-2017-8755, texto consolidado (últ. actualización publicada el 25/07/2017): https://www.boe.es/buscar/act.php?id=BOE-A-2017-8755#ar-38",
    "localizacion": "RD 656/2017, Reglamento de Almacenamiento de Productos Químicos, ITC MIE APQ-1, art. 24",
    "apartado": "Boilover (rebosamiento por ebullición)"
  }
];
