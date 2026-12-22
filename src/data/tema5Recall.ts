/** Tema 5 recall cards — fase 2: generadas SOLO desde el texto único del RRI (BOP de Badajoz nº 149, 06/08/2012, anuncio 5370/2012). Calidad: data/tema05/tema05_calidad.md. */

export type Tema5RecallCard = {
  id: string;
  orden: number;
  concepto: string;
  respuesta: string;
  fuente: string;
  localizacion: string;
  apartado: string;
};

export const TEMA5_RECALL_META = {
  "tema": 5,
  "title": "Tema 5 · Reglamento de Régimen Interno del CPEI de Badajoz",
  "count": 28,
  "source": "Fase 3 · Reglamento de Régimen Interno del CPEI, texto único vigente (BOP Badajoz nº 149, anuncio 5370/2012, 06/08/2012)"
} as const;

export const TEMA5_RECALL_CARDS: Tema5RecallCard[] = [
  {
    "id": "CPEI-T05-OF-706EE140",
    "orden": 10,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿qué carácter tiene el servicio del Consorcio?",
    "respuesta": "Un servicio de carácter público civil",
    "fuente": "RRI del CPEI, art. 1.1. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a1",
    "localizacion": "RRI del CPEI, art. 1.1",
    "apartado": "Disposiciones generales"
  },
  {
    "id": "CPEI-T05-OF-A725EE63",
    "orden": 20,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿cuál es la misión del Consorcio?",
    "respuesta": "El auxilio, rescate, salvamento y la protección contra incendios y demás peligros de accidentes que amenacen la seguridad de las personas y sus bienes",
    "fuente": "RRI del CPEI, art. 1.1. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a1",
    "localizacion": "RRI del CPEI, art. 1.1",
    "apartado": "Disposiciones generales"
  },
  {
    "id": "CPEI-T05-OF-022352B3",
    "orden": 30,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿a qué municipios se extiende la actuación del Consorcio?",
    "respuesta": "A aquellos municipios de la provincia de Badajoz que no se encuentren directamente obligados a la prestación de los servicios de protección civil, prevención y extinción de incendios",
    "fuente": "RRI del CPEI, art. 2.1. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a2",
    "localizacion": "RRI del CPEI, art. 2.1",
    "apartado": "Disposiciones generales"
  },
  {
    "id": "CPEI-T05-OF-428921B1",
    "orden": 40,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿cuándo pueden usarse los componentes del Consorcio para funciones no especificadas como poda de árboles o recogida de animales?",
    "respuesta": "En casos excepcionales y previa autorización de sus mandos naturales",
    "fuente": "RRI del CPEI, art. 4. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a4",
    "localizacion": "RRI del CPEI, art. 4",
    "apartado": "Disposiciones generales"
  },
  {
    "id": "CPEI-T05-OF-C647EFE3",
    "orden": 50,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿bajo qué autoridad actúa el Consorcio?",
    "respuesta": "Bajo la superior autoridad y dependencia directa del Presidente del Consorcio Provincial de Badajoz",
    "fuente": "RRI del CPEI, art. 5. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a5",
    "localizacion": "RRI del CPEI, art. 5",
    "apartado": "Disposiciones generales"
  },
  {
    "id": "CPEI-T05-OF-783277F5",
    "orden": 60,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿en qué escala, subescala y clase se integra el personal operativo?",
    "respuesta": "Escala de Administración Especial, subescala de Servicios Especiales, clase S.P.E.I.",
    "fuente": "RRI del CPEI, art. 6.2. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a6",
    "localizacion": "RRI del CPEI, art. 6.2",
    "apartado": "Personal y categorías"
  },
  {
    "id": "CPEI-T05-OF-4CA113DF",
    "orden": 70,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿cuáles son las categorías jerarquizadas del personal de la clase S.P.E.I.?",
    "respuesta": "Oficial. Suboficial. Sargento. Cabo. Conductor Mecánico Bombero",
    "fuente": "RRI del CPEI, art. 6.2. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a6",
    "localizacion": "RRI del CPEI, art. 6.2",
    "apartado": "Personal y categorías"
  },
  {
    "id": "CPEI-T05-OF-4B366A43",
    "orden": 80,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿qué personal se considera integrante de los servicios operativos aunque no figure en esas categorías?",
    "respuesta": "El personal que presta servicios como Oficial Emisorista o asimiliado",
    "fuente": "RRI del CPEI, art. 6.3. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a6",
    "localizacion": "RRI del CPEI, art. 6.3",
    "apartado": "Personal y categorías"
  },
  {
    "id": "CPEI-T05-OF-0DE76ED4",
    "orden": 90,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿cuánto dura el periodo de prácticas para el ingreso definitivo?",
    "respuesta": "Tres meses de duración",
    "fuente": "RRI del CPEI, art. 7.1. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a7",
    "localizacion": "RRI del CPEI, art. 7.1",
    "apartado": "Personal y categorías"
  },
  {
    "id": "CPEI-T05-OF-F1FE2097",
    "orden": 100,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿qué recibirán los efectivos de nuevo ingreso al inicio del período de prácticas?",
    "respuesta": "Un curso de formación de recepción obligatoria",
    "fuente": "RRI del CPEI, art. 7.1. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a7",
    "localizacion": "RRI del CPEI, art. 7.1",
    "apartado": "Personal y categorías"
  },
  {
    "id": "CPEI-T05-OF-BE97510E",
    "orden": 110,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿entre qué miembros se produce la promoción interna?",
    "respuesta": "Entre los miembros del Consorcio provincial que ocupen plaza del orden inmediato inferior",
    "fuente": "RRI del CPEI, art. 9. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a9",
    "localizacion": "RRI del CPEI, art. 9",
    "apartado": "Personal y categorías"
  },
  {
    "id": "CPEI-T05-OF-4224381F",
    "orden": 120,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿quién tiene consideración de superior jerárquico además del nombrado en propiedad?",
    "respuesta": "Quien accidentalmente desempeñe tal función",
    "fuente": "RRI del CPEI, art. 13.3. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a13",
    "localizacion": "RRI del CPEI, art. 13.3",
    "apartado": "Normas de servicio"
  },
  {
    "id": "CPEI-T05-OF-F30E7C9A",
    "orden": 130,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿qué obligación tiene el personal libre de guardia que sea localizado?",
    "respuesta": "Estará obligado a asistir a los siniestros para los que sea requerido o tenga conocimiento",
    "fuente": "RRI del CPEI, art. 13.4. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a13",
    "localizacion": "RRI del CPEI, art. 13.4",
    "apartado": "Normas de servicio"
  },
  {
    "id": "CPEI-T05-OF-F925F181",
    "orden": 140,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿cuántos asuntos ha de tratar cada comunicación oficial?",
    "respuesta": "Cada comunicación ha de tratar un solo asunto",
    "fuente": "RRI del CPEI, art. 20.a). BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a20",
    "localizacion": "RRI del CPEI, art. 20.a)",
    "apartado": "Normas de servicio"
  },
  {
    "id": "CPEI-T05-OF-95FD43CD",
    "orden": 150,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿en qué documento quedan reflejadas todas las salidas a siniestro?",
    "respuesta": "En el “parte de intervención”",
    "fuente": "RRI del CPEI, art. 22.3. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a22",
    "localizacion": "RRI del CPEI, art. 22.3",
    "apartado": "Normas de servicio"
  },
  {
    "id": "CPEI-T05-OF-CA50F14F",
    "orden": 160,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿cómo se define el parque de bomberos?",
    "respuesta": "El conjunto de servicios comunes que con autonomía funcional, cubre los riesgos de determinada área a nivel de primera intervención",
    "fuente": "RRI del CPEI, art. 25. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a25",
    "localizacion": "RRI del CPEI, art. 25",
    "apartado": "Parques de bomberos"
  },
  {
    "id": "CPEI-T05-OF-D90FAC00",
    "orden": 170,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿qué índice de riesgo tiene el Parque Central?",
    "respuesta": "Un índice de riesgo alto",
    "fuente": "RRI del CPEI, art. 25. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a25",
    "localizacion": "RRI del CPEI, art. 25",
    "apartado": "Parques de bomberos"
  },
  {
    "id": "CPEI-T05-OF-9D770298",
    "orden": 180,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿qué parques tienen la categoría de Parque Central?",
    "respuesta": "Los parques de Bomberos de Mérida y Don Benito-Villanueva de la Serena",
    "fuente": "RRI del CPEI, art. 25. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a25",
    "localizacion": "RRI del CPEI, art. 25",
    "apartado": "Parques de bomberos"
  },
  {
    "id": "CPEI-T05-OF-FB96497E",
    "orden": 190,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿qué parques tienen la categoría de Parque Local?",
    "respuesta": "Los parques de Bomberos de Azuaga, Fregenal de la Sierra y Hornachos",
    "fuente": "RRI del CPEI, art. 25. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a25",
    "localizacion": "RRI del CPEI, art. 25",
    "apartado": "Parques de bomberos"
  },
  {
    "id": "CPEI-T05-OF-833F5EC4",
    "orden": 200,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿de qué sector depende el Parque Local?",
    "respuesta": "Dependerá del sector de un Parque Comarcal",
    "fuente": "RRI del CPEI, art. 25. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a25",
    "localizacion": "RRI del CPEI, art. 25",
    "apartado": "Parques de bomberos"
  },
  {
    "id": "CPEI-T05-OF-DE06A62F",
    "orden": 210,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿cuántos parques de bomberos tiene la provincia de Badajoz según el reglamento?",
    "respuesta": "Los quince parques de Bomberos",
    "fuente": "RRI del CPEI, art. 25. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a25",
    "localizacion": "RRI del CPEI, art. 25",
    "apartado": "Parques de bomberos"
  },
  {
    "id": "CPEI-T05-OF-9E003B4A",
    "orden": 220,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿quién cubre las ausencias de los Jefes de Parque superiores a 10 días?",
    "respuesta": "El personal del parque que ostentara la más alta graduación",
    "fuente": "RRI del CPEI, art. 26.a). BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a26",
    "localizacion": "RRI del CPEI, art. 26.a)",
    "apartado": "Parques de bomberos"
  },
  {
    "id": "CPEI-T05-OF-0AC50611",
    "orden": 230,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿con qué antelación mínima debe confeccionar el Jefe de Parque los cuadrantes mensuales de servicio?",
    "respuesta": "Una antelación mínima de tres meses",
    "fuente": "RRI del CPEI, art. 29. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a29",
    "localizacion": "RRI del CPEI, art. 29",
    "apartado": "Parques de bomberos"
  },
  {
    "id": "CPEI-T05-OF-F46477F3",
    "orden": 240,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿con qué periodicidad se somete el personal del CPEI a revisión médica?",
    "respuesta": "Anualmente",
    "fuente": "RRI del CPEI, art. 31.1. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a31",
    "localizacion": "RRI del CPEI, art. 31.1",
    "apartado": "Deberes y régimen disciplinario"
  },
  {
    "id": "CPEI-T05-OF-A4D919C1",
    "orden": 250,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿bajo la supervisión de quién quedan los vehículos del Consorcio?",
    "respuesta": "De los mecánicos-conductores-bomberos y de sus superiores jerárquicos inmediatos",
    "fuente": "RRI del CPEI, art. 32. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a32",
    "localizacion": "RRI del CPEI, art. 32",
    "apartado": "Deberes y régimen disciplinario"
  },
  {
    "id": "CPEI-T05-OF-96EAE2F6",
    "orden": 260,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿qué señales deben hacer funcionar los vehículos del Consorcio cuando acuden a un siniestro?",
    "respuesta": "Las señales luminosas y acústicas",
    "fuente": "RRI del CPEI, art. 32. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a32",
    "localizacion": "RRI del CPEI, art. 32",
    "apartado": "Deberes y régimen disciplinario"
  },
  {
    "id": "CPEI-T05-OF-64C128B8",
    "orden": 270,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿cómo se califican las faltas del personal del CPEI?",
    "respuesta": "Como leves, graves o muy graves",
    "fuente": "RRI del CPEI, art. 35. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a35",
    "localizacion": "RRI del CPEI, art. 35",
    "apartado": "Deberes y régimen disciplinario"
  },
  {
    "id": "CPEI-T05-OF-EEFB075E",
    "orden": 280,
    "concepto": "Según el Reglamento de Régimen Interno del CPEI de Badajoz, ¿qué departamentos pondrá en funcionamiento el CPEI para la profesionalización?",
    "respuesta": "Los Departamentos de Prevención, Formación y Control de Siniestros",
    "fuente": "RRI del CPEI, art. 42. BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único): https://www.dip-badajoz.es/bop/ventana_anuncio.php?id_anuncio=70559&FechaSolicitada=2012-08-06#a42",
    "localizacion": "RRI del CPEI, art. 42",
    "apartado": "Deberes y régimen disciplinario"
  }
];
