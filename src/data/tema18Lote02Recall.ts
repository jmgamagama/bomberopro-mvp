/** Tema 18 · lote 2: flashover, backdraft, explosión de humo e inflamabilidad. Fichas literales del Manual de incendios
 * del CEIS Guadalajara y Grupo Tragsa (v6, 2015; partes 1 y 3; licencia CC BY-NC-SA 4.0: obra derivada con la misma licencia),
 * cotejadas con scripts/verificar-t18-lote02.py (feat/t18-flashover, 08/11/2026). Generado por
 * data/tema18/fichas_tema18_lote02.py: no editar a mano. */

export type Tema18Lote02RecallCard = {
  id: string;
  orden: number;
  concepto: string;
  respuesta: string;
  fuente: string;
  localizacion: string;
  apartado: string;
};

export const TEMA18_LOTE02_RECALL_META = {
  "tema": 18,
  "lote": "lote02",
  "title": "Tema 18 · lote 2: flashover, backdraft, explosión de humo e inflamabilidad (Manual de incendios del CEIS Guadalajara)",
  "count": 66,
  "source": "CEIS Guadalajara y Grupo Tragsa, Manual de incendios v6 (2015), partes 1 y 3, licencia CC BY-NC-SA 4.0; fichas literales"
} as const;

export const TEMA18_LOTE02_RECALL_CARDS: Tema18Lote02RecallCard[] = [
  {
    "id": "CPEI-T18-OF-964C4158",
    "orden": 10,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué es un incendio de interior?",
    "respuesta": "Un incendio de interior es aquel fuego que se desarrolla fuera de control en un espacio físico limitado, de modo que no existe transferencia libre de calor ni intercambio libre de fluidos (ya sean gases de incendio o aire fresco) hacia el exterior.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 87. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=5",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1 «Desarrollo de incendios de interior», pág. 87 (pág. 5 del PDF)",
    "apartado": "Inicio, desarrollo y propagación"
  },
  {
    "id": "CPEI-T18-OF-09D0B2DD",
    "orden": 20,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué distingue a un incendio confinado en cuanto al intercambio de gases con el exterior?",
    "respuesta": "En un incendio confinado, la transferencia de gases con el exterior es nula.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 87. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=5",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1 «Desarrollo de incendios de interior», pág. 87 (pág. 5 del PDF)",
    "apartado": "Inicio, desarrollo y propagación"
  },
  {
    "id": "CPEI-T18-OF-DC2EA62C",
    "orden": 30,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué fases muestra el estudio clásico en laboratorio del desarrollo de un incendio de interior?",
    "respuesta": "El estudio clásico en laboratorio del desarrollo de incendio de interior muestra tres fases bien diferenciadas: crecimiento, pleno desarrollo y decaimiento.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 87. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=5",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.1 «Desarrollo genérico de un incendio de interior», pág. 87 (pág. 5 del PDF)",
    "apartado": "Inicio, desarrollo y propagación"
  },
  {
    "id": "CPEI-T18-OF-71B59387",
    "orden": 40,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué es lo característico de la fase de crecimiento en cuanto a la temperatura?",
    "respuesta": "lo característico de esta etapa es un aumento exponencial de la temperatura.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 87. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=5",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.1 a) «Fase de crecimiento», pág. 87 (pág. 5 del PDF)",
    "apartado": "Inicio, desarrollo y propagación"
  },
  {
    "id": "CPEI-T18-OF-654E6802",
    "orden": 50,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, en la fase de crecimiento se forman dos estratos en el recinto; ¿qué es el plano neutro?",
    "respuesta": "La división entre ambos coincide, aproximadamente, con el denominado plano neutro, límite horizontal donde las presiones son idénticas a las exteriores.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 88. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=6",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.1 a) «Fase de crecimiento», pág. 88 (pág. 6 del PDF)",
    "apartado": "Inicio, desarrollo y propagación"
  },
  {
    "id": "CPEI-T18-OF-8438EDB7",
    "orden": 60,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, cuando el colchón de gases de incendio alcanza su punto de inflamabilidad, ¿qué diferencia un rollover de un flashover?",
    "respuesta": "Esta inflamación puede localizarse en zonas puntuales del colchón de gases, generándose los denominados rollover, o producirse de forma generalizada en todo el recinto, en cuyo caso se hablaría de flashover.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 88. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=6",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.1 a) «Fase de crecimiento», pág. 88 (pág. 6 del PDF)",
    "apartado": "Flashover y rollover"
  },
  {
    "id": "CPEI-T18-OF-C8DDD86B",
    "orden": 70,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿desembocan todos los incendios de interior en un flashover?",
    "respuesta": "No todos los incendios de interior desembocan en un estado de flashover.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 88. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=6",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.1 a) «Fase de crecimiento», pág. 88 (pág. 6 del PDF)",
    "apartado": "Flashover y rollover"
  },
  {
    "id": "CPEI-T18-OF-25172201",
    "orden": 80,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, además de la temperatura o del oxígeno insuficientes, ¿qué otra causa puede impedir el flashover relacionada con el límite inferior de inflamabilidad?",
    "respuesta": "En otras ocasiones, simplemente la fracción de combustible (la proporción de combustible disponible) en el colchón de gases es insuficiente para alcanzar el límite inferior de inflamabilidad.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 88. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=6",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.1 a) «Fase de crecimiento», pág. 88 (pág. 6 del PDF)",
    "apartado": "Flashover y rollover"
  },
  {
    "id": "CPEI-T18-OF-EB36634B",
    "orden": 90,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, en un incendio confinado en fase de pleno desarrollo, ¿dónde queda el plano neutro?",
    "respuesta": "Sin embargo, en incendios confinados, el plano neutro cae prácticamente hasta el suelo.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 89. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=7",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.1 b) «Fase de pleno desarrollo», pág. 89 (pág. 7 del PDF)",
    "apartado": "Inicio, desarrollo y propagación"
  },
  {
    "id": "CPEI-T18-OF-16869739",
    "orden": 100,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿por qué decae un incendio de interior en la fase de decaimiento?",
    "respuesta": "Con el tiempo, el recinto pierde temperatura y el incendio decae, bien porque el combustible se consume, bien porque, ante la falta de ventilación, la potencia del incendio no es suficiente para compensar las pérdidas de calor hacia el entorno.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 89. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=7",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.1 c) «Fase de decaimiento», pág. 89 (pág. 7 del PDF)",
    "apartado": "Inicio, desarrollo y propagación"
  },
  {
    "id": "CPEI-T18-OF-15E24442",
    "orden": 110,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara (definición tomada de la NFPA 921, 2008), ¿qué es un incendio limitado por el combustible (ILC)?",
    "respuesta": "Incendio limitado por el combustible es aquél en el que la emisión de calor y su crecimiento están limitados por características del combustible (cantidad y distribución), habiendo una proporción adecuada de aire para la combustión.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 90. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=8",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.2 «Incendios limitados por el combustible (ILC)», pág. 90 (pág. 8 del PDF)",
    "apartado": "Incendios limitados por el combustible y por la ventilación"
  },
  {
    "id": "CPEI-T18-OF-E40209D9",
    "orden": 120,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué es un incendio limitado por la ventilación (ILV)?",
    "respuesta": "Incendio limitado por la ventilación es aquél en el que su crecimiento y potencia queda limitado por la cantidad de oxígeno disponible.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 90. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=8",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.3 «Incendios limitados por la ventilación (ILV)», pág. 90 (pág. 8 del PDF)",
    "apartado": "Incendios limitados por el combustible y por la ventilación"
  },
  {
    "id": "CPEI-T18-OF-F824F9A0",
    "orden": 130,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué le ocurre a la concentración de oxígeno en la transición de ILC a ILV?",
    "respuesta": "En la transición de ILC a ILV, la concentración de oxígeno cae rápidamente.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 91. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=9",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.4 «Diferencias entre ILC e ILV», pág. 91 (pág. 9 del PDF)",
    "apartado": "Incendios limitados por el combustible y por la ventilación"
  },
  {
    "id": "CPEI-T18-OF-929C53D8",
    "orden": 140,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, en los recintos con ILV llenos de gases de incendio a alta temperatura, ¿por qué esos gases suelen estar fuera de su punto de inflamabilidad?",
    "respuesta": "En la mayoría de los casos, estos gases se encuentran fuera de su punto de inflamabilidad, no porque no exista temperatura, sino porque la mezcla es excesivamente rica en combustible frente a la proporción de comburente.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 91. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=9",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.4 «Diferencias entre ILC e ILV», pág. 91 (pág. 9 del PDF)",
    "apartado": "Inflamabilidad de los gases de incendio"
  },
  {
    "id": "CPEI-T18-OF-313B45B9",
    "orden": 150,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara (definición tomada de la NFPA 921, 2008), ¿qué es el flashover?",
    "respuesta": "Flashover es la fase transitoria en el desarrollo de un incendio de interior en el que las superficies expuestas a la radiación térmica alcanzan su temperatura de inflamación de una manera casi simultánea y el incendio se extiende rápidamente por todo el espacio disponible generalizando el incendio en el recinto.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 92. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=10",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.5 «Flashover», pág. 92 (pág. 10 del PDF)",
    "apartado": "Flashover y rollover"
  },
  {
    "id": "CPEI-T18-OF-E9709ACC",
    "orden": 160,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿pasa siempre el desarrollo de un incendio por una fase de flashover?",
    "respuesta": "El desarrollo de un incendio no siempre transcurre por una fase de flashover.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 92. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=10",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.5 «Flashover», pág. 92 (pág. 10 del PDF)",
    "apartado": "Flashover y rollover"
  },
  {
    "id": "CPEI-T18-OF-32624933",
    "orden": 170,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué circunstancia relativa a la carga de combustible debe darse para que concurra el flashover?",
    "respuesta": "Carga de combustible suficiente como para generar un colchón de gases cuya radiación permita que las superficies expuestas alcancen su temperatura de inflamación.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 92. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=10",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.5 «Flashover», pág. 92 (pág. 10 del PDF)",
    "apartado": "Flashover y rollover"
  },
  {
    "id": "CPEI-T18-OF-2E1B225A",
    "orden": 180,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué circunstancia relativa al oxígeno debe darse para que concurra el flashover?",
    "respuesta": "Proporción de oxígeno adecuada de modo que la mezcla de gases se encuentre en su ventana de inflamabilidad (temperatura y relación combustible/comburente).",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 92. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=10",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.5 «Flashover», pág. 92 (pág. 10 del PDF)",
    "apartado": "Flashover y rollover"
  },
  {
    "id": "CPEI-T18-OF-20DAB02F",
    "orden": 190,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿cómo deben interpretarse los indicadores de que un incendio puede producir un flashover en corto espacio de tiempo?",
    "respuesta": "Podemos esperar que el incendio produzca un flashover en corto espacio de tiempo cuando se presentan distintos indicadores que, en ningún caso, deben interpretarse como señal inequívoca de que se vaya a producir este fenómeno",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 92. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=10",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.5 «Flashover», pág. 92 (pág. 10 del PDF)",
    "apartado": "Flashover y rollover"
  },
  {
    "id": "CPEI-T18-OF-9FC63A4B",
    "orden": 200,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué indicador de flashover se refiere al momento de la fase de crecimiento en que está el incendio?",
    "respuesta": "Incendio próximo a concluir su fase de crecimiento.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 92. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=10",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.5 «Flashover», pág. 92 (pág. 10 del PDF)",
    "apartado": "Flashover y rollover"
  },
  {
    "id": "CPEI-T18-OF-38856FFB",
    "orden": 210,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué aspecto del colchón de gases de incendio es un indicador de flashover?",
    "respuesta": "Colchón de gases de incendio denso y muy oscuro.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 92. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=10",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.5 «Flashover», pág. 92 (pág. 10 del PDF)",
    "apartado": "Flashover y rollover"
  },
  {
    "id": "CPEI-T18-OF-9C165F60",
    "orden": 220,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué indicador de flashover se refiere al plano neutro aunque el incendio esté ventilado?",
    "respuesta": "A pesar de la ventilación, el plano neutro desciende hasta casi el nivel de suelo.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 92. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=10",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.5 «Flashover», pág. 92 (pág. 10 del PDF)",
    "apartado": "Flashover y rollover"
  },
  {
    "id": "CPEI-T18-OF-FF2B2897",
    "orden": 230,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué indicador de flashover tiene que ver con los rollover?",
    "respuesta": "Lenguas de gases inflamados (rollover) en el colchón de gases de incendio.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 92. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=10",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.5 «Flashover», pág. 92 (pág. 10 del PDF)",
    "apartado": "Flashover y rollover"
  },
  {
    "id": "CPEI-T18-OF-AC6BA22F",
    "orden": 240,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué se produce durante la fase de flashover que intensifica el riesgo para los bomberos del interior?",
    "respuesta": "Durante la fase de flashover se produce un pico puntual en la potencia del incendio, una ligera sobrepresión y un elevado nivel de radiación térmica que intensifica el riesgo para los bomberos que se encuentren en el interior.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 92. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=10",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.5 «Flashover», pág. 92 (pág. 10 del PDF)",
    "apartado": "Flashover y rollover"
  },
  {
    "id": "CPEI-T18-OF-59FCC4B9",
    "orden": 250,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, para evitar un flashover con efectivos en el interior, ¿qué se busca al actuar sobre la temperatura del colchón de gases?",
    "respuesta": "Reducir la temperatura del colchón de gases de incendio de forma que se reduzca su inflamabilidad.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 92. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=10",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.5 «Flashover», pág. 92 (pág. 10 del PDF)",
    "apartado": "Flashover y rollover"
  },
  {
    "id": "CPEI-T18-OF-71453F87",
    "orden": 260,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, para evitar un flashover con efectivos en el interior, ¿para qué se diluye el colchón de gases con vapor de agua?",
    "respuesta": "Diluir el colchón de gases con vapor de agua para situarlo fuera de rango de inflamabilidad.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 92. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=10",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.5 «Flashover», pág. 92 (pág. 10 del PDF)",
    "apartado": "Flashover y rollover"
  },
  {
    "id": "CPEI-T18-OF-420251D7",
    "orden": 270,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, al barrer los gases de incendio con ventilación forzada para evitar un flashover, ¿cómo debe hacerse ese barrido?",
    "respuesta": "Este barrido deberá hacerse sin provocar excesivas turbulencias que mezclen los gases de incendio con el aire aportado.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 92. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=10",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.5 «Flashover», pág. 92 (pág. 10 del PDF)",
    "apartado": "Flashover y rollover"
  },
  {
    "id": "CPEI-T18-OF-65EF0816",
    "orden": 280,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué es un incendio infraventilado?",
    "respuesta": "Un incendio infraventilado es un incendio de interior que alcanza el estado de incendio limitado por la ventilación sin transcurrir por un etapa de flashover.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 93. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=11",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.6 «Incendios infraventilados», pág. 93 (pág. 11 del PDF)",
    "apartado": "Incendio infraventilado y flashover inducido por la ventilación"
  },
  {
    "id": "CPEI-T18-OF-ABFBFC4E",
    "orden": 290,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué se denomina fracción de combustible?",
    "respuesta": "Denominamos fracción de combustible a la proporción de combustible disponible en el colchón de gases.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 93. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=11",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.6 «Incendios infraventilados», pág. 93 (pág. 11 del PDF)",
    "apartado": "Incendio infraventilado y flashover inducido por la ventilación"
  },
  {
    "id": "CPEI-T18-OF-BA6662B4",
    "orden": 300,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, con edificaciones muy aisladas y combustibles sintéticos, ¿qué lugar ocupan hoy los incendios infraventilados a la llegada a siniestro?",
    "respuesta": "los incendios infraventilados son comunes y constituyen el escenario más frecuente a la llegada a siniestro.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 93. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=11",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.6 «Incendios infraventilados», pág. 93 (pág. 11 del PDF)",
    "apartado": "Incendio infraventilado y flashover inducido por la ventilación"
  },
  {
    "id": "CPEI-T18-OF-C4169744",
    "orden": 310,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué es el flashover inducido por la ventilación?",
    "respuesta": "El flashover inducido por la ventilación es un flashover producto de la ventilación realizada en un incendio infraventilado.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 93. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=11",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.7 «Flashover inducido por la ventilación», pág. 93 (pág. 11 del PDF)",
    "apartado": "Incendio infraventilado y flashover inducido por la ventilación"
  },
  {
    "id": "CPEI-T18-OF-84B15C0C",
    "orden": 320,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, además de los indicadores clásicos de flashover, ¿qué es característico del flashover inducido por la ventilación desde que se practica la apertura?",
    "respuesta": "es característica la formación creciente de flujos de entrada de aire y salida de gases desde el momento en que se practica la apertura.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 94. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=12",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.7 «Flashover inducido por la ventilación», pág. 94 (pág. 12 del PDF)",
    "apartado": "Incendio infraventilado y flashover inducido por la ventilación"
  },
  {
    "id": "CPEI-T18-OF-4AB08C5B",
    "orden": 330,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué puede generar una ventilación inadecuada cuando los efectivos ya están dentro del recinto?",
    "respuesta": "Una ventilación inadecuada puede generar un flashover inducido por la ventilación cuando los efectivos ya están en el interior del recinto.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 94. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=12",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.7 «Flashover inducido por la ventilación», pág. 94 (pág. 12 del PDF)",
    "apartado": "Incendio infraventilado y flashover inducido por la ventilación"
  },
  {
    "id": "CPEI-T18-OF-149924FE",
    "orden": 340,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, en los experimentos de Underwriters Laboratories en viviendas de tamaño real con mobiliario moderno, ¿cuánto tiempo pasó desde la apertura de ventilación hasta el flashover inducido por la ventilación?",
    "respuesta": "arrojaron un rango de dos minutos aproximadamente desde la apertura de ventilación hasta que se produce el flashover inducido por la ventilación.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 94. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=12",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.7 «Flashover inducido por la ventilación», pág. 94 (pág. 12 del PDF)",
    "apartado": "Incendio infraventilado y flashover inducido por la ventilación"
  },
  {
    "id": "CPEI-T18-OF-8127E683",
    "orden": 350,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara (definición tomada de la NFPA 921, 2008), ¿qué es el backdraft?",
    "respuesta": "El backdraft es una deflagración como consecuencia de un aporte de aire repentino a un incendio en un espacio confinado en el que existen productos incompletos de combustión por de la falta de oxígeno.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 94. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=12",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.8 «Backdraft», pág. 94 (pág. 12 del PDF)",
    "apartado": "Backdraft"
  },
  {
    "id": "CPEI-T18-OF-76226238",
    "orden": 360,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿en qué se diferencian el flashover inducido por la ventilación y el backdraft en cuanto al aumento de potencia?",
    "respuesta": "La diferencia estriba en que, en el flashover inducido por la ventilación el aumento de potencia del incendio se produce paulatinamente mientras que en un backdraft el aumento de potencia es repentino y consecuencia de una deflagración.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 94. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=12",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.8 «Backdraft», pág. 94 (pág. 12 del PDF)",
    "apartado": "Backdraft"
  },
  {
    "id": "CPEI-T18-OF-55A7B8E3",
    "orden": 370,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, al abrir el recinto de un incendio, ¿cómo se denomina la lámina de aire fresco que entra y se extiende por las zonas más bajas?",
    "respuesta": "A este flujo se le denomina corriente de gravedad.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 95. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=13",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.8 «Backdraft», pág. 95 (pág. 13 del PDF)",
    "apartado": "Backdraft"
  },
  {
    "id": "CPEI-T18-OF-3D4365A0",
    "orden": 380,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué fracción de combustible es necesaria en el recinto para que se produzca un backdraft?",
    "respuesta": "Para que se produzca un backdraft es necesaria una fracción de combustible realmente alta en el interior del recinto (>15% según autores).",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 95. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=13",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.8 «Backdraft», pág. 95 (pág. 13 del PDF)",
    "apartado": "Backdraft"
  },
  {
    "id": "CPEI-T18-OF-C86AD225",
    "orden": 390,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿con qué gas se asocia erróneamente el fenómeno del backdraft?",
    "respuesta": "Erróneamente se asocia el fenómeno del backdraft a la concentración de monóxido de carbono en el recinto.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 95. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=13",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.8 «Backdraft», pág. 95 (pág. 13 del PDF)",
    "apartado": "Backdraft"
  },
  {
    "id": "CPEI-T18-OF-6144F229",
    "orden": 400,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿cómo deben tomarse los indicadores que pueden preceder a un backdraft?",
    "respuesta": "El desencadenamiento de un backdraft puede ir precedido de distintos indicadores, sin que ninguno de ellos pueda tomarse como señal inequívoca de que vaya realmente a producirse.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 95. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=13",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.8 «Backdraft», pág. 95 (pág. 13 del PDF)",
    "apartado": "Backdraft"
  },
  {
    "id": "CPEI-T18-OF-E5306546",
    "orden": 410,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué indicador de backdraft se refiere a las presiones del interior del recinto?",
    "respuesta": "Las presiones en el interior pasan de ser negativas a positivas en corto espacio de tiempo.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 95. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=13",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.8 «Backdraft», pág. 95 (pág. 13 del PDF)",
    "apartado": "Backdraft"
  },
  {
    "id": "CPEI-T18-OF-17EC03B6",
    "orden": 420,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué color en el exterior del colchón de gases recoge el manual como indicador de backdraft?",
    "respuesta": "Colchón de gases de incendio denso que en el exterior tiene tonos anaranjados y amarillentos.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 95. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=13",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.8 «Backdraft», pág. 95 (pág. 13 del PDF)",
    "apartado": "Backdraft"
  },
  {
    "id": "CPEI-T18-OF-0CF300F1",
    "orden": 430,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué se produce durante un backdraft y por qué debe evitarse a toda costa?",
    "respuesta": "Durante un backdraft se produce un aumento brusco de la potencia del incendio que lleva asociada una onda de presión susceptible de ocasionar daños materiales de importancia y, en la mayoría de los casos, resultados trágicos al personal en el interior, por lo que debe ser una situación a evitar a toda costa.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 95. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=13",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.8 «Backdraft», pág. 95 (pág. 13 del PDF)",
    "apartado": "Backdraft"
  },
  {
    "id": "CPEI-T18-OF-39A5C79D",
    "orden": 440,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, frente a un posible backdraft, ¿por qué una apertura de ventilación en cubierta no produce una mezcla efectiva de gases y aire?",
    "respuesta": "Este tipo de aperturas no permite que se introduzca una corriente de gravedad por lo que no existe una mezcla efectiva de gases de incendio y aire.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 95. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=13",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.8 «Backdraft», pág. 95 (pág. 13 del PDF)",
    "apartado": "Backdraft"
  },
  {
    "id": "CPEI-T18-OF-2C0BAE14",
    "orden": 450,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, frente a un posible backdraft, ¿qué ocurre al limitar el aporte de aire y esperar a que la temperatura del recinto caiga?",
    "respuesta": "A medida que la temperatura cae en el interior del recinto, la inflamabilidad del colchón de gases (y el riesgo potencial de backdraft) se reducen.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 95. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=13",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.8 «Backdraft», pág. 95 (pág. 13 del PDF)",
    "apartado": "Backdraft"
  },
  {
    "id": "CPEI-T18-OF-D76D9981",
    "orden": 460,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, frente a un posible backdraft, ¿cómo se reduce la temperatura del interior?",
    "respuesta": "Reducir la temperatura del interior mediante ataque indirecto con agua desde la puerta de acceso o aperturas practicables que puedan cerrarse.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 95. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=13",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.8 «Backdraft», pág. 95 (pág. 13 del PDF)",
    "apartado": "Backdraft"
  },
  {
    "id": "CPEI-T18-OF-ED498A59",
    "orden": 470,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué cabe hacer cuando el backdraft es inminente?",
    "respuesta": "Cuando el backdraft sea inminente, solo cabe asegurar que se produzca preservando que el personal se encuentre en el exterior en situación defensiva.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 95. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=13",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.8 «Backdraft», pág. 95 (pág. 13 del PDF)",
    "apartado": "Backdraft"
  },
  {
    "id": "CPEI-T18-OF-62E12618",
    "orden": 480,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, además de las pulsaciones del incendio, ¿qué sonido puede aparecer como signo de backdraft?",
    "respuesta": "A través de rendijas pueden aparecer los clásicos silbidos.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 156. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=74",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 2.4 «Calor» (lectura del incendio), pág. 156 (pág. 74 del PDF)",
    "apartado": "Backdraft"
  },
  {
    "id": "CPEI-T18-OF-02123E58",
    "orden": 490,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué es la explosión de humo?",
    "respuesta": "La explosión de humo es una deflagración como consecuencia de la presencia de una fuente de ignición en una mezcla de gases de incendio y aire dentro de su rango de inflamabilidad.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 95. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=13",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.9 «Explosión de humo», pág. 95 (pág. 13 del PDF)",
    "apartado": "Explosión de humo"
  },
  {
    "id": "CPEI-T18-OF-F10F25CA",
    "orden": 500,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿en qué se diferencia el desencadenante de la explosión de humo del de un backdraft?",
    "respuesta": "En comparación con el backdraft, el desencadenante de la deflagración no es el acceso a la ventilación, sino la presencia de una fuente de ignición en una mezcla previa situada en rango de inflamabilidad.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 95. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=13",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.9 «Explosión de humo», pág. 95 (pág. 13 del PDF)",
    "apartado": "Explosión de humo"
  },
  {
    "id": "CPEI-T18-OF-BAE47138",
    "orden": 510,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, para que una mezcla de gases de incendio y aire alcance su punto de inflamabilidad, ¿qué dos condiciones debe cumplir?",
    "respuesta": "temperatura superior a la de ignición y concentración de combustible dentro del rango de inflamabilidad",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 95. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=13",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.9 «Explosión de humo», pág. 95 (pág. 13 del PDF)",
    "apartado": "Inflamabilidad de los gases de incendio"
  },
  {
    "id": "CPEI-T18-OF-F021F69F",
    "orden": 520,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿cómo se producirá, en la mayoría de los casos, la ignición en una explosión de humo?",
    "respuesta": "En la mayoría de los casos, se producirá al accionar circuitos eléctricos o por contacto con recintos o elementos incandescentes.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 95. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=13",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.9 «Explosión de humo», pág. 95 (pág. 13 del PDF)",
    "apartado": "Explosión de humo"
  },
  {
    "id": "CPEI-T18-OF-94E28BA1",
    "orden": 530,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué indicador de explosión de humo se refiere al humo fuera de la zona de incendio?",
    "respuesta": "Humo caliente, no excesivamente denso, en espacio confinado fuera de la zona de incendio.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 95. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=13",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.9 «Explosión de humo», pág. 95 (pág. 13 del PDF)",
    "apartado": "Explosión de humo"
  },
  {
    "id": "CPEI-T18-OF-5987B82C",
    "orden": 540,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, frente a una posible explosión de humo, ¿qué debe evitarse en primer lugar?",
    "respuesta": "Evitar cualquier tipo de fuente de ignición.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 95. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=13",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 1.9 «Explosión de humo», pág. 95 (pág. 13 del PDF)",
    "apartado": "Explosión de humo"
  },
  {
    "id": "CPEI-T18-OF-DD241F64",
    "orden": 550,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué fenómenos de rápido desarrollo pueden generar los gases de incendio al alcanzar su punto de inflamabilidad?",
    "respuesta": "los gases de incendio pueden alcanzar su punto de inflamabilidad generando los fenómenos de rápido desarrollo explicados (flashover, backdraft o explosión de humo).",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 99. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=17",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 4.1 «Inflamabilidad y fenómenos de rápido desarrollo», pág. 99 (pág. 17 del PDF)",
    "apartado": "Inflamabilidad de los gases de incendio"
  },
  {
    "id": "CPEI-T18-OF-2E318843",
    "orden": 560,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿se puede equiparar la inflamabilidad de los gases de incendio a unas cifras predeterminadas?",
    "respuesta": "La extrema complejidad de la inflamabilidad de los gases de incendio hace imposible equipararla a unas cifras predeterminadas.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 100. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=18",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», apdo. 4.1 «Inflamabilidad y fenómenos de rápido desarrollo», pág. 100 (pág. 18 del PDF)",
    "apartado": "Inflamabilidad de los gases de incendio"
  },
  {
    "id": "CPEI-T18-OF-46651D36",
    "orden": 570,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, en condiciones reales de incendio, ¿se puede determinar el rango y la temperatura de inflamabilidad de una mezcla de gases?",
    "respuesta": "Por tanto, en condiciones reales de incendio resulta imposible determinar el rango y la temperatura de inflamabilidad de una mezcla de gases.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 119. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=37",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», técnicas de intervención, enfriamiento de gases, pág. 119 (pág. 37 del PDF)",
    "apartado": "Inflamabilidad de los gases de incendio"
  },
  {
    "id": "CPEI-T18-OF-E6E3FABB",
    "orden": 580,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿garantiza el enfriamiento de gases que estos no sean inflamables?",
    "respuesta": "La realización de enfriamiento de gases no garantiza la no inflamabilidad de los gases.",
    "fuente": "Manual de incendios v6 (2015), parte 3, pág. 121. CEIS-M1-P3 (PDF oficial, sha256 db435ea2…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_03_interiorVentilacion/M1-Incendios-v6-03-interiorVentilacion.pdf#page=39",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 3 «Incendios de interior», tabla 12 «Enfriamiento de gases», pág. 121 (pág. 39 del PDF)",
    "apartado": "Inflamabilidad de los gases de incendio"
  },
  {
    "id": "CPEI-T18-OF-4A748136",
    "orden": 590,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿son todas las mezclas combustible/comburente susceptibles de entrar en combustión?",
    "respuesta": "No todas las mezclas combustible/comburente son susceptibles de entrar en combustión.",
    "fuente": "Manual de incendios v6 (2015), parte 1, pág. 36. CEIS-M1-P1 (PDF oficial, sha256 4b23cf11…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_01_teoriaFuego/M1-Incendios-v6-01-teoriaFuego.pdf#page=20",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 1 «Teoría del fuego», apdo. 5.1.2 «Concentración de vapores», pág. 36 (pág. 20 del PDF)",
    "apartado": "Límites y rango de inflamabilidad"
  },
  {
    "id": "CPEI-T18-OF-4478863E",
    "orden": 600,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué es el límite inferior de inflamabilidad (LII)?",
    "respuesta": "Es la mínima concentración de vapores combustibles mezclados en el aire capaz de entrar en combustión.",
    "fuente": "Manual de incendios v6 (2015), parte 1, pág. 36. CEIS-M1-P1 (PDF oficial, sha256 4b23cf11…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_01_teoriaFuego/M1-Incendios-v6-01-teoriaFuego.pdf#page=20",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 1 «Teoría del fuego», apdo. 5.1.2 «Concentración de vapores», pág. 36 (pág. 20 del PDF)",
    "apartado": "Límites y rango de inflamabilidad"
  },
  {
    "id": "CPEI-T18-OF-D914888D",
    "orden": 610,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿por qué no se produce la combustión por debajo del LII?",
    "respuesta": "Por debajo del LII no se produce la combustión por falta de combustible.",
    "fuente": "Manual de incendios v6 (2015), parte 1, pág. 36. CEIS-M1-P1 (PDF oficial, sha256 4b23cf11…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_01_teoriaFuego/M1-Incendios-v6-01-teoriaFuego.pdf#page=20",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 1 «Teoría del fuego», apdo. 5.1.2 «Concentración de vapores», pág. 36 (pág. 20 del PDF)",
    "apartado": "Límites y rango de inflamabilidad"
  },
  {
    "id": "CPEI-T18-OF-799F675E",
    "orden": 620,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿qué es el límite superior de inflamabilidad (LSI)?",
    "respuesta": "Es la máxima concentración de vapores combustibles mezclados en el aire capaz de entrar en combustión.",
    "fuente": "Manual de incendios v6 (2015), parte 1, pág. 36. CEIS-M1-P1 (PDF oficial, sha256 4b23cf11…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_01_teoriaFuego/M1-Incendios-v6-01-teoriaFuego.pdf#page=20",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 1 «Teoría del fuego», apdo. 5.1.2 «Concentración de vapores», pág. 36 (pág. 20 del PDF)",
    "apartado": "Límites y rango de inflamabilidad"
  },
  {
    "id": "CPEI-T18-OF-BA7E36C1",
    "orden": 630,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿por qué no se produce la combustión por encima del LSI?",
    "respuesta": "Por encima del LSI no se produce la combustión por falta de comburente.",
    "fuente": "Manual de incendios v6 (2015), parte 1, pág. 36. CEIS-M1-P1 (PDF oficial, sha256 4b23cf11…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_01_teoriaFuego/M1-Incendios-v6-01-teoriaFuego.pdf#page=20",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 1 «Teoría del fuego», apdo. 5.1.2 «Concentración de vapores», pág. 36 (pág. 20 del PDF)",
    "apartado": "Límites y rango de inflamabilidad"
  },
  {
    "id": "CPEI-T18-OF-E1FBCDF4",
    "orden": 640,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿cómo se denomina el intervalo entre el LII y el LSI?",
    "respuesta": "El intervalo entre ambos límites se denomina rango de inflamabilidad.",
    "fuente": "Manual de incendios v6 (2015), parte 1, pág. 36. CEIS-M1-P1 (PDF oficial, sha256 4b23cf11…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_01_teoriaFuego/M1-Incendios-v6-01-teoriaFuego.pdf#page=20",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 1 «Teoría del fuego», apdo. 5.1.2 «Concentración de vapores», pág. 36 (pág. 20 del PDF)",
    "apartado": "Límites y rango de inflamabilidad"
  },
  {
    "id": "CPEI-T18-OF-CB46137A",
    "orden": 650,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿son las llamas una fuente de ignición segura para una mezcla de vapor inflamable y aire, y con qué condición?",
    "respuesta": "Las llamas son una fuente segura de ignición para la mezcla de vapor inflamable y aire que se encuentre dentro de su margen de inflamabilidad.",
    "fuente": "Manual de incendios v6 (2015), parte 1, pág. 37. CEIS-M1-P1 (PDF oficial, sha256 4b23cf11…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_01_teoriaFuego/M1-Incendios-v6-01-teoriaFuego.pdf#page=21",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 1 «Teoría del fuego», apdo. 5.3 «Energía de activación. Calor», pág. 37 (pág. 21 del PDF)",
    "apartado": "Límites y rango de inflamabilidad"
  },
  {
    "id": "CPEI-T18-OF-C6A63BC4",
    "orden": 660,
    "concepto": "Según el Manual de incendios del CEIS Guadalajara, ¿cómo se denomina lograr que la concentración de combustible baje hasta que los vapores generados queden por debajo del LII?",
    "respuesta": "Cuando se logra disminuir la concentración de combustible para que los vapores generados queden por debajo del LII se denomina dilución.",
    "fuente": "Manual de incendios v6 (2015), parte 1, pág. 48. CEIS-M1-P1 (PDF oficial, sha256 4b23cf11…, licencia CC BY-NC-SA 4.0, Grupo Tragsa y CEIS Guadalajara): https://ceis.antiun.net/docus/pdfsonline/m1/M1_Incendios_v6_01_teoriaFuego/M1-Incendios-v6-01-teoriaFuego.pdf#page=32",
    "localizacion": "CEIS Guadalajara, Manual de incendios v6 (2015), parte 1 «Teoría del fuego», apdo. 1.1 «Desalimentación o eliminación del combustible», pág. 48 (pág. 32 del PDF)",
    "apartado": "Límites y rango de inflamabilidad"
  }
];
