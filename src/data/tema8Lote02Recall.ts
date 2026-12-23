/** Tema 8 · lote 2: inflamabilidad, líquidos combustibles e incendios forestales (BOE y MITECO). Solo fuentes oficiales públicas (PR de separación de #338). */

export type Tema8Lote02RecallCard = {
  id: string;
  orden: number;
  concepto: string;
  respuesta: string;
  fuente: string;
  localizacion: string;
  apartado: string;
};

export const TEMA8_LOTE02_RECALL_META = {
  "tema": 8,
  "lote": "lote02",
  "title": "Tema 8 · lote 2: inflamabilidad, líquidos combustibles e incendios forestales (BOE y MITECO)",
  "count": 17,
  "source": "RD 656/2017 ITC MIE APQ-0 y APQ-1 (BOE-A-2017-8755), Ley 43/2003 de Montes (BOE-A-2003-21339) y MITECO; fichas literales"
} as const;

export const TEMA8_LOTE02_RECALL_CARDS: Tema8Lote02RecallCard[] = [
  {
    "id": "CPEI-T08-OF-3366C586",
    "orden": 640,
    "concepto": "Según la ITC MIE APQ-0 (RD 656/2017), ¿cómo se define la explosión?",
    "respuesta": "Liberación súbita de energía en forma de onda de presión bien por la pérdida de contención de un recipiente y/o por la rápida generación de gases debido a una reacción química.",
    "fuente": "RD 656/2017, Reglamento de Almacenamiento de Productos Químicos, ITC MIE APQ-0, art. 2.21. BOE-A-2017-8755, texto consolidado (últ. actualización publicada el 25/07/2017): https://www.boe.es/buscar/act.php?id=BOE-A-2017-8755#ar-14",
    "localizacion": "RD 656/2017, Reglamento de Almacenamiento de Productos Químicos, ITC MIE APQ-0, art. 2.21",
    "apartado": "Explosiones"
  },
  {
    "id": "CPEI-T08-OF-10425D38",
    "orden": 650,
    "concepto": "Según la ITC MIE APQ-0 (RD 656/2017), ¿cómo se define la deflagración?",
    "respuesta": "Propagación de una onda de presión a una velocidad inferior que la del sonido en el medio de reacción.",
    "fuente": "RD 656/2017, Reglamento de Almacenamiento de Productos Químicos, ITC MIE APQ-0, art. 2.17. BOE-A-2017-8755, texto consolidado (últ. actualización publicada el 25/07/2017): https://www.boe.es/buscar/act.php?id=BOE-A-2017-8755#ar-14",
    "localizacion": "RD 656/2017, Reglamento de Almacenamiento de Productos Químicos, ITC MIE APQ-0, art. 2.17",
    "apartado": "Explosiones"
  },
  {
    "id": "CPEI-T08-OF-0D6B4E14",
    "orden": 660,
    "concepto": "Según la ITC MIE APQ-0 (RD 656/2017), ¿cómo se define la detonación?",
    "respuesta": "Propagación de una zona de reacción a una velocidad igual o superior que la del sonido en el medio de reacción.",
    "fuente": "RD 656/2017, Reglamento de Almacenamiento de Productos Químicos, ITC MIE APQ-0, art. 2.19. BOE-A-2017-8755, texto consolidado (últ. actualización publicada el 25/07/2017): https://www.boe.es/buscar/act.php?id=BOE-A-2017-8755#ar-14",
    "localizacion": "RD 656/2017, Reglamento de Almacenamiento de Productos Químicos, ITC MIE APQ-0, art. 2.19",
    "apartado": "Explosiones"
  },
  {
    "id": "CPEI-T08-OF-4637E95F",
    "orden": 670,
    "concepto": "Según la ITC MIE APQ-0 (RD 656/2017), ¿qué es un líquido combustible?",
    "respuesta": "Líquido con un punto de inflamación superior a 60 °C.",
    "fuente": "RD 656/2017, Reglamento de Almacenamiento de Productos Químicos, ITC MIE APQ-0, art. 2.35. BOE-A-2017-8755, texto consolidado (últ. actualización publicada el 25/07/2017): https://www.boe.es/buscar/act.php?id=BOE-A-2017-8755#ar-14",
    "localizacion": "RD 656/2017, Reglamento de Almacenamiento de Productos Químicos, ITC MIE APQ-0, art. 2.35",
    "apartado": "Punto de inflamación y otras temperaturas"
  },
  {
    "id": "CPEI-T08-OF-C50B246C",
    "orden": 680,
    "concepto": "Según la ITC MIE APQ-0 (RD 656/2017), ¿qué es un líquido inflamable?",
    "respuesta": "Líquido con un punto de inflamación no superior a 60 °C.",
    "fuente": "RD 656/2017, Reglamento de Almacenamiento de Productos Químicos, ITC MIE APQ-0, art. 2.38. BOE-A-2017-8755, texto consolidado (últ. actualización publicada el 25/07/2017): https://www.boe.es/buscar/act.php?id=BOE-A-2017-8755#ar-14",
    "localizacion": "RD 656/2017, Reglamento de Almacenamiento de Productos Químicos, ITC MIE APQ-0, art. 2.38",
    "apartado": "Punto de inflamación y otras temperaturas"
  },
  {
    "id": "CPEI-T08-OF-285F8C83",
    "orden": 690,
    "concepto": "Según la ITC MIE APQ-1 (RD 656/2017), ¿qué productos forman la clase B?",
    "respuesta": "Productos cuyo punto de inflamación es inferior a 55 °C y no están comprendidos en la clase A.",
    "fuente": "RD 656/2017, Reglamento de Almacenamiento de Productos Químicos, ITC MIE APQ-1, art. 4.2. BOE-A-2017-8755, texto consolidado (últ. actualización publicada el 25/07/2017): https://www.boe.es/buscar/act.php?id=BOE-A-2017-8755#ar-18",
    "localizacion": "RD 656/2017, Reglamento de Almacenamiento de Productos Químicos, ITC MIE APQ-1, art. 4.2",
    "apartado": "Punto de inflamación y otras temperaturas"
  },
  {
    "id": "CPEI-T08-OF-AAC55655",
    "orden": 700,
    "concepto": "Según la ITC MIE APQ-1 (RD 656/2017), ¿qué productos forman la clase C?",
    "respuesta": "Productos cuyo punto de inflamación está comprendido entre 55 °C y 100 °C.",
    "fuente": "RD 656/2017, Reglamento de Almacenamiento de Productos Químicos, ITC MIE APQ-1, art. 4.3. BOE-A-2017-8755, texto consolidado (últ. actualización publicada el 25/07/2017): https://www.boe.es/buscar/act.php?id=BOE-A-2017-8755#ar-18",
    "localizacion": "RD 656/2017, Reglamento de Almacenamiento de Productos Químicos, ITC MIE APQ-1, art. 4.3",
    "apartado": "Punto de inflamación y otras temperaturas"
  },
  {
    "id": "CPEI-T08-OF-7C266518",
    "orden": 710,
    "concepto": "Según la Ley 43/2003, de Montes, ¿qué es un incendio forestal?",
    "respuesta": "el fuego que se extiende sin control sobre combustibles forestales situados en el monte.",
    "fuente": "Ley 43/2003, de Montes, art. 6.k). BOE-A-2003-21339, texto consolidado (últ. actualización publicada el 09/11/2024): https://www.boe.es/buscar/act.php?id=BOE-A-2003-21339#a6",
    "localizacion": "Ley 43/2003, de Montes, art. 6.k)",
    "apartado": "Clasificación de los fuegos"
  },
  {
    "id": "CPEI-T08-OF-ADA3BFB2",
    "orden": 720,
    "concepto": "Según el manual del MITECO sobre incendios forestales, ¿qué supone la conjunción de oxígeno, combustible y calor y la ausencia de alguno de ellos?",
    "respuesta": "En adecuadas proporciones, la conjunción de estos tres factores es suficiente para generar fuego y la ausencia de alguno de ellos supone su extinción.",
    "fuente": "MITECO, «Evita el fuego... la diversidad es vida» (manual para docentes), pág. 7. MITECO-EVITA-FUEGO (PDF oficial, sha256 acb8a21d…): https://www.miteco.gob.es/content/dam/miteco/es/biodiversidad/temas/incendios-forestales/dossier_tecnico_tcm30-153331.pdf#page=7",
    "localizacion": "MITECO, «Evita el fuego... la diversidad es vida» (manual para docentes), bloque I, «Conociendo el fuego: qué es y cómo se produce», pág. 7 del PDF",
    "apartado": "Condiciones y elementos del fuego"
  },
  {
    "id": "CPEI-T08-OF-899F36B1",
    "orden": 730,
    "concepto": "Según el manual del MITECO sobre incendios forestales, ¿qué es el frente de desecación y qué constituye el frente de avance?",
    "respuesta": "Esta forma de energía que llega primero, y que tiene efectos devastadores sobre la vegetación, se conoce con el nombre de frente de desecación, mientras que el frente de avance lo constituyen las llamas que llegan con posterioridad.",
    "fuente": "MITECO, «Evita el fuego... la diversidad es vida» (manual para docentes), pág. 10. MITECO-EVITA-FUEGO (PDF oficial, sha256 acb8a21d…): https://www.miteco.gob.es/content/dam/miteco/es/biodiversidad/temas/incendios-forestales/dossier_tecnico_tcm30-153331.pdf#page=10",
    "localizacion": "MITECO, «Evita el fuego... la diversidad es vida» (manual para docentes), bloque I, «La propagación del fuego por el monte», pág. 10 del PDF (folio 11)",
    "apartado": "Velocidad y formas de propagación"
  },
  {
    "id": "CPEI-T08-OF-39465C40",
    "orden": 740,
    "concepto": "Según el manual del MITECO sobre incendios forestales, ¿en qué tiene especial importancia la transmisión del calor por convección en un incendio forestal?",
    "respuesta": "La transmisión del calor por convección tiene especial importancia en la rapidez del avance de un incendio ladera arriba y en el paso del fuego del sotobosque a las copas de los árboles.",
    "fuente": "MITECO, «Evita el fuego... la diversidad es vida» (manual para docentes), pág. 10. MITECO-EVITA-FUEGO (PDF oficial, sha256 acb8a21d…): https://www.miteco.gob.es/content/dam/miteco/es/biodiversidad/temas/incendios-forestales/dossier_tecnico_tcm30-153331.pdf#page=10",
    "localizacion": "MITECO, «Evita el fuego... la diversidad es vida» (manual para docentes), bloque I, «La propagación del fuego por el monte», pág. 10 del PDF (folio 11)",
    "apartado": "Velocidad y formas de propagación"
  },
  {
    "id": "CPEI-T08-OF-7F6379EB",
    "orden": 750,
    "concepto": "Según el manual del MITECO sobre incendios forestales, ¿en función de qué suelen clasificarse los fuegos forestales?",
    "respuesta": "Los fuegos forestales suelen clasificarse en función del estrato vegetal al que afecten.",
    "fuente": "MITECO, «Evita el fuego... la diversidad es vida» (manual para docentes), pág. 12. MITECO-EVITA-FUEGO (PDF oficial, sha256 acb8a21d…): https://www.miteco.gob.es/content/dam/miteco/es/biodiversidad/temas/incendios-forestales/dossier_tecnico_tcm30-153331.pdf#page=12",
    "localizacion": "MITECO, «Evita el fuego... la diversidad es vida» (manual para docentes), bloque I, «Clases de fuegos forestales», pág. 12 del PDF (folio 13)",
    "apartado": "Clasificación de los fuegos"
  },
  {
    "id": "CPEI-T08-OF-C70BC2D8",
    "orden": 760,
    "concepto": "Según el manual del MITECO sobre incendios forestales, ¿cuándo se habla de fuego de superficie o de suelo?",
    "respuesta": "ocurre cuando el incendio sólo afecta a las plantas y restos vegetales más próximos a la superficie del suelo y respeta las copas de los árboles, si es que los hay.",
    "fuente": "MITECO, «Evita el fuego... la diversidad es vida» (manual para docentes), pág. 12. MITECO-EVITA-FUEGO (PDF oficial, sha256 acb8a21d…): https://www.miteco.gob.es/content/dam/miteco/es/biodiversidad/temas/incendios-forestales/dossier_tecnico_tcm30-153331.pdf#page=12",
    "localizacion": "MITECO, «Evita el fuego... la diversidad es vida» (manual para docentes), bloque I, «Clases de fuegos forestales», pág. 12 del PDF (folio 13)",
    "apartado": "Clasificación de los fuegos"
  },
  {
    "id": "CPEI-T08-OF-D4A245A8",
    "orden": 770,
    "concepto": "Según el manual del MITECO sobre incendios forestales, ¿por qué el fuego de copas avanza más rápido que el de superficie?",
    "respuesta": "Como normalmente el viento sopla con más fuerza a la altura de las copas que en el suelo, este tipo de fuego avanza más rápido que el de superficie.",
    "fuente": "MITECO, «Evita el fuego... la diversidad es vida» (manual para docentes), pág. 12. MITECO-EVITA-FUEGO (PDF oficial, sha256 acb8a21d…): https://www.miteco.gob.es/content/dam/miteco/es/biodiversidad/temas/incendios-forestales/dossier_tecnico_tcm30-153331.pdf#page=12",
    "localizacion": "MITECO, «Evita el fuego... la diversidad es vida» (manual para docentes), bloque I, «Clases de fuegos forestales», pág. 12 del PDF (folio 13)",
    "apartado": "Clasificación de los fuegos"
  },
  {
    "id": "CPEI-T08-OF-EBFE46AD",
    "orden": 780,
    "concepto": "Según el manual del MITECO sobre incendios forestales, ¿qué es el fuego de subsuelo?",
    "respuesta": "es el que se propaga bajo la superficie, alimentándose de materia orgánica seca, raíces o turba.",
    "fuente": "MITECO, «Evita el fuego... la diversidad es vida» (manual para docentes), pág. 12. MITECO-EVITA-FUEGO (PDF oficial, sha256 acb8a21d…): https://www.miteco.gob.es/content/dam/miteco/es/biodiversidad/temas/incendios-forestales/dossier_tecnico_tcm30-153331.pdf#page=12",
    "localizacion": "MITECO, «Evita el fuego... la diversidad es vida» (manual para docentes), bloque I, «Clases de fuegos forestales», pág. 12 del PDF (folio 13)",
    "apartado": "Clasificación de los fuegos"
  },
  {
    "id": "CPEI-T08-OF-3B4BC4C7",
    "orden": 790,
    "concepto": "Según el manual del MITECO sobre incendios forestales, ¿qué son los focos secundarios de un incendio forestal?",
    "respuesta": "son zonas de propagación del incendio más allá del foco principal.",
    "fuente": "MITECO, «Evita el fuego... la diversidad es vida» (manual para docentes), pág. 13. MITECO-EVITA-FUEGO (PDF oficial, sha256 acb8a21d…): https://www.miteco.gob.es/content/dam/miteco/es/biodiversidad/temas/incendios-forestales/dossier_tecnico_tcm30-153331.pdf#page=13",
    "localizacion": "MITECO, «Evita el fuego... la diversidad es vida» (manual para docentes), bloque I, partes de un incendio forestal, pág. 13 del PDF (folio 14)",
    "apartado": "Clasificación de los fuegos"
  },
  {
    "id": "CPEI-T08-OF-C9E3C9CB",
    "orden": 800,
    "concepto": "Según el manual del MITECO sobre incendios forestales, ¿cuándo se califica un fuego como conato de incendio?",
    "respuesta": "Si el fuego no llega a consumir una hectárea de terreno no se considerará un incendio forestal propiamente dicho y se quedará con el calificativo de conato de incendio.",
    "fuente": "MITECO, «Evita el fuego... la diversidad es vida» (manual para docentes), pág. 24. MITECO-EVITA-FUEGO (PDF oficial, sha256 acb8a21d…): https://www.miteco.gob.es/content/dam/miteco/es/biodiversidad/temas/incendios-forestales/dossier_tecnico_tcm30-153331.pdf#page=24",
    "localizacion": "MITECO, «Evita el fuego... la diversidad es vida» (manual para docentes), bloque II, «Las primeras acciones», pág. 24 del PDF (folio 25)",
    "apartado": "Clasificación de los fuegos"
  }
];
