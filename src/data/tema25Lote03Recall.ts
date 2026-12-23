/** Tema 25 · lote 3: almacenamiento de productos químicos (RD 656/2017 ITC MIE APQ-1). Solo fuentes oficiales públicas (PR de separación de #338). */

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
  "title": "Tema 25 · lote 3: almacenamiento de productos químicos (RD 656/2017 ITC MIE APQ-1)",
  "count": 3,
  "source": "RD 656/2017 ITC MIE APQ-1 art. 24 (BOE-A-2017-8755); fichas literales"
} as const;

export const TEMA25_LOTE03_RECALL_CARDS: Tema25Lote03RecallCard[] = [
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
