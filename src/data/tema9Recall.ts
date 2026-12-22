/** Tema 9 recall cards — fase 2: generadas SOLO desde fuentes oficiales (BOE, INSST, IDAE/MITECO, CTE, EUR-Lex). Calidad: data/tema09/tema09_calidad.md. */

export type Tema9RecallCard = {
  id: string;
  orden: number;
  concepto: string;
  respuesta: string;
  fuente: string;
  localizacion: string;
  apartado: string;
};

export const TEMA9_RECALL_META = {
  "tema": 9,
  "title": "Tema 9 · Hidráulica: fluidos, Bernoulli, descarga, pérdidas de carga y bombas centrífugas (BOE, INSST, IDAE/MITECO, CTE, UE)",
  "count": 84,
  "source": "Fase 2 · fuentes oficiales: RD 2032/2009, RD 709/2015 y RIPCI (BOE), NTP 362 (INSST), guía técnica de bombas del IDAE (documento reconocido del RITE, miteco.gob.es), CTE DB HS 4 (codigotecnico.org) y Reglamento (UE) 547/2012 (EUR-Lex)"
} as const;

export const TEMA9_RECALL_CARDS: Tema9RecallCard[] = [
  {
    "id": "CPEI-T09-OF-96E138CB",
    "orden": 10,
    "concepto": "Según el RD 709/2015 de equipos a presión, ¿qué se entiende por «fluidos»?",
    "respuesta": "Los gases, los líquidos y los vapores en fase pura o en mezclas. Un fluido podrá contener una suspensión de sólidos",
    "fuente": "RD 709/2015 (equipos a presión), artículo 2.12. BOE-A-2015-9527, texto consolidado (últ. actualización 10/04/2026): https://www.boe.es/buscar/act.php?id=BOE-A-2015-9527#a2",
    "localizacion": "RD 709/2015 (equipos a presión), artículo 2.12",
    "apartado": "Concepto de fluido, densidad y unidades"
  },
  {
    "id": "CPEI-T09-OF-0E62FDF1",
    "orden": 20,
    "concepto": "Según el RD 709/2015 de equipos a presión, ¿respecto a qué se mide la «presión» y cómo se expresa el vacío?",
    "respuesta": "La presión relativa a la presión atmosférica, es decir, la presión manométrica. En consecuencia, el vacío se expresa mediante un valor negativo",
    "fuente": "RD 709/2015 (equipos a presión), artículo 2.7. BOE-A-2015-9527, texto consolidado (últ. actualización 10/04/2026): https://www.boe.es/buscar/act.php?id=BOE-A-2015-9527#a2",
    "localizacion": "RD 709/2015 (equipos a presión), artículo 2.7",
    "apartado": "Concepto de fluido, densidad y unidades"
  },
  {
    "id": "CPEI-T09-OF-6E9C710E",
    "orden": 30,
    "concepto": "Según el RD 2032/2009, ¿cuál es la unidad SI de la densidad (masa en volumen)?",
    "respuesta": "Kilogramo por metro cúbico, kg/m3",
    "fuente": "RD 2032/2009 (unidades legales de medida), anexo, capítulo II, tabla 2. BOE-A-2010-927, texto consolidado (últ. actualización 29/04/2020): https://www.boe.es/buscar/act.php?id=BOE-A-2010-927#cii",
    "localizacion": "RD 2032/2009 (unidades legales de medida), anexo, capítulo II, tabla 2",
    "apartado": "Concepto de fluido, densidad y unidades"
  },
  {
    "id": "CPEI-T09-OF-7FF3307F",
    "orden": 40,
    "concepto": "Según la tabla 3 del RD 2032/2009, ¿cuál es el nombre y el símbolo de la unidad SI derivada coherente de la presión y cuál es su expresión mediante otras unidades SI?",
    "respuesta": "pascal, Pa; Expresión mediante otras unidades SI: N/m2",
    "fuente": "RD 2032/2009 (unidades legales de medida), anexo, capítulo II, tabla 3. BOE-A-2010-927, texto consolidado (últ. actualización 29/04/2020): https://www.boe.es/buscar/act.php?id=BOE-A-2010-927#cii",
    "localizacion": "RD 2032/2009 (unidades legales de medida), anexo, capítulo II, tabla 3",
    "apartado": "Concepto de fluido, densidad y unidades"
  },
  {
    "id": "CPEI-T09-OF-B70EA739",
    "orden": 50,
    "concepto": "Según el RD 2032/2009, ¿qué unidad SI corresponde a la viscosidad dinámica?",
    "respuesta": "Pascal segundo, Pa s",
    "fuente": "RD 2032/2009 (unidades legales de medida), anexo, capítulo II, tabla 4. BOE-A-2010-927, texto consolidado (últ. actualización 29/04/2020): https://www.boe.es/buscar/act.php?id=BOE-A-2010-927#cii",
    "localizacion": "RD 2032/2009 (unidades legales de medida), anexo, capítulo II, tabla 4",
    "apartado": "Concepto de fluido, densidad y unidades"
  },
  {
    "id": "CPEI-T09-OF-30C5C610",
    "orden": 60,
    "concepto": "Según el RD 2032/2009, ¿a cuánto equivale 1 bar en unidades SI?",
    "respuesta": "1 bar = 0,1 MPa = 100 kPa",
    "fuente": "RD 2032/2009 (unidades legales de medida), anexo, capítulo IV, tabla 8. BOE-A-2010-927, texto consolidado (últ. actualización 29/04/2020): https://www.boe.es/buscar/act.php?id=BOE-A-2010-927#civ",
    "localizacion": "RD 2032/2009 (unidades legales de medida), anexo, capítulo IV, tabla 8",
    "apartado": "Concepto de fluido, densidad y unidades"
  },
  {
    "id": "CPEI-T09-OF-48B860EC",
    "orden": 70,
    "concepto": "Según el RD 2032/2009, ¿a cuánto equivale la atmósfera normal en bar y en pascales?",
    "respuesta": "La atmósfera normal, igual a 1,013 25 bar o 101 325 Pa",
    "fuente": "RD 2032/2009 (unidades legales de medida), anexo, capítulo IV, tabla 8, nota (a). BOE-A-2010-927, texto consolidado (últ. actualización 29/04/2020): https://www.boe.es/buscar/act.php?id=BOE-A-2010-927#civ",
    "localizacion": "RD 2032/2009 (unidades legales de medida), anexo, capítulo IV, tabla 8, nota (a)",
    "apartado": "Concepto de fluido, densidad y unidades"
  },
  {
    "id": "CPEI-T09-OF-3909180C",
    "orden": 80,
    "concepto": "Según la tabla 6 del RD 2032/2009 y su nota (d), ¿a cuántos decímetros cúbicos equivale un litro y qué símbolo se recomienda utilizar?",
    "respuesta": "1 L = 1 l = 1 dm3; se recomienda la utilización de la «L» mayúscula para evitar el riesgo de confusión entre la letra l (ele) y la cifra 1 (uno)",
    "fuente": "RD 2032/2009 (unidades legales de medida), anexo, capítulo IV, tabla 6 y nota (d). BOE-A-2010-927, texto consolidado (últ. actualización 29/04/2020): https://www.boe.es/buscar/act.php?id=BOE-A-2010-927#civ",
    "localizacion": "RD 2032/2009 (unidades legales de medida), anexo, capítulo IV, tabla 6 y nota (d)",
    "apartado": "Concepto de fluido, densidad y unidades"
  },
  {
    "id": "CPEI-T09-OF-B76CA198",
    "orden": 90,
    "concepto": "Según la nomenclatura de la guía técnica de bombas del IDAE, ¿qué densidad y qué viscosidad dinámica se toman para el agua a 20 °C?",
    "respuesta": "Densidad, (kg/m3), para agua a 20 °C, ρ = 1.000 kg/m3; viscosidad dinámica del fluido, (Pa.s), para agua a 20 °C, μ = 0,001 Pa.s",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), apéndice «Nomenclatura parte bombas», letras griegas, pág. 101. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=103",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), apéndice «Nomenclatura parte bombas», letras griegas, pág. 101",
    "apartado": "Concepto de fluido, densidad y unidades"
  },
  {
    "id": "CPEI-T09-OF-E8EFF948",
    "orden": 100,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿en qué tres modos se presenta la energía mecánica del flujo de un punto p y con qué expresión?",
    "respuesta": "Energía de presión: epr = pp/ρ; Energía potencial: ep = g zp; Energía cinética: ec = vp^2/2",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1 «Ecuación de Bernoulli generalizada», pág. 11. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=13",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1 «Ecuación de Bernoulli generalizada», pág. 11",
    "apartado": "Presión estática, presión dinámica e hidrostática"
  },
  {
    "id": "CPEI-T09-OF-BDF2E465",
    "orden": 110,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿con qué expresión se da la «altura del punto p» (Hp), en m c.a.?",
    "respuesta": "Hp = ωesp/g = pp/(ρg) + zp + vp^2/(2g) [m c.a.]",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1 «Ecuación de Bernoulli generalizada», pág. 11. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=13",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1 «Ecuación de Bernoulli generalizada», pág. 11",
    "apartado": "Presión estática, presión dinámica e hidrostática"
  },
  {
    "id": "CPEI-T09-OF-546D4545",
    "orden": 120,
    "concepto": "Según el ejemplo 2.2 de la guía técnica de bombas del IDAE (flujo ideal, punto 2 diez metros más alto que el punto 1), ¿qué presión hay en cada punto?",
    "respuesta": "En el punto 1 la presión es de 20,65 m c.a. (202.600 Pa) y en el punto 2 la presión es de 10,65 m c.a. (104.500 Pa), lógicamente 10 m c.a. menos",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1, ejemplo 2.2, pág. 12. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=14",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1, ejemplo 2.2, pág. 12",
    "apartado": "Presión estática, presión dinámica e hidrostática"
  },
  {
    "id": "CPEI-T09-OF-3D462C54",
    "orden": 130,
    "concepto": "Según el ejemplo 2.1 de la parte de ventiladores de la guía técnica del IDAE, ¿cómo viene dada la presión dinámica en Pa?",
    "respuesta": "pD = (1/2) ρa v^2",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte II, apdo. 2.1, ejemplo 2.1, pág. 65. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=67",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte II, apdo. 2.1, ejemplo 2.1, pág. 65",
    "apartado": "Presión estática, presión dinámica e hidrostática"
  },
  {
    "id": "CPEI-T09-OF-E4B6B464",
    "orden": 140,
    "concepto": "Según la guía técnica del IDAE, ¿cómo se expresa la presión total, que es la energía mecánica empleada habitualmente en flujos de aire?",
    "respuesta": "pT = pE + (1/2) ρ vp^2 = pE + pD [Pa]",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte II, apdo. 2.1 «Ecuación de Bernoulli generalizada», pág. 65. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=67",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte II, apdo. 2.1 «Ecuación de Bernoulli generalizada», pág. 65",
    "apartado": "Presión estática, presión dinámica e hidrostática"
  },
  {
    "id": "CPEI-T09-OF-BDE1EE3C",
    "orden": 150,
    "concepto": "Según el ejemplo 2.2 de la parte de ventiladores de la guía técnica del IDAE (flujo ideal), ¿qué le ocurre a la presión estática al aumentar la velocidad?",
    "respuesta": "Se observa cómo al aumentar la velocidad (mayor presión dinámica), disminuye la presión estática",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte II, apdo. 2.2 «Flujo en conductos», ejemplo 2.2, pág. 67. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=69",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte II, apdo. 2.2 «Flujo en conductos», ejemplo 2.2, pág. 67",
    "apartado": "Presión estática, presión dinámica e hidrostática"
  },
  {
    "id": "CPEI-T09-OF-303FA8EC",
    "orden": 160,
    "concepto": "Según la NTP 362 del INSST, ¿cómo se define el caudal volumétrico?",
    "respuesta": "Es el producto de la velocidad v del fluido por el área A de la sección transversal del flujo",
    "fuente": "NTP 362 (INSST), «Fugas en recipientes y conducciones: emisión en fase líquida», apartado «Emisión de líquidos», pág. 2. INSST-NTP362, PDF oficial de insst.es (1995): https://www.insst.es/documents/94886/7875530/ntp_362.pdf#page=2",
    "localizacion": "NTP 362 (INSST), «Fugas en recipientes y conducciones: emisión en fase líquida», apartado «Emisión de líquidos», pág. 2",
    "apartado": "Hidrodinámica: caudal y ecuación de Bernoulli"
  },
  {
    "id": "CPEI-T09-OF-598D0A9D",
    "orden": 170,
    "concepto": "Según la NTP 362 del INSST, ¿cómo se define el caudal másico?",
    "respuesta": "Es el producto de la velocidad v del fluido por el área A de la sección transversal y por la densidad ρ del fluido",
    "fuente": "NTP 362 (INSST), «Fugas en recipientes y conducciones: emisión en fase líquida», apartado «Emisión de líquidos», pág. 2. INSST-NTP362, PDF oficial de insst.es (1995): https://www.insst.es/documents/94886/7875530/ntp_362.pdf#page=2",
    "localizacion": "NTP 362 (INSST), «Fugas en recipientes y conducciones: emisión en fase líquida», apartado «Emisión de líquidos», pág. 2",
    "apartado": "Hidrodinámica: caudal y ecuación de Bernoulli"
  },
  {
    "id": "CPEI-T09-OF-54865783",
    "orden": 180,
    "concepto": "Según la NTP 362 del INSST, ¿para qué tipo de flujo es válida la ecuación de Bernoulli?",
    "respuesta": "Es válida para un flujo estacionario, no viscoso e incompresible y se cumple en dos puntos cualesquiera de una línea de corriente",
    "fuente": "NTP 362 (INSST), «Fugas en recipientes y conducciones: emisión en fase líquida», apartado «Fuga en un recipiente», pág. 2. INSST-NTP362, PDF oficial de insst.es (1995): https://www.insst.es/documents/94886/7875530/ntp_362.pdf#page=2",
    "localizacion": "NTP 362 (INSST), «Fugas en recipientes y conducciones: emisión en fase líquida», apartado «Fuga en un recipiente», pág. 2",
    "apartado": "Hidrodinámica: caudal y ecuación de Bernoulli"
  },
  {
    "id": "CPEI-T09-OF-23AA9AFC",
    "orden": 190,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿en qué consiste la hipótesis de flujo ideal?",
    "respuesta": "La hipótesis de flujo ideal consiste en despreciar el efecto de la influencia de la viscosidad en el flujo",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1 «Flujo ideal en una instalación», pág. 12. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=14",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1 «Flujo ideal en una instalación», pág. 12",
    "apartado": "Hidrodinámica: caudal y ecuación de Bernoulli"
  },
  {
    "id": "CPEI-T09-OF-5963394C",
    "orden": 200,
    "concepto": "Según la guía técnica de bombas del IDAE, en flujo ideal por un tubo, ¿qué le pasa a la energía mecánica del fluido entre dos puntos?",
    "respuesta": "En el caso del flujo en un tubo, la energía mecánica del flujo entre dos puntos se conserva",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1 «Flujo ideal en una instalación», pág. 12. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=14",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1 «Flujo ideal en una instalación», pág. 12",
    "apartado": "Hidrodinámica: caudal y ecuación de Bernoulli"
  },
  {
    "id": "CPEI-T09-OF-BB7EEB96",
    "orden": 210,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿cómo se aplica la ecuación de Bernoulli al flujo real de una instalación?",
    "respuesta": "Se sigue la formulación de flujo ideal, añadiendo un término de pérdidas",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1 «Flujo real en una instalación», pág. 12. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=14",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1 «Flujo real en una instalación», pág. 12",
    "apartado": "Hidrodinámica: caudal y ecuación de Bernoulli"
  },
  {
    "id": "CPEI-T09-OF-0F2FD506",
    "orden": 220,
    "concepto": "Según la NTP 362 del INSST, en un recipiente abierto a la atmósfera, ¿qué velocidad teórica de salida tiene un líquido por un orificio situado a una altura h bajo el nivel libre?",
    "respuesta": "v = (2·g·h)^1/2 (la expresión general v = [2(ph − pa)/ρ + 2·g·h]^1/2 con ph = pa)",
    "fuente": "INSST, NTP 362 «Fugas en recipientes y conducciones: emisión en fase líquida», apartado «Fuga en un recipiente». INSST-NTP362, versión web del INSST, serie 1995: https://www.insst.es/documentacion/colecciones-tecnicas/ntp-notas-tecnicas-de-prevencion/10-serie-ntp-numeros-331-a-365-ano-1995/ntp-362-fugas-en-recipientes-y-conducciones-emision-en-fase-liquida",
    "localizacion": "INSST, NTP 362 «Fugas en recipientes y conducciones: emisión en fase líquida», apartado «Fuga en un recipiente»",
    "apartado": "Ecuación de descarga"
  },
  {
    "id": "CPEI-T09-OF-D493D3E9",
    "orden": 230,
    "concepto": "Según la NTP 362 del INSST, ¿qué expresión da el caudal másico que sale por un orificio de un recipiente a presión atmosférica?",
    "respuesta": "Qm = Cd · A · ρ · (2·g·h)^1/2 (Cd: coeficiente de descarga; A: área del orificio; h: altura de líquido sobre el orificio)",
    "fuente": "INSST, NTP 362 «Fugas en recipientes y conducciones: emisión en fase líquida», apartado «Fuga en un recipiente». INSST-NTP362, versión web del INSST, serie 1995: https://www.insst.es/documentacion/colecciones-tecnicas/ntp-notas-tecnicas-de-prevencion/10-serie-ntp-numeros-331-a-365-ano-1995/ntp-362-fugas-en-recipientes-y-conducciones-emision-en-fase-liquida",
    "localizacion": "INSST, NTP 362 «Fugas en recipientes y conducciones: emisión en fase líquida», apartado «Fuga en un recipiente»",
    "apartado": "Ecuación de descarga"
  },
  {
    "id": "CPEI-T09-OF-377EBBDC",
    "orden": 240,
    "concepto": "Según la NTP 362 del INSST, ¿qué es el coeficiente de descarga Cd de un orificio?",
    "respuesta": "La relación entre el caudal real que sale por un orificio y el teórico. Puede expresarse también en función de Cv y de Cc, es decir Cd = Cv x Cc",
    "fuente": "NTP 362 (INSST), «Fugas en recipientes y conducciones: emisión en fase líquida», apartado «Fuga en un recipiente», pág. 3. INSST-NTP362, PDF oficial de insst.es (1995): https://www.insst.es/documents/94886/7875530/ntp_362.pdf#page=3",
    "localizacion": "NTP 362 (INSST), «Fugas en recipientes y conducciones: emisión en fase líquida», apartado «Fuga en un recipiente», pág. 3",
    "apartado": "Ecuación de descarga"
  },
  {
    "id": "CPEI-T09-OF-76FBE0B0",
    "orden": 250,
    "concepto": "Según la NTP 362 del INSST, ¿qué coeficiente de descarga aproximado tiene un orificio de borde afilado y cuál una boquilla de borde redondeado?",
    "respuesta": "Aproximadamente 0,62 para un orificio de borde afilado y la unidad para una boquilla de borde redondeado",
    "fuente": "NTP 362 (INSST), «Fugas en recipientes y conducciones: emisión en fase líquida», apartado «Fuga en un recipiente», pág. 3. INSST-NTP362, PDF oficial de insst.es (1995): https://www.insst.es/documents/94886/7875530/ntp_362.pdf#page=3",
    "localizacion": "NTP 362 (INSST), «Fugas en recipientes y conducciones: emisión en fase líquida», apartado «Fuga en un recipiente», pág. 3",
    "apartado": "Ecuación de descarga"
  },
  {
    "id": "CPEI-T09-OF-0B46FCC3",
    "orden": 260,
    "concepto": "Según la NTP 362 del INSST, ¿qué coeficiente de descarga aproximado tiene un tramo muy corto de tubería o una boquilla externa conectados a un recipiente?",
    "respuesta": "Aproximadamente 0,81",
    "fuente": "NTP 362 (INSST), «Fugas en recipientes y conducciones: emisión en fase líquida», apartado «Fuga en un recipiente», pág. 3. INSST-NTP362, PDF oficial de insst.es (1995): https://www.insst.es/documents/94886/7875530/ntp_362.pdf#page=3",
    "localizacion": "NTP 362 (INSST), «Fugas en recipientes y conducciones: emisión en fase líquida», apartado «Fuga en un recipiente», pág. 3",
    "apartado": "Ecuación de descarga"
  },
  {
    "id": "CPEI-T09-OF-B4A1C5E5",
    "orden": 270,
    "concepto": "Según la NTP 362 del INSST, ¿qué distancia horizontal x alcanza un chorro que sale horizontalmente con velocidad v desde una altura y sobre el suelo?",
    "respuesta": "x = v · (2·y/g)^1/2 (de x = v·t e y = g·t²/2)",
    "fuente": "INSST, NTP 362 «Fugas en recipientes y conducciones: emisión en fase líquida», apartado «Fuga en una tubería (alcance del chorro)». INSST-NTP362, versión web del INSST, serie 1995: https://www.insst.es/documentacion/colecciones-tecnicas/ntp-notas-tecnicas-de-prevencion/10-serie-ntp-numeros-331-a-365-ano-1995/ntp-362-fugas-en-recipientes-y-conducciones-emision-en-fase-liquida",
    "localizacion": "INSST, NTP 362 «Fugas en recipientes y conducciones: emisión en fase líquida», apartado «Fuga en una tubería (alcance del chorro)»",
    "apartado": "Ecuación de descarga"
  },
  {
    "id": "CPEI-T09-OF-DC6F3830",
    "orden": 280,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿con qué expresión se calculan las pérdidas de carga en tuberías (pérdidas primarias)?",
    "respuesta": "HL,tub = f (L/D) (v^2/(2g)), siendo f el factor de fricción de Darcy",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1 «Pérdidas en tuberías», pág. 12. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=14",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1 «Pérdidas en tuberías», pág. 12",
    "apartado": "Pérdidas de carga"
  },
  {
    "id": "CPEI-T09-OF-6B77B7C6",
    "orden": 290,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿qué ecuación puede emplearse para el factor de fricción en tuberías lisas?",
    "respuesta": "Para tuberías lisas se puede emplear la ecuación de Blasius",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1 «Pérdidas en tuberías», pág. 12. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=14",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1 «Pérdidas en tuberías», pág. 12",
    "apartado": "Pérdidas de carga"
  },
  {
    "id": "CPEI-T09-OF-FD184979",
    "orden": 300,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿qué ecuación se emplea habitualmente para el factor de fricción en tuberías rugosas?",
    "respuesta": "Para tuberías rugosas es habitual emplear la ecuación de White – Colebrook",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1 «Pérdidas en tuberías», pág. 13. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=15",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1 «Pérdidas en tuberías», pág. 13",
    "apartado": "Pérdidas de carga"
  },
  {
    "id": "CPEI-T09-OF-33B3CFC6",
    "orden": 310,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿cómo se calcula el número de Reynolds del flujo en un tubo?",
    "respuesta": "Re = ρvD/μ, donde ρ es la densidad del fluido, v la velocidad del flujo, D el diámetro interior del tubo y μ la viscosidad dinámica del fluido",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1 «Pérdidas en tuberías», pág. 13. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=15",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1 «Pérdidas en tuberías», pág. 13",
    "apartado": "Pérdidas de carga"
  },
  {
    "id": "CPEI-T09-OF-0725F93D",
    "orden": 320,
    "concepto": "Según la NTP 362 del INSST, ¿para qué valores del número de Reynolds el flujo en tubería es generalmente laminar y para cuáles turbulento?",
    "respuesta": "Para valores de Re menores que aproximadamente 2000 el flujo es generalmente laminar y para valores superiores a 4000 el flujo es generalmente turbulento",
    "fuente": "NTP 362 (INSST), «Fugas en recipientes y conducciones: emisión en fase líquida», apartado «Fuga en una tubería», pág. 4. INSST-NTP362, PDF oficial de insst.es (1995): https://www.insst.es/documents/94886/7875530/ntp_362.pdf#page=4",
    "localizacion": "NTP 362 (INSST), «Fugas en recipientes y conducciones: emisión en fase líquida», apartado «Fuga en una tubería», pág. 4",
    "apartado": "Pérdidas de carga"
  },
  {
    "id": "CPEI-T09-OF-3869B3CE",
    "orden": 330,
    "concepto": "Según la NTP 362 del INSST, ¿cuánto vale el factor de fricción en régimen laminar?",
    "respuesta": "f = 64/Re",
    "fuente": "NTP 362 (INSST), «Fugas en recipientes y conducciones: emisión en fase líquida», apartado «Fuga en una tubería», pág. 4. INSST-NTP362, PDF oficial de insst.es (1995): https://www.insst.es/documents/94886/7875530/ntp_362.pdf#page=4",
    "localizacion": "NTP 362 (INSST), «Fugas en recipientes y conducciones: emisión en fase líquida», apartado «Fuga en una tubería», pág. 4",
    "apartado": "Pérdidas de carga"
  },
  {
    "id": "CPEI-T09-OF-F2E0ACDA",
    "orden": 340,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿cómo se calculan las pérdidas de carga en accesorios como codos, tes o reducciones?",
    "respuesta": "Las pérdidas de presión en los accesorios se suelen determinar proporcionalmente a la energía cinética del flujo",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1 «Pérdidas en accesorios», pág. 13. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=15",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1 «Pérdidas en accesorios», pág. 13",
    "apartado": "Pérdidas de carga"
  },
  {
    "id": "CPEI-T09-OF-42B59AF3",
    "orden": 350,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿qué significa expresar las pérdidas de un accesorio como «longitud equivalente»?",
    "respuesta": "En algunas ocasiones, las pérdidas por accesorios se expresan como una longitud equivalente de pérdidas en tubos",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1 «Pérdidas en accesorios», pág. 13. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=15",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1 «Pérdidas en accesorios», pág. 13",
    "apartado": "Pérdidas de carga"
  },
  {
    "id": "CPEI-T09-OF-0890DF9A",
    "orden": 360,
    "concepto": "Según la guía técnica de bombas del IDAE, en un circuito cerrado, ¿a qué se destina la energía que suministra la bomba?",
    "respuesta": "En circuitos cerrados, la energía suministrada por la bomba se destinará únicamente a vencer estas pérdidas",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1, nota al ejemplo 2.3, pág. 13. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=15",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.1, nota al ejemplo 2.3, pág. 13",
    "apartado": "Pérdidas de carga"
  },
  {
    "id": "CPEI-T09-OF-75A2DDEF",
    "orden": 370,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿cómo varía la pérdida de carga de una instalación con el caudal?",
    "respuesta": "La pérdida de carga es proporcional al caudal al cuadrado",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 5.1 «Curva característica de la instalación», pág. 32. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=34",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 5.1 «Curva característica de la instalación», pág. 32",
    "apartado": "Pérdidas de carga"
  },
  {
    "id": "CPEI-T09-OF-90325772",
    "orden": 380,
    "concepto": "Según el CTE DB HS 4, ¿cómo pueden estimarse las pérdidas de carga localizadas de un tramo?",
    "respuesta": "Podrán estimarse en un 20% al 30% de la producida sobre la longitud real del tramo o evaluarse a partir de los elementos de la instalación",
    "fuente": "CTE DB HS 4 (suministro de agua), apartado 4.2.2 «Comprobación de la presión», pág. 91. CTE-DB-HS4, DB HS consolidado (14 de junio de 2022): https://www.codigotecnico.org/pdf/Documentos/HS/DBHS.pdf#page=91",
    "localizacion": "CTE DB HS 4 (suministro de agua), apartado 4.2.2 «Comprobación de la presión», pág. 91",
    "apartado": "Pérdidas de carga"
  },
  {
    "id": "CPEI-T09-OF-41460F53",
    "orden": 390,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿qué dos partes principales tienen las bombas rotodinámicas o turbomáquinas?",
    "respuesta": "La parte móvil o rodete, y la parte fija o estátor",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 1.2 «Elementos característicos de las bombas», pág. 6. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=8",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 1.2 «Elementos característicos de las bombas», pág. 6",
    "apartado": "Características de las bombas centrífugas"
  },
  {
    "id": "CPEI-T09-OF-B0BD161B",
    "orden": 400,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿qué es la voluta de una bomba centrífuga y cuál es su misión?",
    "respuesta": "Se trata de un canal de sección creciente que rodea al rodete, recogiendo el fluido que sale del mismo. La misión de la voluta es la de reducir la energía cinética del flujo de forma ideal (sin pérdidas) de forma que esta energía pase a presión estática",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 1.2 «Elementos característicos de las bombas», pág. 7. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=9",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 1.2 «Elementos característicos de las bombas», pág. 7",
    "apartado": "Características de las bombas centrífugas"
  },
  {
    "id": "CPEI-T09-OF-A83C1878",
    "orden": 410,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿qué aplicaciones industriales se citan para las bombas compactas o monobloc?",
    "respuesta": "Aplicaciones industriales para bombeo de aguas limpias y no agresivas: equipos de presión, aire acondicionado y calefacción, sistemas de riego y equipos contra incendios",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 1.4 «Tipos de bombas», pág. 8. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=10",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 1.4 «Tipos de bombas», pág. 8",
    "apartado": "Características de las bombas centrífugas"
  },
  {
    "id": "CPEI-T09-OF-B1A1B860",
    "orden": 420,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿cómo se define la altura manométrica Hm suministrada por la bomba, entre la entrada (e) y la salida (s)?",
    "respuesta": "Hm = (ps − pe)/(ρg) + (zs − ze) + (vs^2 − ve^2)/(2g)",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.2 «Balance de energía mecánica y rendimientos en bombas», pág. 13. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=15",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.2 «Balance de energía mecánica y rendimientos en bombas», pág. 13",
    "apartado": "Características de las bombas centrífugas"
  },
  {
    "id": "CPEI-T09-OF-E07CE23D",
    "orden": 430,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿cómo viene dada la potencia mecánica útil que recibe el fluido impulsado por una bomba?",
    "respuesta": "Pf = ṁωesp = ṁ g Hm = ρ g Q Hm",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.2 «Balance de energía mecánica y rendimientos en bombas», pág. 14. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=16",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.2 «Balance de energía mecánica y rendimientos en bombas», pág. 14",
    "apartado": "Características de las bombas centrífugas"
  },
  {
    "id": "CPEI-T09-OF-1F1511D5",
    "orden": 440,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿de qué tres rendimientos es producto el rendimiento total de una bomba?",
    "respuesta": "Como el producto de los rendimiento hidráulico, volumétrico y orgánico",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.2 «Balance de energía mecánica y rendimientos en bombas», pág. 14. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=16",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 2.2 «Balance de energía mecánica y rendimientos en bombas», pág. 14",
    "apartado": "Características de las bombas centrífugas"
  },
  {
    "id": "CPEI-T09-OF-023CCFB9",
    "orden": 450,
    "concepto": "Según el ejemplo 4.2 de la guía técnica de bombas del IDAE (bomba Modelo C a caudal nulo), ¿qué rendimiento tiene la bomba?",
    "respuesta": "El rendimiento es nulo",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 4.1, ejemplo 4.2, pág. 24. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=26",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 4.1, ejemplo 4.2, pág. 24",
    "apartado": "Características de las bombas centrífugas"
  },
  {
    "id": "CPEI-T09-OF-AAA67B45",
    "orden": 460,
    "concepto": "Según el Reglamento (UE) 547/2012, ¿qué es el punto de máximo rendimiento (BEP) de una bomba?",
    "respuesta": "Es el punto de funcionamiento en el que la bomba hidráulica consigue su eficiencia hidráulica máxima, medida con agua limpia fría",
    "fuente": "Reglamento (UE) 547/2012 (bombas hidráulicas), anexo I, punto 3 (definiciones). UE-REG-547-2012, versión consolidada de 09/01/2017 (EUR-Lex): https://eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=CELEX:02012R0547-20170109",
    "localizacion": "Reglamento (UE) 547/2012 (bombas hidráulicas), anexo I, punto 3 (definiciones)",
    "apartado": "Características de las bombas centrífugas"
  },
  {
    "id": "CPEI-T09-OF-F56CDA32",
    "orden": 470,
    "concepto": "Según el artículo 1.2.b) del Reglamento (UE) 547/2012 de diseño ecológico, ¿a qué bombas destinadas a incendios no se aplicará el Reglamento?",
    "respuesta": "A las bombas hidráulicas destinadas únicamente a aplicaciones de lucha contra incendios",
    "fuente": "Reglamento (UE) 547/2012 (bombas hidráulicas), artículo 1.2.b). UE-REG-547-2012, versión consolidada de 09/01/2017 (EUR-Lex): https://eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=CELEX:02012R0547-20170109",
    "localizacion": "Reglamento (UE) 547/2012 (bombas hidráulicas), artículo 1.2.b)",
    "apartado": "Características de las bombas centrífugas"
  },
  {
    "id": "CPEI-T09-OF-85B835F0",
    "orden": 480,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿qué es la cavitación?",
    "respuesta": "La cavitación es la vaporización del líquido debido a la reducción local de la presión absoluta por debajo de la presión de vapor del fluido",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 3 «Cavitación», pág. 17. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=19",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 3 «Cavitación», pág. 17",
    "apartado": "Cavitación y NPSH"
  },
  {
    "id": "CPEI-T09-OF-26003FD5",
    "orden": 490,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿qué problemas produce la cavitación en una bomba?",
    "respuesta": "Picado de los álabes del rotor que puede llegar a producir su rotura; vibraciones en las bombas que pueden deteriorarlas; disminución del incremento de presión producido y del rendimiento",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 3 «Cavitación», pág. 17. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=19",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 3 «Cavitación», pág. 17",
    "apartado": "Cavitación y NPSH"
  },
  {
    "id": "CPEI-T09-OF-72891238",
    "orden": 500,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿en qué zona de la bomba se presenta la cavitación y de qué depende?",
    "respuesta": "La cavitación se presenta en la parte de baja presión de una máquina, es decir, en la parte cóncava de los álabes del rodete de la bomba. La presencia de cavitación no sólo es función de la máquina, sino también de la instalación",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 3.1 «Condición de cavitación», pág. 17. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=19",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 3.1 «Condición de cavitación», pág. 17",
    "apartado": "Cavitación y NPSH"
  },
  {
    "id": "CPEI-T09-OF-76DD3666",
    "orden": 510,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿qué condición de presión evita la cavitación dentro de la bomba?",
    "respuesta": "La condición para que no exista cavitación es que la presión mínima px esté por encima de la presión de vapor",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 3.1 «Condición de cavitación», pág. 17. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=19",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 3.1 «Condición de cavitación», pág. 17",
    "apartado": "Cavitación y NPSH"
  },
  {
    "id": "CPEI-T09-OF-2A9527A7",
    "orden": 520,
    "concepto": "Según la tabla 3.1 de la guía técnica de bombas del IDAE, ¿qué presión de vapor tiene el agua a 20 °C, en Pa y en m c.a.?",
    "respuesta": "T (°C): 20; Presión de vapor pv: 2.344,2 Pa; 0,24 m c.a.",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 3.1, tabla 3.1, pág. 18. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=20",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 3.1, tabla 3.1, pág. 18",
    "apartado": "Cavitación y NPSH"
  },
  {
    "id": "CPEI-T09-OF-22662AE4",
    "orden": 530,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿con qué expresión se define la altura neta positiva (NPSH)?",
    "respuesta": "NPSH = (pe − pv)/(ρg) + ve^2/(2g)",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 3.3 «Altura neta positiva disponible y necesaria», pág. 19. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=21",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 3.3 «Altura neta positiva disponible y necesaria», pág. 19",
    "apartado": "Cavitación y NPSH"
  },
  {
    "id": "CPEI-T09-OF-978A7EB5",
    "orden": 540,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿qué condición entre NPSH disponible y NPSH requerido evita la cavitación?",
    "respuesta": "La condición para evitar la cavitación es que la altura neta positiva disponible sea superior a la altura neta positiva requerida o necesaria",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 3.3 «Altura neta positiva disponible y necesaria», pág. 20. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=22",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 3.3 «Altura neta positiva disponible y necesaria», pág. 20",
    "apartado": "Cavitación y NPSH"
  },
  {
    "id": "CPEI-T09-OF-EAD133E1",
    "orden": 550,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿cómo varía el NPSH requerido de una bomba con el caudal?",
    "respuesta": "La altura neta positiva de aspiración requerida NPSHr aumenta con el caudal trasegado por la bomba",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 3.3 «Altura neta positiva disponible y necesaria», pág. 20. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=22",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 3.3 «Altura neta positiva disponible y necesaria», pág. 20",
    "apartado": "Cavitación y NPSH"
  },
  {
    "id": "CPEI-T09-OF-F6E7F596",
    "orden": 560,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿de qué depende el NPSH disponible?",
    "respuesta": "La altura neta positiva de aspiración disponible NPSHD depende únicamente de la instalación",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 3.3 «Altura neta positiva disponible y necesaria», pág. 20. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=22",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 3.3 «Altura neta positiva disponible y necesaria», pág. 20",
    "apartado": "Cavitación y NPSH"
  },
  {
    "id": "CPEI-T09-OF-BB087623",
    "orden": 570,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿qué muestran las curvas características de una bomba centrífuga y cómo se obtienen?",
    "respuesta": "Las curvas características de las bombas centrífugas muestran gráficamente la dependencia de la altura manométrica, rendimiento y potencia absorbida con el caudal. Se trata de curvas obtenidas experimentalmente por los fabricantes (generalmente según ISO 9906)",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 4.1 «Curvas de funcionamiento de las bombas», pág. 23. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=25",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 4.1 «Curvas de funcionamiento de las bombas», pág. 23",
    "apartado": "Curva característica y punto de funcionamiento"
  },
  {
    "id": "CPEI-T09-OF-31998641",
    "orden": 580,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿cómo se obtienen en el banco de pruebas las curvas características de una bomba?",
    "respuesta": "Las curvas se obtienen en un banco de pruebas, manteniendo constante la velocidad de giro de la bomba y variando el caudal mediante la estrangulación en la tubería de impulsión",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 4.1 «Curvas de funcionamiento de las bombas», pág. 23. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=25",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 4.1 «Curvas de funcionamiento de las bombas», pág. 23",
    "apartado": "Curva característica y punto de funcionamiento"
  },
  {
    "id": "CPEI-T09-OF-559221D2",
    "orden": 590,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿cómo se determina el punto de funcionamiento de una instalación de bombeo?",
    "respuesta": "Por la intersección de la curva característica de la bomba HB con la de la instalación HI",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 5.2 «Punto de funcionamiento de la instalación», pág. 33. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=35",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 5.2 «Punto de funcionamiento de la instalación», pág. 33",
    "apartado": "Curva característica y punto de funcionamiento"
  },
  {
    "id": "CPEI-T09-OF-A899A5EA",
    "orden": 600,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿cuál es el rango admisible de caudal de una bomba respecto a su caudal nominal?",
    "respuesta": "Caudal entre el 20% y el 150% del nominal",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 5.2, rangos de funcionamiento, pág. 34. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=36",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 5.2, rangos de funcionamiento, pág. 34",
    "apartado": "Curva característica y punto de funcionamiento"
  },
  {
    "id": "CPEI-T09-OF-2EF15657",
    "orden": 610,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿cuál es el rango óptimo de caudal de una bomba respecto a su caudal nominal?",
    "respuesta": "Caudal entre el 85% y el 105% del nominal. En esta región el rendimiento es similar al rendimiento máximo de la bomba",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 5.2, rangos de funcionamiento, pág. 34. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=36",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 5.2, rangos de funcionamiento, pág. 34",
    "apartado": "Curva característica y punto de funcionamiento"
  },
  {
    "id": "CPEI-T09-OF-84801374",
    "orden": 620,
    "concepto": "Según la guía técnica de bombas del IDAE, a caudales elevados (Q > 1,50 Q*), ¿cuál suele ser el problema principal de una bomba?",
    "respuesta": "A caudales elevados (Q>1,50Q*) el rendimiento de la bomba es también reducido, aunque el problema principal suele ser que aparece cavitación en el rodete de la bomba",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 5.2, rangos de funcionamiento, pág. 34. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=36",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 5.2, rangos de funcionamiento, pág. 34",
    "apartado": "Curva característica y punto de funcionamiento"
  },
  {
    "id": "CPEI-T09-OF-1114F79B",
    "orden": 630,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿por qué es preferible escoger la bomba para un caudal inferior al nominal?",
    "respuesta": "Ya que lo habitual es sobreestimar las pérdidas de carga del circuito. De esta forma, una vez instalada la bomba, el punto de funcionamiento estará próximo al nominal",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 5.2 «Punto de funcionamiento de la instalación», pág. 34. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=36",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 5.2 «Punto de funcionamiento de la instalación», pág. 34",
    "apartado": "Curva característica y punto de funcionamiento"
  },
  {
    "id": "CPEI-T09-OF-73336BCB",
    "orden": 640,
    "concepto": "Según la guía técnica de bombas del IDAE, si por una instalación circula un 15 % más de caudal, ¿cuánto aumenta la potencia consumida por la bomba?",
    "respuesta": "La potencia consumida por la bomba será un 50% superior",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 5.2 «Punto de funcionamiento de la instalación», pág. 35. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=37",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 5.2 «Punto de funcionamiento de la instalación», pág. 35",
    "apartado": "Curva característica y punto de funcionamiento"
  },
  {
    "id": "CPEI-T09-OF-CD08AC5B",
    "orden": 650,
    "concepto": "Según el ejemplo 4.6 de la guía técnica de bombas del IDAE, si se reduce a la mitad la velocidad de giro de una bomba, ¿qué ocurre con el caudal, la altura y la potencia?",
    "respuesta": "El caudal se divide por 2; la altura se divide por 4; la potencia se divide por 8",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 4.3, ejemplo 4.6, pág. 27. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=29",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 4.3, ejemplo 4.6, pág. 27",
    "apartado": "Curva característica y punto de funcionamiento"
  },
  {
    "id": "CPEI-T09-OF-748FB16E",
    "orden": 660,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿cuándo se emplea principalmente el acoplamiento de bombas en serie?",
    "respuesta": "Se emplea principalmente en el caso de que una sola bomba no pueda proporcionar la altura necesaria. El acoplamiento se realiza de modo que el flujo después de pasar por la primera bomba, pase por la segunda",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 4.2 «Acoplamientos serie y paralelo», pág. 24. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=26",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 4.2 «Acoplamientos serie y paralelo», pág. 24",
    "apartado": "Acoplamiento de bombas"
  },
  {
    "id": "CPEI-T09-OF-F43FF55D",
    "orden": 670,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿cómo se obtiene la curva característica de dos bombas acopladas en serie?",
    "respuesta": "Por la suma de la altura manométrica de cada una de ellas para un mismo caudal",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 4.2 «Acoplamientos serie y paralelo», pág. 24. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=26",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 4.2 «Acoplamientos serie y paralelo», pág. 24",
    "apartado": "Acoplamiento de bombas"
  },
  {
    "id": "CPEI-T09-OF-FA0F7876",
    "orden": 680,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿cuándo se acoplan bombas en paralelo?",
    "respuesta": "Cuando se desea obtener caudales elevados en circuitos con poca pérdida de carga. Se trata de una forma de ajustar el caudal en circuitos de caudal variable",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 4.2 «Acoplamientos serie y paralelo», pág. 24. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=26",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 4.2 «Acoplamientos serie y paralelo», pág. 24",
    "apartado": "Acoplamiento de bombas"
  },
  {
    "id": "CPEI-T09-OF-74DB3340",
    "orden": 690,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿cómo se obtiene la curva característica de dos bombas acopladas en paralelo?",
    "respuesta": "Por la suma del caudal proporcionado por cada bomba para una misma altura manométrica",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 4.2 «Acoplamientos serie y paralelo», pág. 25. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=27",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 4.2 «Acoplamientos serie y paralelo», pág. 25",
    "apartado": "Acoplamiento de bombas"
  },
  {
    "id": "CPEI-T09-OF-3C1C8831",
    "orden": 700,
    "concepto": "Según la guía técnica de bombas del IDAE, al unir en paralelo dos bombas idénticas, ¿cuál es el punto nominal del conjunto?",
    "respuesta": "El punto de funcionamiento nominal del conjunto es 2Q*,H*. La curva resultante es muy plana",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 4.2 «Acoplamientos serie y paralelo», pág. 25. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=27",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 4.2 «Acoplamientos serie y paralelo», pág. 25",
    "apartado": "Acoplamiento de bombas"
  },
  {
    "id": "CPEI-T09-OF-96375034",
    "orden": 710,
    "concepto": "Según el CTE DB HS 4, ¿qué elementos tiene un grupo de presión convencional?",
    "respuesta": "i) depósito auxiliar de alimentación, que evite la toma de agua directa por el equipo de bombeo; ii) equipo de bombeo, compuesto, como mínimo, de dos bombas de iguales prestaciones y funcionamiento alterno, montadas en paralelo; iii) depósitos de presión con membrana, conectados a dispositivos suficientes de valoración de los parámetros de presión de la instalación, para su puesta en marcha y parada automáticas",
    "fuente": "CTE DB HS 4 (suministro de agua), apartado 3.2.1.5.1 «Sistemas de sobreelevación: grupos de presión», pág. 86. CTE-DB-HS4, DB HS consolidado (14 de junio de 2022): https://www.codigotecnico.org/pdf/Documentos/HS/DBHS.pdf#page=86",
    "localizacion": "CTE DB HS 4 (suministro de agua), apartado 3.2.1.5.1 «Sistemas de sobreelevación: grupos de presión», pág. 86",
    "apartado": "Acoplamiento de bombas"
  },
  {
    "id": "CPEI-T09-OF-25E9FCD4",
    "orden": 720,
    "concepto": "Según el CTE DB HS 4, ¿cómo funciona un grupo de presión de accionamiento regulable o de caudal variable?",
    "respuesta": "Podrá prescindir del depósito auxiliar de alimentación y contará con un variador de frecuencia que accionará las bombas manteniendo constante la presión de salida, independientemente del caudal solicitado o disponible",
    "fuente": "CTE DB HS 4 (suministro de agua), apartado 3.2.1.5.1 «Sistemas de sobreelevación: grupos de presión», pág. 86. CTE-DB-HS4, DB HS consolidado (14 de junio de 2022): https://www.codigotecnico.org/pdf/Documentos/HS/DBHS.pdf#page=86",
    "localizacion": "CTE DB HS 4 (suministro de agua), apartado 3.2.1.5.1 «Sistemas de sobreelevación: grupos de presión», pág. 86",
    "apartado": "Acoplamiento de bombas"
  },
  {
    "id": "CPEI-T09-OF-22150C8C",
    "orden": 730,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿es energéticamente eficiente la regulación por estrangulamiento con válvula en serie?",
    "respuesta": "Se trata del método más empleado; no es energéticamente eficiente, aunque se consigue una disminución de la energía total consumida",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 5.3.1 «Regulación por estrangulamiento con válvula en serie», pág. 41. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=43",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 5.3.1 «Regulación por estrangulamiento con válvula en serie», pág. 41",
    "apartado": "Regulación del punto de funcionamiento"
  },
  {
    "id": "CPEI-T09-OF-CAD9AB49",
    "orden": 740,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿por qué no se debe estrangular la tubería de aspiración de una bomba?",
    "respuesta": "Si la estrangulación se realiza en la tubería de aspiración, se podría provocar cavitación en la bomba, por lo que dicha estrangulación se sitúa siempre en la zona de presión",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 5.3.1 «Regulación por estrangulamiento con válvula en serie», pág. 41. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=43",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 5.3.1 «Regulación por estrangulamiento con válvula en serie», pág. 41",
    "apartado": "Regulación del punto de funcionamiento"
  },
  {
    "id": "CPEI-T09-OF-6D9E1818",
    "orden": 750,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿qué inconveniente tiene la regulación con válvula en by-pass?",
    "respuesta": "Se derrocha inútilmente una energía para bombear un caudal para luego recircularlo por la bomba. Se trata del peor sistema de regulación desde el punto de vista energético",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 5.3.2 «Regulación por válvula en by-pass», pág. 42. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=44",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 5.3.2 «Regulación por válvula en by-pass», pág. 42",
    "apartado": "Regulación del punto de funcionamiento"
  },
  {
    "id": "CPEI-T09-OF-A6682280",
    "orden": 760,
    "concepto": "Según la guía técnica de bombas del IDAE, ¿qué inconveniente tiene la regulación mediante variador de frecuencia?",
    "respuesta": "El inconveniente del consumo energético del mismo que puede ser aproximadamente del 10%",
    "fuente": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 5.3.3 «Regulación por variación del régimen de giro», pág. 42. IDAE-GUIA-BOMBAS, edición de junio de 2012: https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf#page=44",
    "localizacion": "IDAE, Guía técnica «Selección de equipos de transporte de fluidos» (2012), parte I, apdo. 5.3.3 «Regulación por variación del régimen de giro», pág. 42",
    "apartado": "Regulación del punto de funcionamiento"
  },
  {
    "id": "CPEI-T09-OF-20C37F4A",
    "orden": 770,
    "concepto": "Según el RIPCI, ¿de qué está formado un sistema de abastecimiento de agua contra incendios y qué debe asegurar?",
    "respuesta": "Por un conjunto de fuentes de agua, equipos de impulsión y una red general de incendios destinada a asegurar, para uno o varios sistemas específicos de protección, el caudal y presión de agua necesarios durante el tiempo de autonomía requerido",
    "fuente": "RIPCI (RD 513/2017), anexo I, sección 1.ª, apartado 2 «Sistemas de abastecimiento de agua contra incendios». BOE-A-2017-6606, texto consolidado (últ. actualización 03/09/2025): https://www.boe.es/buscar/act.php?id=BOE-A-2017-6606#s1-2",
    "localizacion": "RIPCI (RD 513/2017), anexo I, sección 1.ª, apartado 2 «Sistemas de abastecimiento de agua contra incendios»",
    "apartado": "Instalaciones hidráulicas de extinción con agua"
  },
  {
    "id": "CPEI-T09-OF-A520E5DF",
    "orden": 780,
    "concepto": "Según el RIPCI, ¿para qué se exige una presión mínima de 500 kPa en la boca de salida de los hidrantes no destinados solo al llenado de camiones?",
    "respuesta": "Para contrarrestar la pérdida de carga de las mangueras y lanzas durante la impulsión directa del agua sobre el incendio",
    "fuente": "RIPCI (RD 513/2017), anexo I, sección 1.ª, apartado 3 «Sistemas de hidrantes contra incendios». BOE-A-2017-6606, texto consolidado (últ. actualización 03/09/2025): https://www.boe.es/buscar/act.php?id=BOE-A-2017-6606#s1-2",
    "localizacion": "RIPCI (RD 513/2017), anexo I, sección 1.ª, apartado 3 «Sistemas de hidrantes contra incendios»",
    "apartado": "Instalaciones hidráulicas de extinción con agua"
  },
  {
    "id": "CPEI-T09-OF-87E4530F",
    "orden": 790,
    "concepto": "Según el RIPCI, ¿en qué unidades de presión y de caudal se expresa el coeficiente de flujo Kv de los hidrantes?",
    "respuesta": "Presión en bar y caudal en m3/h",
    "fuente": "RIPCI (RD 513/2017), anexo I, sección 1.ª, apartado 3 «Sistemas de hidrantes contra incendios». BOE-A-2017-6606, texto consolidado (últ. actualización 03/09/2025): https://www.boe.es/buscar/act.php?id=BOE-A-2017-6606#s1-2",
    "localizacion": "RIPCI (RD 513/2017), anexo I, sección 1.ª, apartado 3 «Sistemas de hidrantes contra incendios»",
    "apartado": "Instalaciones hidráulicas de extinción con agua"
  },
  {
    "id": "CPEI-T09-OF-25A494F2",
    "orden": 800,
    "concepto": "Según el RIPCI, ¿qué presión máxima puede haber a la entrada de una BIE de manguera semirrígida o plana y por qué se limita?",
    "respuesta": "Estará condicionada por las características técnicas del sistema (presión máxima de servicio) y por la maniobrabilidad de las mangueras durante su uso. En consecuencia, la presión máxima a la entrada de la BIE con manguera semirrígida o con manguera plana no deberá superar los 9 bar (900 kPa)",
    "fuente": "RIPCI (RD 513/2017), anexo I, sección 1.ª, apartado 4 «Sistemas de bocas de incendio equipadas». BOE-A-2017-6606, texto consolidado (últ. actualización 03/09/2025): https://www.boe.es/buscar/act.php?id=BOE-A-2017-6606#s1-2",
    "localizacion": "RIPCI (RD 513/2017), anexo I, sección 1.ª, apartado 4 «Sistemas de bocas de incendio equipadas»",
    "apartado": "Instalaciones hidráulicas de extinción con agua"
  },
  {
    "id": "CPEI-T09-OF-B378FA6E",
    "orden": 810,
    "concepto": "Según el RIPCI, ¿qué presión dinámica mínima debe proporcionar la red en el orificio de salida de una BIE de alta presión?",
    "respuesta": "Durante una hora como mínimo, en la hipótesis de funcionamiento simultáneo de las dos BIE hidráulicamente más desfavorables, una presión dinámica mínima de 3.450 kPa (35 kg/cm2)",
    "fuente": "RIPCI (RD 513/2017), anexo I, sección 1.ª, apartado 4 «Sistemas de bocas de incendio equipadas». BOE-A-2017-6606, texto consolidado (últ. actualización 03/09/2025): https://www.boe.es/buscar/act.php?id=BOE-A-2017-6606#s1-2",
    "localizacion": "RIPCI (RD 513/2017), anexo I, sección 1.ª, apartado 4 «Sistemas de bocas de incendio equipadas»",
    "apartado": "Instalaciones hidráulicas de extinción con agua"
  },
  {
    "id": "CPEI-T09-OF-B1BF79D7",
    "orden": 820,
    "concepto": "Según el CTE DB HS 4, ¿qué presión mínima debe haber en los puntos de consumo?",
    "respuesta": "a) 100 kPa para grifos comunes; b) 150 kPa para fluxores y calentadores",
    "fuente": "CTE DB HS 4 (suministro de agua), apartado 2.1.3 «Condiciones mínimas de suministro», pág. 83. CTE-DB-HS4, DB HS consolidado (14 de junio de 2022): https://www.codigotecnico.org/pdf/Documentos/HS/DBHS.pdf#page=83",
    "localizacion": "CTE DB HS 4 (suministro de agua), apartado 2.1.3 «Condiciones mínimas de suministro», pág. 83",
    "apartado": "Instalaciones de suministro de agua y sus características"
  },
  {
    "id": "CPEI-T09-OF-52A4DCD7",
    "orden": 830,
    "concepto": "Según el CTE DB HS 4, ¿qué presión no debe superarse en ningún punto de consumo?",
    "respuesta": "500 kPa",
    "fuente": "CTE DB HS 4 (suministro de agua), apartado 2.1.3 «Condiciones mínimas de suministro», pág. 83. CTE-DB-HS4, DB HS consolidado (14 de junio de 2022): https://www.codigotecnico.org/pdf/Documentos/HS/DBHS.pdf#page=83",
    "localizacion": "CTE DB HS 4 (suministro de agua), apartado 2.1.3 «Condiciones mínimas de suministro», pág. 83",
    "apartado": "Instalaciones de suministro de agua y sus características"
  },
  {
    "id": "CPEI-T09-OF-D374F81F",
    "orden": 840,
    "concepto": "Según el CTE DB HS 4, ¿entre qué velocidades de cálculo se dimensionan las tuberías de suministro de agua?",
    "respuesta": "i) tuberías metálicas: entre 0,50 y 2,00 m/s; ii) tuberías termoplásticas y multicapas: entre 0,50 y 3,50 m/s",
    "fuente": "CTE DB HS 4 (suministro de agua), apartado 4.2.1 «Dimensionado de los tramos», pág. 91. CTE-DB-HS4, DB HS consolidado (14 de junio de 2022): https://www.codigotecnico.org/pdf/Documentos/HS/DBHS.pdf#page=91",
    "localizacion": "CTE DB HS 4 (suministro de agua), apartado 4.2.1 «Dimensionado de los tramos», pág. 91",
    "apartado": "Instalaciones de suministro de agua y sus características"
  }
];
