/** Tema 18 · Incendios estructurales (CTE DB SI). Solo fuentes oficiales públicas (PR de separación de #338). */

export type Tema18RecallCard = {
  id: string;
  orden: number;
  concepto: string;
  respuesta: string;
  fuente: string;
  localizacion: string;
  apartado: string;
};

export const TEMA18_RECALL_META = {
  "tema": 18,
  "title": "Tema 18 · Incendios estructurales (CTE DB SI)",
  "count": 48,
  "source": "CTE DB SI (codigotecnico.org, versión de 4 de marzo de 2025, RD 164/2025); fichas literales"
} as const;

export const TEMA18_RECALL_CARDS: Tema18RecallCard[] = [
  {
    "id": "CPEI-T18-OF-CB319CF5",
    "orden": 400,
    "concepto": "Según el DB SI, ¿cuándo pueden duplicarse las superficies máximas de los sectores de incendio de la tabla 1.1?",
    "respuesta": "Las superficies máximas indicadas en dicha tabla para los sectores de incendio pueden duplicarse cuando estén protegidos con una instalación automática de extinción.",
    "fuente": "CTE DB SI, SI 1, apdo. 1.1, pág. 10. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=10",
    "localizacion": "CTE DB SI, SI 1, apdo. 1.1, pág. 10",
    "apartado": "Compartimentación y propagación interior"
  },
  {
    "id": "CPEI-T18-OF-1D6FFE58",
    "orden": 410,
    "concepto": "Según el DB SI, ¿qué deben disponer los ascensores en cada acceso cuando comunican sectores de incendio diferentes?",
    "respuesta": "Los ascensores dispondrán en cada acceso, o bien de puertas E 30 (*) o bien de un vestíbulo de independencia con una puerta EI2 30-C5, excepto en zonas de riesgo especial o de uso Aparcamiento, en las que se debe disponer siempre el citado vestíbulo.",
    "fuente": "CTE DB SI, SI 1, apdo. 1.4, pág. 10. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=10",
    "localizacion": "CTE DB SI, SI 1, apdo. 1.4, pág. 10",
    "apartado": "Compartimentación y propagación interior"
  },
  {
    "id": "CPEI-T18-OF-4856D70E",
    "orden": 420,
    "concepto": "Según la tabla 1.1 del DB SI, en uso Residencial Vivienda, ¿qué resistencia al fuego mínima deben tener los elementos que separan viviendas entre sí?",
    "respuesta": "Los elementos que separan viviendas entre sí deben ser al menos EI 60.",
    "fuente": "CTE DB SI, SI 1, apdo. 1, tabla 1.1 (Residencial Vivienda), pág. 11. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=11",
    "localizacion": "CTE DB SI, SI 1, apdo. 1, tabla 1.1 (Residencial Vivienda), pág. 11",
    "apartado": "Incendios en vivienda"
  },
  {
    "id": "CPEI-T18-OF-D4D66AA7",
    "orden": 430,
    "concepto": "Según la tabla 1.1 del DB SI, ¿cuándo debe un aparcamiento constituir un sector de incendio diferenciado y cómo debe comunicarse con los otros usos?",
    "respuesta": "Debe constituir un sector de incendio diferenciado cuando esté integrado en un edificio con otros usos. Cualquier comunicación con ellos se debe hacer a través de un vestíbulo de independencia.",
    "fuente": "CTE DB SI, SI 1, apdo. 1, tabla 1.1 (Aparcamiento), pág. 12. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=12",
    "localizacion": "CTE DB SI, SI 1, apdo. 1, tabla 1.1 (Aparcamiento), pág. 12",
    "apartado": "Aparcamientos subterráneos"
  },
  {
    "id": "CPEI-T18-OF-4FCF8756",
    "orden": 440,
    "concepto": "Según la tabla 1.1 del DB SI, ¿cómo deben compartimentarse los aparcamientos robotizados situados debajo de otro uso?",
    "respuesta": "Los aparcamientos robotizados situados debajo de otro uso estarán compartimentados en sectores de incendio que no excedan de 10.000 m3.",
    "fuente": "CTE DB SI, SI 1, apdo. 1, tabla 1.1 (Aparcamiento), pág. 12. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=12",
    "localizacion": "CTE DB SI, SI 1, apdo. 1, tabla 1.1 (Aparcamiento), pág. 12",
    "apartado": "Aparcamientos subterráneos"
  },
  {
    "id": "CPEI-T18-OF-14958792",
    "orden": 450,
    "concepto": "Según la nota (2) de la tabla 1.1 del DB SI, ¿cómo se consideran los aparcamientos convencionales que no exceden de 100 m2?",
    "respuesta": "Los aparcamientos convencionales que no excedan de 100 m2 se consideran locales de riesgo especial bajo.",
    "fuente": "CTE DB SI, SI 1, apdo. 1, tabla 1.1, nota (2), pág. 12. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=12",
    "localizacion": "CTE DB SI, SI 1, apdo. 1, tabla 1.1, nota (2), pág. 12",
    "apartado": "Aparcamientos subterráneos"
  },
  {
    "id": "CPEI-T18-OF-6891C536",
    "orden": 460,
    "concepto": "Según el DB SI, cuando el techo de una zona de riesgo especial separa de una planta superior, ¿qué resistencia al fuego debe tener?",
    "respuesta": "Cuando el techo separe de una planta superior debe tener al menos la misma resistencia al fuego que se exige a las paredes, pero con la característica REI en lugar de EI, al tratarse de un elemento portante y compartimentador de incendios.",
    "fuente": "CTE DB SI, SI 1, apdo. 2, tabla 2.2, nota (3), pág. 16. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=16",
    "localizacion": "CTE DB SI, SI 1, apdo. 2, tabla 2.2, nota (3), pág. 16",
    "apartado": "Riesgos para las edificaciones"
  },
  {
    "id": "CPEI-T18-OF-906A6DD9",
    "orden": 470,
    "concepto": "Según el DB SI, ¿qué continuidad debe tener la compartimentación contra incendios en los espacios ocultos (patinillos, cámaras, falsos techos, suelos elevados)?",
    "respuesta": "La compartimentación contra incendios de los espacios ocupables debe tener continuidad en los espacios ocultos, tales como patinillos, cámaras, falsos techos, suelos elevados, etc., salvo cuando éstos estén compartimentados respecto de los primeros al menos con la misma resistencia al fuego, pudiendo reducirse ésta a la mitad en los registros para mantenimiento.",
    "fuente": "CTE DB SI, SI 1, apdo. 3.1, pág. 16. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=16",
    "localizacion": "CTE DB SI, SI 1, apdo. 3.1, pág. 16",
    "apartado": "Compartimentación y propagación interior"
  },
  {
    "id": "CPEI-T18-OF-A0341A76",
    "orden": 480,
    "concepto": "Según el DB SI, ¿dónde debe mantenerse la resistencia al fuego de los elementos de compartimentación y qué penetraciones se excluyen?",
    "respuesta": "La resistencia al fuego requerida a los elementos de compartimentación de incendios se debe mantener en los puntos en los que dichos elementos son atravesados por elementos de las instalaciones, tales como cables, tuberías, conducciones, conductos de ventilación, etc., excluidas las penetraciones cuya sección de paso no exceda de 50 cm².",
    "fuente": "CTE DB SI, SI 1, apdo. 3.2, pág. 16. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=16",
    "localizacion": "CTE DB SI, SI 1, apdo. 3.2, pág. 16",
    "apartado": "Compartimentación y propagación interior"
  },
  {
    "id": "CPEI-T18-OF-E0E8AF8B",
    "orden": 490,
    "concepto": "Según el DB SI, ¿cuál es la primera alternativa para mantener la resistencia al fuego en el paso de instalaciones a través de elementos de compartimentación?",
    "respuesta": "Disponer un elemento que, en caso de incendio, obture automáticamente la sección de paso y garantice en dicho punto una resistencia al fuego al menos igual a la del elemento atravesado",
    "fuente": "CTE DB SI, SI 1, apdo. 3.2 a), pág. 17. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=17",
    "localizacion": "CTE DB SI, SI 1, apdo. 3.2 a), pág. 17",
    "apartado": "Compartimentación y propagación interior"
  },
  {
    "id": "CPEI-T18-OF-B2239A03",
    "orden": 500,
    "concepto": "Según el DB SI, ¿qué resistencia al fuego mínima deben tener los elementos verticales separadores de otro edificio?",
    "respuesta": "Los elementos verticales separadores de otro edificio deben ser al menos EI 120.",
    "fuente": "CTE DB SI, SI 2, apdo. 1.1, pág. 19. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=19",
    "localizacion": "CTE DB SI, SI 2, apdo. 1.1, pág. 19",
    "apartado": "Propagación exterior"
  },
  {
    "id": "CPEI-T18-OF-538EA92A",
    "orden": 510,
    "concepto": "Según el DB SI, para limitar la propagación exterior horizontal del incendio por fachada, ¿cómo deben estar separados los puntos de fachada que no sean al menos EI 60?",
    "respuesta": "los puntos de sus fachadas que no sean al menos EI 60 deben estar separados la distancia d en proyección horizontal que se indica a continuación, como mínimo, en función del ángulo α formado por los planos exteriores de dichas fachadas.",
    "fuente": "CTE DB SI, SI 2, apdo. 1.2, pág. 19. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=19",
    "localizacion": "CTE DB SI, SI 2, apdo. 1.2, pág. 19",
    "apartado": "Propagación exterior"
  },
  {
    "id": "CPEI-T18-OF-DEF2D714",
    "orden": 520,
    "concepto": "Según el DB SI, para limitar la propagación vertical del incendio por fachada entre dos sectores de incendio, ¿qué debe cumplir la fachada?",
    "respuesta": "dicha fachada debe ser al menos EI 60 en una franja de 1 m de altura, como mínimo, medida sobre el plano de la fachada (véase figura 1.7).",
    "fuente": "CTE DB SI, SI 2, apdo. 1.3, pág. 20. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=20",
    "localizacion": "CTE DB SI, SI 2, apdo. 1.3, pág. 20",
    "apartado": "Propagación exterior"
  },
  {
    "id": "CPEI-T18-OF-FCD4F065",
    "orden": 530,
    "concepto": "Según el DB SI, ¿cuándo puede reducirse la altura de la franja EI 60 de fachada que limita la propagación vertical?",
    "respuesta": "En caso de existir elementos salientes aptos para impedir el paso de las llamas, la altura de dicha franja podrá reducirse en la dimensión del citado saliente (véase figura 1.8).",
    "fuente": "CTE DB SI, SI 2, apdo. 1.3, pág. 20. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=20",
    "localizacion": "CTE DB SI, SI 2, apdo. 1.3, pág. 20",
    "apartado": "Propagación exterior"
  },
  {
    "id": "CPEI-T18-OF-14EE728A",
    "orden": 540,
    "concepto": "Según el DB SI, ¿qué clase de reacción al fuego deben tener los sistemas constructivos de fachada que ocupen más del 10 % de su superficie, en función de la altura total de la fachada?",
    "respuesta": "D-s3,d0 en fachadas de altura hasta 10 m; - C-s3,d0 en fachadas de altura hasta 18 m; - B-s3,d0 en fachadas de altura superior a 18 m.",
    "fuente": "CTE DB SI, SI 2, apdo. 1.4, pág. 20. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=20",
    "localizacion": "CTE DB SI, SI 2, apdo. 1.4, pág. 20",
    "apartado": "Propagación exterior"
  },
  {
    "id": "CPEI-T18-OF-EFCA506F",
    "orden": 550,
    "concepto": "Según el DB SI, ¿qué clasificación de reacción al fuego deben tener los sistemas de aislamiento situados en el interior de cámaras ventiladas, en función de la altura total de la fachada?",
    "respuesta": "D-s3,d0 en fachadas de altura hasta 10 m; - B-s3,d0 en fachadas de altura hasta 28 m; - A2-s3,d0 en fachadas de altura superior a 28 m.",
    "fuente": "CTE DB SI, SI 2, apdo. 1.5, pág. 20. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=20",
    "localizacion": "CTE DB SI, SI 2, apdo. 1.5, pág. 20",
    "apartado": "Propagación exterior"
  },
  {
    "id": "CPEI-T18-OF-7207202F",
    "orden": 560,
    "concepto": "Según el DB SI, ¿qué debe limitarse en las cámaras ventiladas de fachada y qué procedimiento se considera válido para ello?",
    "respuesta": "Debe limitarse el desarrollo vertical de las cámaras ventiladas de fachada en continuidad con los forjados resistentes al fuego que separan sectores de incendio. La inclusión de barreras E 30 se puede considerar un procedimiento válido para limitar dicho desarrollo vertical.",
    "fuente": "CTE DB SI, SI 2, apdo. 1.5, pág. 20. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=20",
    "localizacion": "CTE DB SI, SI 2, apdo. 1.5, pág. 20",
    "apartado": "Propagación exterior"
  },
  {
    "id": "CPEI-T18-OF-29868A21",
    "orden": 570,
    "concepto": "Según el DB SI, para limitar la propagación exterior del incendio por la cubierta, ¿qué resistencia al fuego debe tener la cubierta junto al edificio colindante?",
    "respuesta": "esta tendrá una resistencia al fuego REI 60, como mínimo, en una franja de 0,50 m de anchura medida desde el edificio colindante",
    "fuente": "CTE DB SI, SI 2, apdo. 2.1, pág. 20. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=20",
    "localizacion": "CTE DB SI, SI 2, apdo. 2.1, pág. 20",
    "apartado": "Propagación exterior"
  },
  {
    "id": "CPEI-T18-OF-B6F9C993",
    "orden": 580,
    "concepto": "Según el DB SI, ¿qué alternativa se admite a la franja de cubierta REI 60 sobre el encuentro con un elemento compartimentador?",
    "respuesta": "Como alternativa a la condición anterior puede optarse por prolongar la medianería o el elemento compartimentador 0,60 m por encima del acabado de la cubierta.",
    "fuente": "CTE DB SI, SI 2, apdo. 2.1, pág. 21. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=21",
    "localizacion": "CTE DB SI, SI 2, apdo. 2.1, pág. 21",
    "apartado": "Propagación exterior"
  },
  {
    "id": "CPEI-T18-OF-8C620F90",
    "orden": 590,
    "concepto": "Según el DB SI, ¿qué debe garantizar el sistema de control del humo de incendio en los casos en que es obligatorio?",
    "respuesta": "se debe instalar un sistema de control del humo de incendio capaz de garantizar dicho control durante la evacuación de los ocupantes, de forma que ésta se pueda llevar a cabo en condiciones de seguridad",
    "fuente": "CTE DB SI, SI 3, apdo. 8.1, pág. 30. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=30",
    "localizacion": "CTE DB SI, SI 3, apdo. 8.1, pág. 30",
    "apartado": "Ventilación de humos y gases"
  },
  {
    "id": "CPEI-T18-OF-826317B5",
    "orden": 600,
    "concepto": "Según el DB SI, ¿qué zonas de uso Aparcamiento deben tener un sistema de control del humo de incendio?",
    "respuesta": "Zonas de uso Aparcamiento que no tengan la consideración de aparcamiento abierto;",
    "fuente": "CTE DB SI, SI 3, apdo. 8.1 a), pág. 30. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=30",
    "localizacion": "CTE DB SI, SI 3, apdo. 8.1 a), pág. 30",
    "apartado": "Aparcamientos subterráneos"
  },
  {
    "id": "CPEI-T18-OF-FFB2E341",
    "orden": 610,
    "concepto": "Según el DB SI, ¿qué establecimientos de uso Comercial o Pública concurrencia deben tener un sistema de control del humo de incendio?",
    "respuesta": "Establecimientos de uso Comercial o Pública concurrencia cuya ocupación exceda de 1000 personas;",
    "fuente": "CTE DB SI, SI 3, apdo. 8.1 b), pág. 30. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=30",
    "localizacion": "CTE DB SI, SI 3, apdo. 8.1 b), pág. 30",
    "apartado": "Ventilación de humos y gases"
  },
  {
    "id": "CPEI-T18-OF-8FEF136C",
    "orden": 620,
    "concepto": "Según el DB SI, ¿cuándo deben tener los atrios un sistema de control del humo de incendio?",
    "respuesta": "Atrios, cuando su ocupación en el conjunto de las zonas y plantas que constituyan un mismo sector de incendio, exceda de 500 personas, o bien cuando esté previsto para ser utilizado para la evacuación de más de 500 personas.",
    "fuente": "CTE DB SI, SI 3, apdo. 8.1 c), pág. 30. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=30",
    "localizacion": "CTE DB SI, SI 3, apdo. 8.1 c), pág. 30",
    "apartado": "Ventilación de humos y gases"
  },
  {
    "id": "CPEI-T18-OF-B17A6E60",
    "orden": 630,
    "concepto": "Según el DB SI, en aparcamientos con ventilación mecánica, ¿qué caudal debe extraer el sistema y cómo debe activarse?",
    "respuesta": "El sistema debe ser capaz de extraer un caudal de aire de 150 l/plaza·s con una aportación máxima de 120 l/plaza·s y debe activarse automáticamente en caso de incendio mediante una instalación de detección.",
    "fuente": "CTE DB SI, SI 3, apdo. 8.2 a), pág. 30. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=30",
    "localizacion": "CTE DB SI, SI 3, apdo. 8.2 a), pág. 30",
    "apartado": "Aparcamientos subterráneos"
  },
  {
    "id": "CPEI-T18-OF-A694BA17",
    "orden": 640,
    "concepto": "Según el DB SI, en el control de humo de aparcamientos con ventilación mecánica, ¿qué clasificación deben tener los ventiladores?",
    "respuesta": "Los ventiladores, incluidos los de impulsión para vencer pérdidas de carga y/o regular el flujo, deben tener una clasificación F300 60.",
    "fuente": "CTE DB SI, SI 3, apdo. 8.2 b), pág. 31. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=31",
    "localizacion": "CTE DB SI, SI 3, apdo. 8.2 b), pág. 31",
    "apartado": "Aparcamientos subterráneos"
  },
  {
    "id": "CPEI-T18-OF-AB030C18",
    "orden": 650,
    "concepto": "Según el DB SI, en el control de humo de aparcamientos con ventilación mecánica, ¿qué clasificación deben tener los conductos?",
    "respuesta": "Los conductos que transcurran por un único sector de incendio deben tener una clasificación E300 60. Los que atraviesen elementos separadores de sectores de incendio deben tener una clasificación EI 60.",
    "fuente": "CTE DB SI, SI 3, apdo. 8.2 c), pág. 31. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=31",
    "localizacion": "CTE DB SI, SI 3, apdo. 8.2 c), pág. 31",
    "apartado": "Aparcamientos subterráneos"
  },
  {
    "id": "CPEI-T18-OF-70A120FF",
    "orden": 660,
    "concepto": "Según el anejo SI A del DB SI, ¿qué es la altura de evacuación?",
    "respuesta": "Máxima diferencia de cotas entre un origen de evacuación y la salida de edificio que le corresponda.",
    "fuente": "CTE DB SI, anejo SI A, «Altura de evacuación», pág. 42. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=42",
    "localizacion": "CTE DB SI, anejo SI A, «Altura de evacuación», pág. 42",
    "apartado": "Edificios de gran altura"
  },
  {
    "id": "CPEI-T18-OF-718961A5",
    "orden": 670,
    "concepto": "Según el anejo SI A del DB SI, ¿qué área abierta deben presentar las fachadas de un aparcamiento abierto?",
    "respuesta": "Sus fachadas presentan en cada planta un área total permanentemente abierta al exterior no inferior a 1/20 de su superficie construida, de la cual al menos 1/40 está distribuida de manera uniforme entre las dos paredes opuestas que se encuentren a menor distancia;",
    "fuente": "CTE DB SI, anejo SI A, «Aparcamiento abierto», pág. 42. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=42",
    "localizacion": "CTE DB SI, anejo SI A, «Aparcamiento abierto», pág. 42",
    "apartado": "Aparcamientos subterráneos"
  },
  {
    "id": "CPEI-T18-OF-DA4E9ECC",
    "orden": 680,
    "concepto": "Según el anejo SI A del DB SI, ¿qué capacidad, dimensiones y velocidad mínimas debe tener un ascensor de emergencia?",
    "respuesta": "Tendrá como mínimo una capacidad de carga de 630 kg, unas dimensiones de cabina de 1,10 m x 1,40 m, una anchura de paso de 1,00 m y una velocidad tal que permita realizar todo su recorrido en menos de 60 s.",
    "fuente": "CTE DB SI, anejo SI A, «Ascensor de emergencia», pág. 42. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=42",
    "localizacion": "CTE DB SI, anejo SI A, «Ascensor de emergencia», pág. 42",
    "apartado": "Edificios de gran altura"
  },
  {
    "id": "CPEI-T18-OF-49461D86",
    "orden": 690,
    "concepto": "Según el anejo SI A del DB SI, ¿qué debe provocar la activación del pulsador «USO EXCLUSIVO BOMBEROS» del ascensor de emergencia?",
    "respuesta": "La activación del pulsador debe provocar el envío del ascensor a la planta de acceso y permitir su maniobra exclusivamente desde la cabina.",
    "fuente": "CTE DB SI, anejo SI A, «Ascensor de emergencia», pág. 42. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=42",
    "localizacion": "CTE DB SI, anejo SI A, «Ascensor de emergencia», pág. 42",
    "apartado": "Edificios de gran altura"
  },
  {
    "id": "CPEI-T18-OF-C2FA33D7",
    "orden": 700,
    "concepto": "Según el anejo SI A del DB SI, ¿qué autonomía mínima debe tener la fuente propia de energía del ascensor de emergencia?",
    "respuesta": "En caso de fallo del abastecimiento normal, la alimentación eléctrica al ascensor pasará a realizarse de forma automática desde una fuente propia de energía que disponga de una autonomía de 1 h como mínimo.",
    "fuente": "CTE DB SI, anejo SI A, «Ascensor de emergencia», pág. 42. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=42",
    "localizacion": "CTE DB SI, anejo SI A, «Ascensor de emergencia», pág. 42",
    "apartado": "Edificios de gran altura"
  },
  {
    "id": "CPEI-T18-OF-5BD0DC1A",
    "orden": 710,
    "concepto": "Según el anejo SI A del DB SI, ¿cómo se determina el número necesario de ascensores de emergencia?",
    "respuesta": "El número necesario de ascensores de emergencia se determinará en función de la previsión de ocupantes en la totalidad del edificio, a razón de un ascensor de emergencia accesible por cada mil ocupantes o fracción.",
    "fuente": "CTE DB SI, anejo SI A, «Ascensor de emergencia», pág. 42. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=42",
    "localizacion": "CTE DB SI, anejo SI A, «Ascensor de emergencia», pág. 42",
    "apartado": "Edificios de gran altura"
  },
  {
    "id": "CPEI-T18-OF-65F9396A",
    "orden": 720,
    "concepto": "Según el anejo SI A del DB SI, ¿qué es un atrio?",
    "respuesta": "Espacio diáfano con altura equivalente a la de varias plantas del edificio comunicadas con dicho espacio mediante huecos, ventanas, balcones, pasillos abiertos, etc.",
    "fuente": "CTE DB SI, anejo SI A, «Atrio», pág. 43. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=43",
    "localizacion": "CTE DB SI, anejo SI A, «Atrio», pág. 43",
    "apartado": "Ventilación de humos y gases"
  },
  {
    "id": "CPEI-T18-OF-13FECC62",
    "orden": 730,
    "concepto": "Según el anejo SI A del DB SI, ¿qué es una escalera especialmente protegida?",
    "respuesta": "Escalera que reúne las condiciones de escalera protegida y que además dispone de un vestíbulo de independencia diferente en cada uno de sus accesos desde cada planta.",
    "fuente": "CTE DB SI, anejo SI A, «Escalera especialmente protegida», pág. 44. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=44",
    "localizacion": "CTE DB SI, anejo SI A, «Escalera especialmente protegida», pág. 44",
    "apartado": "Edificios de gran altura"
  },
  {
    "id": "CPEI-T18-OF-B70FE914",
    "orden": 740,
    "concepto": "Según el anejo SI A del DB SI, ¿cómo debe estar compartimentado el recinto de una escalera protegida?",
    "respuesta": "Es un recinto destinado exclusivamente a circulación y compartimentado del resto del edificio mediante elementos separadores EI 120.",
    "fuente": "CTE DB SI, anejo SI A, «Escalera protegida», condición 1, pág. 44. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=44",
    "localizacion": "CTE DB SI, anejo SI A, «Escalera protegida», condición 1, pág. 44",
    "apartado": "Compartimentación y propagación interior"
  },
  {
    "id": "CPEI-T18-OF-F60B44E9",
    "orden": 750,
    "concepto": "Según el anejo SI A del DB SI, ¿qué superficie de ventilación natural debe tener una escalera protegida para su protección frente al humo?",
    "respuesta": "Ventilación natural mediante ventanas practicables o huecos abiertos al exterior con una superficie útil de ventilación de al menos 1 m² en cada planta.",
    "fuente": "CTE DB SI, anejo SI A, «Escalera protegida», condición 4 a), pág. 45. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=45",
    "localizacion": "CTE DB SI, anejo SI A, «Escalera protegida», condición 4 a), pág. 45",
    "apartado": "Técnicas de ventilación"
  },
  {
    "id": "CPEI-T18-OF-7D78DD88",
    "orden": 760,
    "concepto": "Según el anejo SI A del DB SI, si la escalera protegida se ventila con dos conductos independientes, ¿qué sección útil total deben tener?",
    "respuesta": "la superficie de la sección útil total es de 50 cm² por cada m3 de recinto en cada planta, tanto para la entrada como para la salida de aire",
    "fuente": "CTE DB SI, anejo SI A, «Escalera protegida», condición 4 b), pág. 45. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=45",
    "localizacion": "CTE DB SI, anejo SI A, «Escalera protegida», condición 4 b), pág. 45",
    "apartado": "Técnicas de ventilación"
  },
  {
    "id": "CPEI-T18-OF-0B767A19",
    "orden": 770,
    "concepto": "Según el anejo SI A del DB SI, además de la dispersión de los ocupantes, ¿qué debe permitir un espacio exterior seguro respecto del calor y el humo?",
    "respuesta": "Permite una amplia disipación del calor, del humo y de los gases producidos por el incendio.",
    "fuente": "CTE DB SI, anejo SI A, «Espacio exterior seguro», condición 4, pág. 45. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=45",
    "localizacion": "CTE DB SI, anejo SI A, «Espacio exterior seguro», condición 4, pág. 45",
    "apartado": "Estrategia, táctica y operativa"
  },
  {
    "id": "CPEI-T18-OF-592047F1",
    "orden": 780,
    "concepto": "Según el anejo SI A del DB SI, ¿qué acceso debe permitir un espacio exterior seguro?",
    "respuesta": "Permite el acceso de los efectivos de bomberos y de los medios de ayuda a los ocupantes que, en cada caso, se consideren necesarios.",
    "fuente": "CTE DB SI, anejo SI A, «Espacio exterior seguro», condición 5, pág. 45. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=45",
    "localizacion": "CTE DB SI, anejo SI A, «Espacio exterior seguro», condición 5, pág. 45",
    "apartado": "Estrategia, táctica y operativa"
  },
  {
    "id": "CPEI-T18-OF-A9F7AF74",
    "orden": 790,
    "concepto": "Según el anejo SI A del DB SI, ¿qué es un fuego totalmente desarrollado?",
    "respuesta": "Estado en el que todas las superficies combustibles existentes en un determinado espacio participan en el fuego (UNE-EN 1991-1-2:2004).",
    "fuente": "CTE DB SI, anejo SI A, «Fuego totalmente desarrollado», pág. 46. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=46",
    "localizacion": "CTE DB SI, anejo SI A, «Fuego totalmente desarrollado», pág. 46",
    "apartado": "Inicio, desarrollo y propagación"
  },
  {
    "id": "CPEI-T18-OF-625F3AC5",
    "orden": 800,
    "concepto": "Según el anejo SI A del DB SI, ¿qué es un fuego localizado?",
    "respuesta": "Fuego que sólo afecta a una zona limitada de la carga de fuego del sector de incendio",
    "fuente": "CTE DB SI, anejo SI A, «Fuego localizado», pág. 46. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=46",
    "localizacion": "CTE DB SI, anejo SI A, «Fuego localizado», pág. 46",
    "apartado": "Inicio, desarrollo y propagación"
  },
  {
    "id": "CPEI-T18-OF-27F92DF0",
    "orden": 810,
    "concepto": "Según el anejo SI A del DB SI, si un pasillo protegido se ventila mediante ventanas o huecos, ¿qué superficie de ventilación mínima debe tener?",
    "respuesta": "Si su ventilación es mediante ventanas o huecos, su superficie de ventilación debe ser como mínimo 0,2L m², siendo L la longitud del pasillo en m.",
    "fuente": "CTE DB SI, anejo SI A, «Pasillo protegido», pág. 46. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=46",
    "localizacion": "CTE DB SI, anejo SI A, «Pasillo protegido», pág. 46",
    "apartado": "Técnicas de ventilación"
  },
  {
    "id": "CPEI-T18-OF-09550ABE",
    "orden": 820,
    "concepto": "Según el anejo SI A del DB SI, ¿qué es un sector de incendio?",
    "respuesta": "Espacio de un edificio separado de otras zonas del mismo por elementos constructivos delimitadores resistentes al fuego durante un período de tiempo determinado, en el interior del cual se puede confinar (o excluir) el incendio para que no se pueda propagar a (o desde) otra parte del edificio.",
    "fuente": "CTE DB SI, anejo SI A, «Sector de incendio», pág. 49. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=49",
    "localizacion": "CTE DB SI, anejo SI A, «Sector de incendio», pág. 49",
    "apartado": "Compartimentación y propagación interior"
  },
  {
    "id": "CPEI-T18-OF-2D7F583A",
    "orden": 830,
    "concepto": "Según el anejo SI A del DB SI, ¿qué es un sistema de presión diferencial?",
    "respuesta": "Sistema de ventiladores, conductos, aberturas y otros elementos característicos previstos con el propósito de generar una presión más baja en la zona del incendio que en el espacio protegido",
    "fuente": "CTE DB SI, anejo SI A, «Sistema de presión diferencial», pág. 49. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=49",
    "localizacion": "CTE DB SI, anejo SI A, «Sistema de presión diferencial», pág. 49",
    "apartado": "Técnicas de ventilación"
  },
  {
    "id": "CPEI-T18-OF-8F6A079F",
    "orden": 840,
    "concepto": "Según el anejo SI A del DB SI, ¿qué es el tiempo equivalente de exposición al fuego?",
    "respuesta": "Es el tiempo de exposición a la curva normalizada tiempo-temperatura que se supone que tiene un efecto térmico igual al de un incendio real en el sector de incendio considerado",
    "fuente": "CTE DB SI, anejo SI A, «Tiempo equivalente de exposición al fuego», pág. 49. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=49",
    "localizacion": "CTE DB SI, anejo SI A, «Tiempo equivalente de exposición al fuego», pág. 49",
    "apartado": "Riesgos para las edificaciones"
  },
  {
    "id": "CPEI-T18-OF-6A277E4A",
    "orden": 850,
    "concepto": "Según el anejo SI A del DB SI, ¿qué es la ventilación forzada?",
    "respuesta": "Extracción de humos mediante el uso de ventiladores mecánicos.",
    "fuente": "CTE DB SI, anejo SI A, «Ventilación forzada», pág. 51. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=51",
    "localizacion": "CTE DB SI, anejo SI A, «Ventilación forzada», pág. 51",
    "apartado": "Técnicas de ventilación"
  },
  {
    "id": "CPEI-T18-OF-6CF0570E",
    "orden": 860,
    "concepto": "Según el anejo SI A del DB SI, ¿qué es la ventilación natural?",
    "respuesta": "Extracción de humos basada en la fuerza ascensional de éstos debida a la diferencia de densidades entre masas de aire a diferentes temperaturas.",
    "fuente": "CTE DB SI, anejo SI A, «Ventilación natural», pág. 51. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=51",
    "localizacion": "CTE DB SI, anejo SI A, «Ventilación natural», pág. 51",
    "apartado": "Técnicas de ventilación"
  },
  {
    "id": "CPEI-T18-OF-1545BD7C",
    "orden": 870,
    "concepto": "Según el anejo SI A del DB SI, ¿qué resistencia al fuego deben tener las paredes y las puertas de un vestíbulo de independencia?",
    "respuesta": "Sus paredes serán EI 120. Sus puertas de paso entre los recintos o zonas a independizar tendrán la cuarta parte de la resistencia al fuego exigible al elemento compartimentador que separa dichos recintos y al menos EI2 30-C5.",
    "fuente": "CTE DB SI, anejo SI A, «Vestíbulo de independencia», pág. 51. DB SI del CTE (RD 314/2006, modificado por última vez por RD 164/2025), versión de 4 de marzo de 2025; CTE-DBSI (PDF de codigotecnico.org, sha256 0a2e78cd…): https://www.codigotecnico.org/pdf/Documentos/SI/DBSI.pdf#page=51",
    "localizacion": "CTE DB SI, anejo SI A, «Vestíbulo de independencia», pág. 51",
    "apartado": "Compartimentación y propagación interior"
  }
];
