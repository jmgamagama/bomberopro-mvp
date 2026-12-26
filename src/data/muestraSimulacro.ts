/**
 * Ampliación del simulacro de muestra sin cuenta (26/12/2026): 16 preguntas YA PUBLICADAS en
 * producción (id de `questions` en el comentario), ligadas a conceptos publicados y de fuente oficial
 * pública (BOE, DOE, BOP, INE, DGT, INSARAG). Ninguna sale de material interno del CPEI (T38, T40, SOS).
 * Con las 9 públicas de ./initialData suman 25, con 8 de los temas 35-40 (32 %, cerca del 30 % de las bases).
 * Revisión ciega independiente: 25 de 25 coincidencias con la clave (ver PR).
 * Explicaciones: copia literal de `questions.explicacion` en producción (26/12), salvo la errata «M RI»
 * y la coletilla «Fuente: …» de 11357, que ya va en `fuente`. Las etiquetas `fuente` se reescribieron
 * para quitar nombres de ficheros internos y desarrollar siglas; apuntan a la misma norma y apartado.
 * No se importan aquí ./initialData ni ./initialDataInterno para no crear ciclos.
 */
import { Microconcept, Question } from '../types';

export const MUESTRA_SIMULACRO_MICROCONCEPTS: Microconcept[] = [
  {
    id: "MUESTRA-15551",
    topic_id: 'T2',
    article: "Estatuto de Autonomía de Extremadura, art. 4.2 (BOE-A-2011-1638, texto consolidado, act. 21/10/2026)",
    text: "¿Cuál de estas afirmaciones sobre el escudo y el himno es correcta según el art. 4.2 EAEXT? Se regulan por ley de la Asamblea aprobada por dos tercios de los diputados.",
    explanation: "Pregunta publicada y revisada del tema 2. Fuente: Estatuto de Autonomía de Extremadura, art. 4.2 (BOE-A-2011-1638, texto consolidado, act. 21/10/2026).",
    difficulty: 'media',
    confusion_risk: 'medio',
    type: 'dato literal'
  },
  {
    id: "MUESTRA-15127",
    topic_id: 'T3',
    article: "Ley 7/1985, Reguladora de las Bases del Régimen Local, art. 33.2 (BOE-A-1985-5392, texto consolidado, act. 05/10/2026)",
    text: "¿Cuál de estas atribuciones corresponde en todo caso al Pleno según el art. 33.2 LBRL? La organización de la Diputación y la aprobación de sus ordenanzas.",
    explanation: "Pregunta publicada y revisada del tema 3. Fuente: Ley 7/1985, Reguladora de las Bases del Régimen Local, art. 33.2 (BOE-A-1985-5392, texto consolidado, act. 05/10/2026).",
    difficulty: 'media',
    confusion_risk: 'medio',
    type: 'dato literal'
  },
  {
    id: "MUESTRA-14521",
    topic_id: 'T6',
    article: "Ley 31/1995 de Prevención de Riesgos Laborales, art. 29.1 (BOE-A-1995-24292, texto consolidado, act. 23/10/2026)",
    text: "Según el art. 29.1 de la Ley 31/1995, el trabajador vela por la seguridad de los demás a causa de: Sus actos y omisiones en el trabajo.",
    explanation: "Pregunta publicada y revisada del tema 6. Fuente: Ley 31/1995 de Prevención de Riesgos Laborales, art. 29.1 (BOE-A-1995-24292, texto consolidado, act. 23/10/2026).",
    difficulty: 'media',
    confusion_risk: 'medio',
    type: 'dato literal'
  },
  {
    id: "MUESTRA-15280",
    topic_id: 'T7',
    article: "Ley 8/2011 de Igualdad y contra la Violencia de Género en Extremadura, art. 83.5 (BOE-A-2011-6651, texto consolidado, act. 19/12/2025)",
    text: "Según el art. 83.5 de la Ley 8/2011, ¿para qué se limita el cómputo a los ingresos personales de la mujer solicitante? Para determinar los requisitos de necesidad económica",
    explanation: "Pregunta publicada y revisada del tema 7. Fuente: Ley 8/2011 de Igualdad y contra la Violencia de Género en Extremadura, art. 83.5 (BOE-A-2011-6651, texto consolidado, act. 19/12/2025).",
    difficulty: 'media',
    confusion_risk: 'medio',
    type: 'dato literal'
  },
  {
    id: "MUESTRA-16313",
    topic_id: 'T21',
    article: "Manual básico de rescate en accidentes de tráfico de la DGT, pág. 120 (DGT-APRAT, 2019, NIPO 128-19-003-4)",
    text: "Según el manual de rescate en accidentes de tráfico de la DGT, ¿cuáles son los apoyos de la maniobra de Rautek? Facial, biaxilar y antebraquial",
    explanation: "Pregunta publicada y revisada del tema 21. Fuente: Manual básico de rescate en accidentes de tráfico de la DGT, pág. 120 (DGT-APRAT, 2019, NIPO 128-19-003-4).",
    difficulty: 'media',
    confusion_risk: 'medio',
    type: 'dato literal'
  },
  {
    id: "MUESTRA-16460",
    topic_id: 'T23',
    article: "Directriz Básica de Planificación de Protección Civil ante el riesgo de inundaciones, anexo I, «Daño» (BOE n.º 102, de 27/04/2026)",
    text: "Según la Directriz Básica de inundaciones (BOE n.º 102, de 27/04/2026), el daño que define puede ser resultado de las inundaciones de forma: Directo o indirecto",
    explanation: "Pregunta publicada y revisada del tema 23. Fuente: Directriz Básica de Planificación de Protección Civil ante el riesgo de inundaciones, anexo I, «Daño» (BOE n.º 102, de 27/04/2026).",
    difficulty: 'media',
    confusion_risk: 'medio',
    type: 'dato literal'
  },
  {
    id: "MUESTRA-16023",
    topic_id: 'T26',
    article: "Guías INSARAG 2020, Manual B: Operaciones, apdo. 2.1 (OCHA/INSARAG, versión en español)",
    text: "Según las Guías INSARAG (Manual B), la fase de preparación se define como: El período de respuesta entre desastres",
    explanation: "Pregunta publicada y revisada del tema 26. Fuente: Guías INSARAG 2020, Manual B: Operaciones, apdo. 2.1 (OCHA/INSARAG, versión en español).",
    difficulty: 'media',
    confusion_risk: 'medio',
    type: 'dato literal'
  },
  {
    id: "MUESTRA-16901",
    topic_id: 'T30',
    article: "RADIOCAEX, apdo. 4.3.4 (Decreto 200/2019, de 22 de octubre, DOE n.º 247, de 26/12/2019)",
    text: "Según el RADIOCAEX, en la situación 2 se prevé que los riesgos pueden afectar a las personas: Tanto en el interior como en el exterior de la instalación",
    explanation: "Pregunta publicada y revisada del tema 30. Fuente: RADIOCAEX, apdo. 4.3.4 (Decreto 200/2019, de 22 de octubre, DOE n.º 247, de 26/12/2019).",
    difficulty: 'media',
    confusion_risk: 'medio',
    type: 'dato literal'
  },
  {
    id: "MUESTRA-16715",
    topic_id: 'T30',
    article: "TRANSCAEX, apdo. 4.3.2 (Decreto 189/2019, de 15 de octubre, DOE n.º 247, de 26/12/2019)",
    text: "Según el TRANSCAEX, en las situaciones 1 y 2, el Delegado del Gobierno forma parte del Comité de Dirección: Cuando así lo estime la Dirección del Plan",
    explanation: "Pregunta publicada y revisada del tema 30. Fuente: TRANSCAEX, apdo. 4.3.2 (Decreto 189/2019, de 15 de octubre, DOE n.º 247, de 26/12/2019).",
    difficulty: 'media',
    confusion_risk: 'medio',
    type: 'dato literal'
  },
  {
    id: "MUESTRA-14899",
    topic_id: 'T31',
    article: "Real Decreto 1215/1997 sobre equipos de trabajo, art. 4.4 (BOE-A-1997-17824, texto consolidado, act. 18/12/2025)",
    text: "¿Qué debe acompañar a un equipo de trabajo que se emplea fuera de la empresa según el art. 4.4? Una prueba material de que se realizó la última comprobación.",
    explanation: "Pregunta publicada y revisada del tema 31. Fuente: Real Decreto 1215/1997 sobre equipos de trabajo, art. 4.4 (BOE-A-1997-17824, texto consolidado, act. 18/12/2025).",
    difficulty: 'media',
    confusion_risk: 'medio',
    type: 'dato literal'
  },
  {
    id: "MUESTRA-14801",
    topic_id: 'T33',
    article: "Real Decreto 513/2017, RIPCI, art. 1.1 (BOE-A-2017-6606, texto consolidado, act. 19/12/2025)",
    text: "Según el art. 1.1 del RIPCI, los equipos, sistemas y componentes que regula conforman las instalaciones de protección: Activa contra incendios.",
    explanation: "Pregunta publicada y revisada del tema 33. Fuente: Real Decreto 513/2017, RIPCI, art. 1.1 (BOE-A-2017-6606, texto consolidado, act. 19/12/2025).",
    difficulty: 'media',
    confusion_risk: 'medio',
    type: 'dato literal'
  },
  {
    id: "MUESTRA-15061",
    topic_id: 'T34',
    article: "Real Decreto 164/2025, RSCIEI, art. 15.2 (BOE-A-2025-7190, texto consolidado, act. 20/12/2025)",
    text: "¿A quién remite el organismo de control el certificado de calificación negativa según el art. 15.2 del RSCIEI? Al órgano competente de la comunidad autónoma, para su conocimiento y efectos.",
    explanation: "Pregunta publicada y revisada del tema 34. Fuente: Real Decreto 164/2025, RSCIEI, art. 15.2 (BOE-A-2025-7190, texto consolidado, act. 20/12/2025).",
    difficulty: 'media',
    confusion_risk: 'medio',
    type: 'dato literal'
  },
  {
    id: "MUESTRA-10736",
    topic_id: 'T36',
    article: "INE, cifras oficiales de población de los municipios, tabla 2859 «Badajoz: población por municipios», 1 de enero de 2025",
    text: "¿Qué grupo reúne a los cinco municipios de la provincia de Badajoz con más de 20.000 habitantes (1 de enero de 2025)? Badajoz, Mérida, Don Benito, Almendralejo y Villanueva de la Serena",
    explanation: "Pregunta publicada y revisada del tema 36. Fuente: INE, cifras oficiales de población de los municipios, tabla 2859 «Badajoz: población por municipios», 1 de enero de 2025.",
    difficulty: 'media',
    confusion_risk: 'medio',
    type: 'dato literal'
  },
  {
    id: "MUESTRA-10740",
    topic_id: 'T36',
    article: "INE, cifras oficiales de población de los municipios, tabla 2859 «Badajoz: población por municipios», 1 de enero de 2025",
    text: "¿Qué población oficial tenía Mérida a 1 de enero de 2025? 60.225 habitantes",
    explanation: "Pregunta publicada y revisada del tema 36. Fuente: INE, cifras oficiales de población de los municipios, tabla 2859 «Badajoz: población por municipios», 1 de enero de 2025.",
    difficulty: 'media',
    confusion_risk: 'medio',
    type: 'dato literal'
  },
  {
    id: "MUESTRA-10944",
    topic_id: 'T39',
    article: "Protocolo de movilización ante siniestros del CPEI de Badajoz, apdo. 5.2 (BOP Badajoz n.º 224, 24/11/2025)",
    text: "¿Qué estados de los recursos debe comunicar el MRI al operador de la CECOB? Salida del parque, llegada al siniestro, finalización del siniestro y regreso al parque",
    explanation: "Pregunta publicada y revisada del tema 39. Fuente: Protocolo de movilización ante siniestros del CPEI de Badajoz, apdo. 5.2 (BOP Badajoz n.º 224, 24/11/2025).",
    difficulty: 'media',
    confusion_risk: 'medio',
    type: 'dato literal'
  },
  {
    id: "MUESTRA-11357",
    topic_id: 'T39',
    article: "Protocolo de movilización ante siniestros del CPEI de Badajoz, anexo VII, apdo. 3.3, p. 28 (BOP Badajoz n.º 224, 24/11/2025)",
    text: "Según las normas de radiocomunicación del Protocolo de Movilización del CPEI Badajoz, ¿en qué plazo máximo debe realizarse la evaluación del siniestro desde la llegada del MRI o de la persona en la que delegue? En un plazo no superior a 5 minutos",
    explanation: "Pregunta publicada y revisada del tema 39. Fuente: Protocolo de movilización ante siniestros del CPEI de Badajoz, anexo VII, apdo. 3.3, p. 28 (BOP Badajoz n.º 224, 24/11/2025).",
    difficulty: 'media',
    confusion_risk: 'medio',
    type: 'dato literal'
  }
];

export const MUESTRA_SIMULACRO_EXTRA: Question[] = [
  // Tema 2 · pregunta publicada 15551
  {
    id: "Q-MUESTRA-15551",
    microconcept_id: "MUESTRA-15551",
    level: 'N2',
    type: 'test_literal',
    question: "¿Cuál de estas afirmaciones sobre el escudo y el himno es correcta según el art. 4.2 EAEXT?",
    options: ["Se regulan por ley de la Asamblea aprobada por mayoría simple de la Cámara.", "Se regulan por ley de la Asamblea aprobada por dos tercios de los diputados.", "Se regulan por decreto del Presidente previa deliberación de la Junta."],
    correct_answer: "Se regulan por ley de la Asamblea aprobada por dos tercios de los diputados.",
    explanation: "Art. 4.2: ley de la Asamblea con dos tercios, no decreto ni mayoría simple.",
    fuente: "Estatuto de Autonomía de Extremadura, art. 4.2 (BOE-A-2011-1638, texto consolidado, act. 21/10/2026)",
    cita: "El escudo y el himno de Extremadura se regularán por ley de la Asamblea aprobada por mayoría de dos tercios de los diputados",
    tema: { numero: 2, titulo: "El Estatuto de Autonomía de Extremadura" }
  },
  // Tema 3 · pregunta publicada 15127
  {
    id: "Q-MUESTRA-15127",
    microconcept_id: "MUESTRA-15127",
    level: 'N2',
    type: 'test_literal',
    question: "¿Cuál de estas atribuciones corresponde en todo caso al Pleno según el art. 33.2 LBRL?",
    options: ["La organización de la Diputación y la aprobación de sus ordenanzas.", "La jefatura superior de todo el personal de la Corporación.", "La convocatoria y presidencia de las sesiones de la Junta de Gobierno."],
    correct_answer: "La organización de la Diputación y la aprobación de sus ordenanzas.",
    explanation: "Art. 33.2.a) y b): organización y ordenanzas son del Pleno; jefatura de personal y convocatoria, del Presidente.",
    fuente: "Ley 7/1985, Reguladora de las Bases del Régimen Local, art. 33.2 (BOE-A-1985-5392, texto consolidado, act. 05/10/2026)",
    cita: "La aprobación de las ordenanzas",
    tema: { numero: 3, titulo: "LBRL: la Provincia (organización y competencias)" }
  },
  // Tema 6 · pregunta publicada 14521
  {
    id: "Q-MUESTRA-14521",
    microconcept_id: "MUESTRA-14521",
    level: 'N2',
    type: 'test_literal',
    question: "Según el art. 29.1 de la Ley 31/1995, el trabajador vela por la seguridad de los demás a causa de:",
    options: ["Sus antecedentes profesionales.", "Las decisiones del comité de empresa.", "Sus actos y omisiones en el trabajo."],
    correct_answer: "Sus actos y omisiones en el trabajo.",
    explanation: "Art. 29.1: «a causa de sus actos y omisiones en el trabajo».",
    fuente: "Ley 31/1995 de Prevención de Riesgos Laborales, art. 29.1 (BOE-A-1995-24292, texto consolidado, act. 23/10/2026)",
    cita: "Corresponde a cada trabajador velar, según sus posibilidades y mediante el cumplimiento de las medidas de prevención que en cada caso sean adoptadas, por su propia seguridad y salud en el trabajo",
    tema: { numero: 6, titulo: "Ley 31/1995 de Prevención de Riesgos Laborales" }
  },
  // Tema 7 · pregunta publicada 15280
  {
    id: "Q-MUESTRA-15280",
    microconcept_id: "MUESTRA-15280",
    level: 'N2',
    type: 'test_literal',
    question: "Según el art. 83.5 de la Ley 8/2011, ¿para qué se limita el cómputo a los ingresos personales de la mujer solicitante?",
    options: ["Para calcular el importe de la asistencia jurídica gratuita", "Para determinar los requisitos de necesidad económica", "Para fijar la cuantía de las pensiones alimenticias"],
    correct_answer: "Para determinar los requisitos de necesidad económica",
    explanation: "Art. 83.5: se aplica para determinar los requisitos de necesidad económica.",
    fuente: "Ley 8/2011 de Igualdad y contra la Violencia de Género en Extremadura, art. 83.5 (BOE-A-2011-6651, texto consolidado, act. 19/12/2025)",
    cita: "sólo se tendrán en cuenta las rentas o ingresos personales de que disponga la mujer solicitante",
    tema: { numero: 7, titulo: "Ley 8/2011 de Igualdad y contra la violencia de género en Extremadura" }
  },
  // Tema 21 · pregunta publicada 16313
  {
    id: "Q-MUESTRA-16313",
    microconcept_id: "MUESTRA-16313",
    level: 'N2',
    type: 'test_literal',
    question: "Según el manual de rescate en accidentes de tráfico de la DGT, ¿cuáles son los apoyos de la maniobra de Rautek?",
    options: ["Facial, biaxilar y antebraquial", "Cervical, lumbar y pélvico", "Axilar, pélvico y de tobillos"],
    correct_answer: "Facial, biaxilar y antebraquial",
    explanation: "Manual DGT-APRAT, pág. 120: «La maniobra de Rautek consta de tres apoyos. Facial, biaxilar y antebraquial».",
    fuente: "Manual básico de rescate en accidentes de tráfico de la DGT, pág. 120 (DGT-APRAT, 2019, NIPO 128-19-003-4)",
    cita: "La maniobra de Rautek consta de tres apoyos. Facial, biaxilar y antebraquial.",
    tema: { numero: 21, titulo: "Rescate en accidentes de tráfico" }
  },
  // Tema 23 · pregunta publicada 16460
  {
    id: "Q-MUESTRA-16460",
    microconcept_id: "MUESTRA-16460",
    level: 'N2',
    type: 'test_literal',
    question: "Según la Directriz Básica de inundaciones (BOE n.º 102, de 27/04/2026), el daño que define puede ser resultado de las inundaciones de forma:",
    options: ["Solo directo", "Solo si hay víctimas mortales", "Directo o indirecto"],
    correct_answer: "Directo o indirecto",
    explanation: "Directriz Básica de inundaciones, anexo I, «Daño»: «Daño: La pérdida de vidas humanas, las lesiones corporales, los perjuicios materiales y el deterioro grave del medio ambiente, como resultado directo o indirecto de inundaciones».",
    fuente: "Directriz Básica de Planificación de Protección Civil ante el riesgo de inundaciones, anexo I, «Daño» (BOE n.º 102, de 27/04/2026)",
    cita: "Daño: La pérdida de vidas humanas, las lesiones corporales, los perjuicios materiales y el deterioro grave del medio ambiente, como resultado directo o indirecto de inundaciones.",
    tema: { numero: 23, titulo: "Directriz Básica de Protección Civil ante el riesgo de inundaciones" }
  },
  // Tema 26 · pregunta publicada 16023
  {
    id: "Q-MUESTRA-16023",
    microconcept_id: "MUESTRA-16023",
    level: 'N2',
    type: 'test_literal',
    question: "Según las Guías INSARAG (Manual B), la fase de preparación se define como:",
    options: ["El período inmediato tras la presentación de un desastre", "El período inmediatamente después del regreso al país de origen", "El período de respuesta entre desastres"],
    correct_answer: "El período de respuesta entre desastres",
    explanation: "Apdo. 2.1: «La fase de preparación es el período de respuesta entre desastres».",
    fuente: "Guías INSARAG 2020, Manual B: Operaciones, apdo. 2.1 (OCHA/INSARAG, versión en español)",
    cita: "La fase de preparación es el período de respuesta entre desastres.",
    tema: { numero: 26, titulo: "Guías INSARAG: operaciones USAR" }
  },
  // Tema 30 · pregunta publicada 16901
  {
    id: "Q-MUESTRA-16901",
    microconcept_id: "MUESTRA-16901",
    level: 'N2',
    type: 'test_literal',
    question: "Según el RADIOCAEX, en la situación 2 se prevé que los riesgos pueden afectar a las personas:",
    options: ["Solo a las personas que integran los grupos de acción", "Solo en el interior de la instalación radiactiva afectada", "Tanto en el interior como en el exterior de la instalación"],
    correct_answer: "Tanto en el interior como en el exterior de la instalación",
    explanation: "Apdo. 4.3.4: «se prevea que los riesgos pueden afectar a las personas tanto en el interior como en el exterior de la instalación».",
    fuente: "RADIOCAEX, apdo. 4.3.4 (Decreto 200/2019, de 22 de octubre, DOE n.º 247, de 26/12/2019)",
    cita: "Situación de emergencia en la que se prevea que los riesgos pueden afectar a las personas tanto en el interior como en el exterior de la instalación",
    tema: { numero: 30, titulo: "Planes de protección civil de Extremadura" }
  },
  // Tema 30 · pregunta publicada 16715
  {
    id: "Q-MUESTRA-16715",
    microconcept_id: "MUESTRA-16715",
    level: 'N2',
    type: 'test_literal',
    question: "Según el TRANSCAEX, en las situaciones 1 y 2, el Delegado del Gobierno forma parte del Comité de Dirección:",
    options: ["Nunca, hasta que se haya declarado la situación 3 de interés nacional", "Cuando lo solicite el Alcalde del municipio en el que se produce el accidente", "Cuando así lo estime la Dirección del Plan"],
    correct_answer: "Cuando así lo estime la Dirección del Plan",
    explanation: "Apdo. 4.3.2: «cuando así lo estime la Dirección del Plan, en situación 1 y 2».",
    fuente: "TRANSCAEX, apdo. 4.3.2 (Decreto 189/2019, de 15 de octubre, DOE n.º 247, de 26/12/2019)",
    cita: "cuando así lo estime la Dirección del Plan, en situación 1 y 2 y siempre, en situación 3",
    tema: { numero: 30, titulo: "Planes de protección civil de Extremadura" }
  },
  // Tema 31 · pregunta publicada 14899
  {
    id: "Q-MUESTRA-14899",
    microconcept_id: "MUESTRA-14899",
    level: 'N2',
    type: 'test_literal',
    question: "¿Qué debe acompañar a un equipo de trabajo que se emplea fuera de la empresa según el art. 4.4?",
    options: ["Un certificado del fabricante sobre su fecha de fabricación.", "Una prueba material de que se realizó la última comprobación.", "Una copia de todos los resultados de las comprobaciones desde su instalación."],
    correct_answer: "Una prueba material de que se realizó la última comprobación.",
    explanation: "Art. 4.4 párr. 2: basta la prueba de la última comprobación, no todo el historial.",
    fuente: "Real Decreto 1215/1997 sobre equipos de trabajo, art. 4.4 (BOE-A-1997-17824, texto consolidado, act. 18/12/2025)",
    cita: "Cuando los equipos de trabajo se empleen fuera de la empresa, deberán ir acompañados de una prueba material de la realización de la última comprobación",
    tema: { numero: 31, titulo: "RD 1215/1997 sobre equipos de trabajo" }
  },
  // Tema 33 · pregunta publicada 14801
  {
    id: "Q-MUESTRA-14801",
    microconcept_id: "MUESTRA-14801",
    level: 'N2',
    type: 'test_literal',
    question: "Según el art. 1.1 del RIPCI, los equipos, sistemas y componentes que regula conforman las instalaciones de protección:",
    options: ["Activa contra incendios.", "Pasiva contra incendios.", "Estructural frente al fuego."],
    correct_answer: "Activa contra incendios.",
    explanation: "Art. 1.1: instalaciones de protección activa contra incendios.",
    fuente: "Real Decreto 513/2017, RIPCI, art. 1.1 (BOE-A-2017-6606, texto consolidado, act. 19/12/2025)",
    cita: "la determinación de las condiciones y los requisitos exigibles al diseño, instalación/aplicación, mantenimiento e inspección de los equipos, sistemas y componentes que conforman las instalaciones de protección activa contra incendios",
    tema: { numero: 33, titulo: "Reglamento de instalaciones de protección contra incendios (RIPCI)" }
  },
  // Tema 34 · pregunta publicada 15061
  {
    id: "Q-MUESTRA-15061",
    microconcept_id: "MUESTRA-15061",
    level: 'N2',
    type: 'test_literal',
    question: "¿A quién remite el organismo de control el certificado de calificación negativa según el art. 15.2 del RSCIEI?",
    options: ["Al órgano competente de la comunidad autónoma, para su conocimiento y efectos.", "Al Ministerio de Industria y Turismo, para su archivo y custodia.", "A la Conferencia Sectorial de Industria y PYME, para su valoración."],
    correct_answer: "Al órgano competente de la comunidad autónoma, para su conocimiento y efectos.",
    explanation: "Art. 15.2: el destinatario es el órgano competente de la comunidad autónoma o de Ceuta y Melilla.",
    fuente: "Real Decreto 164/2025, RSCIEI, art. 15.2 (BOE-A-2025-7190, texto consolidado, act. 20/12/2025)",
    cita: "el organismo de control emitirá un certificado de inspección con calificación negativa",
    tema: { numero: 34, titulo: "Reglamento de seguridad contra incendios en establecimientos industriales (RSCIEI)" }
  },
  // Tema 36 · pregunta publicada 10736
  {
    id: "Q-MUESTRA-10736",
    microconcept_id: "MUESTRA-10736",
    level: 'N2',
    type: 'test_literal',
    question: "¿Qué grupo reúne a los cinco municipios de la provincia de Badajoz con más de 20.000 habitantes (1 de enero de 2025)?",
    options: ["Badajoz, Mérida, Don Benito, Almendralejo y Villanueva de la Serena", "Badajoz, Mérida, Don Benito, Almendralejo y Zafra", "Badajoz, Mérida, Almendralejo, Villanueva de la Serena y Montijo"],
    correct_answer: "Badajoz, Mérida, Don Benito, Almendralejo y Villanueva de la Serena",
    explanation: "Los únicos municipios de más de 20.000 habitantes son Badajoz, Mérida, Don Benito, Almendralejo y Villanueva de la Serena. Zafra (16.735) y Montijo (15.198) están en el tramo de 5.001 a 20.000.",
    fuente: "INE, cifras oficiales de población de los municipios, tabla 2859 «Badajoz: población por municipios», 1 de enero de 2025",
    cita: "Badajoz 150.209; Mérida 60.225; Don Benito 37.986; Almendralejo 34.587; Villanueva de la Serena 25.773",
    tema: { numero: 36, titulo: "La provincia de Badajoz: territorio y población" }
  },
  // Tema 36 · pregunta publicada 10740
  {
    id: "Q-MUESTRA-10740",
    microconcept_id: "MUESTRA-10740",
    level: 'N2',
    type: 'test_literal',
    question: "¿Qué población oficial tenía Mérida a 1 de enero de 2025?",
    options: ["60.225 habitantes", "37.986 habitantes", "34.587 habitantes"],
    correct_answer: "60.225 habitantes",
    explanation: "Mérida tenía 60.225 habitantes. Las otras cifras corresponden a Don Benito (37.986) y Almendralejo (34.587).",
    fuente: "INE, cifras oficiales de población de los municipios, tabla 2859 «Badajoz: población por municipios», 1 de enero de 2025",
    cita: "Mérida — Total 2025: 60.225 (unidades: personas)",
    tema: { numero: 36, titulo: "La provincia de Badajoz: territorio y población" }
  },
  // Tema 39 · pregunta publicada 10944
  {
    id: "Q-MUESTRA-10944",
    microconcept_id: "MUESTRA-10944",
    level: 'N2',
    type: 'test_literal',
    question: "¿Qué estados de los recursos debe comunicar el MRI al operador de la CECOB?",
    options: ["Solo la llegada al siniestro y la finalización", "Activación, evaluación inicial y desmovilización", "Salida del parque, llegada al siniestro, finalización del siniestro y regreso al parque"],
    correct_answer: "Salida del parque, llegada al siniestro, finalización del siniestro y regreso al parque",
    explanation: "El MRI informa al operador de la CECOB de los estados de los recursos: salida del parque, llegada al siniestro, finalización del siniestro y regreso al parque.",
    fuente: "Protocolo de movilización ante siniestros del CPEI de Badajoz, apdo. 5.2 (BOP Badajoz n.º 224, 24/11/2025)",
    cita: "Estados en que se encuentran los recursos: salida del parque, llegada al siniestro, finalización del siniestro y regreso al parque.",
    tema: { numero: 39, titulo: "Protocolo de movilización CPEI + SOS operativo + SOS personal" }
  },
  // Tema 39 · pregunta publicada 11357
  {
    id: "Q-MUESTRA-11357",
    microconcept_id: "MUESTRA-11357",
    level: 'N2',
    type: 'test_literal',
    question: "Según las normas de radiocomunicación del Protocolo de Movilización del CPEI Badajoz, ¿en qué plazo máximo debe realizarse la evaluación del siniestro desde la llegada del MRI o de la persona en la que delegue?",
    options: ["En un plazo no superior a 5 minutos", "En un plazo no superior a 10 minutos", "En un plazo no superior a 15 minutos"],
    correct_answer: "En un plazo no superior a 5 minutos",
    explanation: "La evaluación del siniestro se realiza en un plazo no superior a 5 minutos desde su llegada, por parte del MRI o persona en la que delegue.",
    fuente: "Protocolo de movilización ante siniestros del CPEI de Badajoz, anexo VII, apdo. 3.3, p. 28 (BOP Badajoz n.º 224, 24/11/2025)",
    cita: "Evaluación del siniestro en un plazo no superior a 5 minutos desde su llegada por parte del MRI o persona en la que delegue.",
    tema: { numero: 39, titulo: "Protocolo de movilización CPEI + SOS operativo + SOS personal" }
  }
];
