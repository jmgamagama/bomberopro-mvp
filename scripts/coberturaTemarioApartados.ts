/**
 * Apartados de cada epígrafe del anexo I del BOP de Badajoz n.º 135/2026 y reglas para asignarles fichas.
 * Lo usa scripts/cobertura-temario.ts (informe docs/COBERTURA_TEMARIO_BOP135_*.md). No es material de estudio.
 *
 * - `texto`: trozo LITERAL del epígrafe (el script comprueba que aparece en EPIGRAFES_BOP_135_2026).
 * - `kw`: expresiones regulares sobre texto normalizado (minúsculas y sin tildes) de la ficha.
 * - `art`: rangos de artículos de la norma del tema (se leen de «Artículo N» / «art. N» en localización o pregunta).
 * - `etiqueta`: solo en T31, T34 y T35, cuyo epígrafe es una norma o una red completa: se reparte por su estructura (articulado y anexos).
 * - `loc`: expresión regular sobre la localización (p. ej. «SI 4», «anexo II»); pesa más que las palabras clave.
 * - `id`: expresión regular sobre el id de la ficha (temas 38-40). Con `kw`, el id filtra y las palabras deciden: solo se usa
 *   en el protocolo de movilización y radiocomunicaciones del T39, que es público (BOP n.º 224/2025). El texto de las fichas
 *   internas (T38, SOS del T39, T40) no se analiza ni se cita.
 */
export interface ApartadoDef {
  texto: string;
  /** Nombre del apartado en el informe cuando el epígrafe es una norma o red entera (T31, T34, T35): su división oficial. */
  etiqueta?: string;
  kw?: readonly string[];
  art?: readonly (readonly [number, number])[];
  /** Expresión regular sobre la localización de la ficha (sección, anexo): la señal más fiable, pesa más. */
  loc?: string;
  id?: string;
}

const T31 = 'Real Decreto 1215/1997, de 18 de julio, por el que se establecen las disposiciones mínimas de seguridad y salud para la utilización por los trabajadores de los equipos de trabajo';
const T35 = 'Red de carreteras de la región de Extremadura (carreteras de la provincia de Badajoz).';
const T34 = 'Real Decreto 164/2025, de 4 de marzo, por el que se aprueba el Reglamento de seguridad contra incendios en los establecimientos industriales';

const a = (texto: string, kw: readonly string[] = [], extra: Omit<ApartadoDef, 'texto' | 'kw'> = {}): ApartadoDef => ({ texto, kw, ...extra });

export const APARTADOS: Readonly<Record<number, readonly ApartadoDef[]>> = {
  1: [
    a('Título Preliminar', ['titulo preliminar'], { art: [[1, 9]] }),
    a('de los españoles y los extranjeros', ['espanoles y extranjeros', 'nacionalidad', 'extranjer', 'extradicion', 'asilo'], { art: [[11, 13]] }),
    a('derechos y libertades', ['derechos y libertades'], { art: [[10, 10], [14, 38]] }),
    a('De los principios rectores de la política social y económica', ['principios rectores'], { art: [[39, 52]] }),
    a('De las garantías de las libertades y derechos fundamentales', ['garantias', 'defensor del pueblo', 'recurso de amparo'], { art: [[53, 54]] }),
    a('De la suspensión de los derechos y libertades', ['suspension'], { art: [[55, 55]] }),
  ],
  2: [
    a('Disposiciones generales', ['disposiciones generales', 'capitalidad', 'bandera', 'simbolos'], { art: [[1, 5]] }),
    a('Derechos, deberes y principios rectores', ['derechos, deberes', 'principios rectores'], { art: [[6, 7]] }),
    a('Las competencias de la Comunidad Autónoma de Extremadura', ['competencia'], { art: [[8, 14]] }),
    a('Las instituciones de Extremadura', ['asamblea', 'presidente', 'junta de extremadura', 'instituciones', 'consejo consultivo', 'consejo de cuentas', 'personero'], { art: [[15, 48]] }),
  ],
  3: [
    a('La Provincia: Organización', ['organizacion', 'pleno', 'presidente', 'vicepresidente', 'junta de gobierno', 'provincia: (concepto|fines|gobierno)', 'delegacion'], { art: [[31, 35]] }),
    a('Competencias', ['competencias', 'plan provincial', 'cooperacion'], { art: [[36, 38]] }),
  ],
  4: [
    a('Áreas', ['\\barea']),
    a('Servicios', ['\\bservicio']),
    a('Patronatos', ['patronato']),
    a('Organismos Autónomos', ['organismos? autonomo']),
    a('Consorcios', ['consorcio']),
  ],
  5: [
    a('El organigrama del CPEI de Badajoz', ['organigrama', 'jefatura', 'estructura organica']),
    a('El Reglamento de Régimen Interno del CPEI de Badajoz', ['reglamento de regimen interno', '\\brri\\b']),
  ],
  6: [
    a('Objeto, ámbito de aplicación y definiciones', ['objeto', 'ambito de aplicacion', 'definiciones'], { art: [[1, 4]] }),
    a('Política en materia de prevención de riesgos para proteger la seguridad y salud en el trabajo', ['politica', 'cnsst', 'comision nacional', 'insht', 'insst'], { art: [[5, 13]] }),
    a('Derechos y obligaciones', ['derecho', 'obligaci', 'riesgo grave e inminente', 'vigilancia de la salud', 'formacion', 'principios de la accion preventiva'], { art: [[14, 29]] }),
    a('Servicios de Prevención', ['servicios? de prevencion'], { art: [[30, 32]] }),
  ],
  7: [
    a('Disposiciones generales', ['disposiciones generales']),
    a('Integración de la perspectiva de Género en las Políticas Públicas', ['perspectiva de genero', 'politicas publicas', 'transversal']),
    a('Derechos de las mujeres en situaciones de violencia de género a la atención integral y efectiva', ['violencia de genero', 'atencion integral', 'victima']),
  ],
  8: [
    a('Teoría del fuego', ['teoria del fuego', 'que es la combustion', 'definicion de (fuego|combustion)']),
    a('Condiciones para que se produzca y se propague un fuego', ['propag', 'conduccion', 'conveccion', 'radiacion']),
    a('Elementos del fuego', ['triangulo', 'tetraedro', 'comburente', 'energia de activacion', 'reaccion en cadena']),
    a('Tipos de combustión', ['combustion (lenta|rapida|viva|espontanea|incandescente|latente|completa|incompleta|sin llama|con llama)', 'deflagracion', 'detonacion', 'autocombustion']),
    a('Combustibles', ['combustibles? (solido|liquido|gaseoso)', 'pirolisis', 'poder calorifico', 'carga de fuego']),
    a('Velocidad de propagación', ['velocidad de (propagacion|combustion)']),
    a('Límites de inflamabilidad', ['limites? (inferior |superior )?de (inflamabilidad|explosividad)', '\\b(lii|lsi|lie|lse)\\b']),
    a('Rango de inflamabilidad', ['rango', 'intervalo de (inflamabilidad|explosividad)']),
    a('Punto de inflamación', ['punto de (inflamacion|ignicion|autoignicion)', 'temperatura de (inflamacion|ignicion|autoignicion)']),
    a('Clasificación de los fuegos según su naturaleza, la del combustible, velocidad de propagación, dimensiones, forma y lugar de desarrollo', ['clases? de fuego', 'fuegos? de clase', 'clasificacion de los fuegos', 'une-en 2\\b']),
    a('Explosiones', ['explosi', 'bleve']),
  ],
  9: [
    a('concepto de fluido, densidad, caudal, presión estática y presión dinámica', ['fluido', 'densidad', 'caudal', 'presion (estatica|dinamica)', 'unidades']),
    a('Hidrostática', ['hidrostatic', 'pascal']),
    a('Hidrodinámica', ['hidrodinamic']),
    a('Ecuación de continuidad', ['continuidad']),
    a('Ecuación de Bernoulli', ['bernoulli']),
    a('Ecuación de descarga', ['descarga']),
    a('Instalaciones hidráulicas de extinción con agua', ['instalaciones? hidraulicas? de extincion', 'bie', 'hidrante', 'columna seca', 'rociador']),
    a('Pérdidas de carga', ['perdidas? de carga', 'rozamiento']),
    a('Características de las bombas centrífugas', ['bombas? centrifuga', 'cavitacion', 'npsh', 'rodete', 'cebado']),
    a('Curva característica de una bomba', ['curva caracteristica']),
    a('Punto de funcionamiento de una instalación', ['punto de funcionamiento', 'regulacion del punto']),
    a('Acoplamiento de bombas', ['acoplamiento', 'en serie', 'en paralelo']),
    a('Instalaciones y sus características', ['suministro de agua', 'abastecimiento', 'aljibe', 'deposito']),
  ],
  10: [
    a('El agua', ['\\bel agua\\b', 'propiedades del agua']),
    a('Características térmicas del agua', ['calor (especifico|latente)', 'vaporizacion', 'termica']),
    a('Procedimientos de actuación con agua', ['chorro', 'pulveriz', 'niebla', 'ataque (directo|indirecto|combinado)']),
    a('Potencia del fuego y potencia extintora del agua', ['potencia (del fuego|extintora)']),
    a('Sistema de abastecimiento de agua', ['abastecimiento']),
    a('Hidrantes, columnas secas, bocas de incendios equipadas', ['hidrante', 'columnas? secas?', '\\bbie\\b', 'bocas? de incendio']),
    a('Tipos y sistemas de acoplamiento de mangueras', ['manguera', 'racor', 'barcelona', 'storz']),
    a('Tipos y principio de funcionamiento de lanzas', ['lanza']),
    a('Accesorios para los medios de extinción', ['bifurcacion', 'reduccion', 'hidroeyector', 'columna de aspiracion', 'accesorio']),
    a('Monitor', ['monitor']),
  ],
  11: [
    a('Instalaciones de extinción con espuma', ['instalaciones? (fijas? )?de (extincion con )?espuma']),
    a('Características de las espumas', ['coeficiente de expansion', 'expansion', 'tiempo de drenaje', 'caracteristicas de las espumas']),
    a('Clases de espumógenos', ['afff', 'fluoroprote', 'proteinic', 'sintetic', 'ar-afff', 'clases de espumogeno']),
    a('Espumógeno, espumante y espuma', ['espumogeno', 'espumante']),
    a('Proporcionadores y dosificadores de espuma: características técnicas', ['proporcionador', 'dosificador', 'premezcla', 'venturi', 'inductor']),
    a('Lanzas de espuma', ['lanzas? de espuma', 'generador de espuma']),
    a('Instalaciones básicas de espumas', ['instalacion basica']),
    a('Cálculo de presiones', ['calculo de presion']),
    a('Cálculo del consumo de espumógeno', ['consumo de espumogeno', 'reserva de espumogeno']),
    a('Tasas y tiempo de aplicación de espumas', ['tasa de aplicacion', 'tiempo de aplicacion', 'caudal de aplicacion']),
    a('Otras sustancias que modifican las propiedades del agua', ['agua mojada', 'humectante', 'agua viscosa', 'retardante', 'aditivo']),
  ],
  12: [
    a('Mecanismos de extinción', ['mecanismos? de extincion', 'sofoca', 'enfriamiento', 'dilucion', 'inhibicion', 'eliminacion del combustible', 'desalimentacion']),
    a('Agentes Extintores', ['agentes? extintor', 'polvo', 'co2', 'dioxido de carbono', 'halon', 'espuma']),
    a('Extintores portátiles norma UNE-EN 3-7', ['extintor(es)? portatil', 'une-en 3']),
    a('Clasificación, generalidades, cargas nominales', ['clasificacion', 'eficacia', 'cargas? nominal']),
    a('Identificación de los extintores', ['identificacion', 'marcado', 'etiqueta', 'color']),
    a('Emplazamiento y distribución', ['emplazamiento', 'distribucion', 'recorrido', 'altura']),
    a('Extintores móviles', ['extintor(es)? movil', 'sobre ruedas', 'carro']),
    a('Norma UNE-EN 1866-1', ['1866']),
    a('Cargas nominales, tiempo de utilización', ['tiempo de (funcionamiento|descarga|utilizacion)']),
  ],
  13: [
    a('Equipos de protección individual para bomberos: normativa, características, recomendaciones de uso y mantenimiento', ['normativa', 'obligaciones', 'reglamento', 'real decreto', 'bombero', 'uso y mantenimiento']),
    a('Clasificación de los equipos de protección individual', ['categoria (i|ii|iii)\\b', 'clasificacion']),
    a('Equipos de protección respiratoria (EPR)', ['proteccion respiratoria', '\\bepr\\b', 'filtro', 'mascara', 'mascarilla']),
    a('Normas básicas de actuación con los Equipos de Respiración Autónoma', ['respiracion autonoma', 'equipos? aislantes?', 'autonomo', 'aire comprimido', 'botella']),
    a('Consejos de uso, mantenimiento y conservación de los EPR', ['conservacion', 'seleccion y uso', 'almacenamiento']),
  ],
  14: [
    a('Normativa de aplicación y terminología general', ['une-en 1846', 'terminologia', 'normativa']),
    a('Clasificación y características de los vehículos contra incendios y salvamentos', ['clasificacion', 'autobomba', 'autoescala', 'brazo articulado', '\\b(bul|bup|brp|bfp|bnp|aea|abp)\\b', 'vehiculos? contra incendios']),
    a('Vehículos de servicio del CPEI-Badajoz', ['cpei']),
    a('Instalaciones propias, equipamiento, herramientas y accesorios de vehículos contra incendios y salvamento', ['equipamiento', 'herramienta', 'accesorio', 'cisterna', 'bomba']),
    a('Seguridad y prestaciones', ['prestaciones', 'estabilidad', 'seguridad del vehiculo']),
    a('Requisitos comunes en los vehículos contra incendios y de servicios auxiliares', ['requisitos comunes', 'servicios auxiliares']),
  ],
  15: [
    a('Escalera manual y telescópica', ['escalera']),
    a('Detector de gas', ['detector', 'explosimetro', 'deteccion de gas']),
    a('cámara térmica', ['camara termica', 'termografic']),
    a('material USAR', ['\\busar\\b', 'geofono', 'camara de busqueda']),
    a('Equipos de iluminación: linterna, mástil telescópico, globo de iluminación', ['ilumina', 'linterna', 'mastil', 'globo']),
    a('Material para achiques: Motobomba, turbobomba, electrobomba', ['achique', 'motobomba', 'turbobomba', 'electrobomba']),
    a('Equipos tapafugas', ['tapafugas', 'obturad', 'cojin de obturacion']),
    a('Material destinado a apeos y desescombros', ['oxicorte', 'motosierra', 'sierra', 'amoladora', 'puntal', 'taladro', 'percutor', 'cojin', 'maquinas? y herramientas portatiles', 'herramientas? portatil']),
    a('Equipo generador eléctrico', ['generador']),
    a('Material de aislamiento eléctrico', ['aislamiento electrico', 'aislante', 'pertiga', 'banqueta']),
    a('Material de arrastre: Cabrestante, tráctel, eslinga', ['cabrestante', 'tractel', 'trácte?l', 'eslinga', 'accesorios de elevacion', 'grillete', 'gancho']),
  ],
  16: [
    a('Material de comunicaciones: walkie, emisora, tablet, móvil rugerizado', ['walkie', 'emisora', 'tablet', 'rugerizado', 'terminal portatil']),
    a('Fundamentos de las comunicaciones', ['fundamentos', 'frecuencia', 'onda', 'modulacion', 'propagacion', 'banda']),
    a('Tipos de redes y equipos de comunicación', ['\\bred(es)?\\b', 'tetra', 'repetidor', 'estacion', 'servicios? de radiocomunicacion']),
    a('Modalidades de comunicación', ['modalidades', 'simplex', 'duplex', 'explotacion']),
    a('Recomendaciones y normas para el uso de las transmisiones', ['prioridad', 'mayday', 'socorro', 'procedimiento radiotelefonico', 'disciplina']),
    a('El Código ICAO', ['icao', 'oaci', 'deletreo', 'alfabeto', 'codigo q', '\\bq[a-z]{2}\\b', '^[a-z]$']),
    a('Características de las comunicaciones en las actuaciones de bomberos', ['bomberos', 'intervencion', 'siniestro']),
  ],
  17: [
    a('Socorrismo: Definición', ['socorrismo', 'socorrista']),
    a('Normas generales de actuación ante un accidente', ['\\bpas\\b', 'proteger', 'alertar', '112']),
    a('Anatomía y fisiología humana: Sistemas respiratorios, cardiocirculatorio y locomotor', ['anatomi', 'fisiolog', 'corazon', 'pulmon', 'sistema (respiratorio|cardiocirculatorio|locomotor)']),
    a('Soporte vital básico', ['soporte vital', '\\bsvb\\b', 'desa\\b', 'desfibril']),
    a('Atención inicial', ['atencion inicial', 'valoracion primaria']),
    a('Reanimación cardio pulmonar', ['\\brcp\\b', 'reanimacion', 'compresiones', 'parada cardi']),
    a('Heridas y hemorragias: clasificación y comportamiento', ['herida', 'hemorragia', 'torniquete']),
    a('Quemaduras: clasificación, manejo y complicaciones', ['quemadura']),
    a('Fracturas y luxaciones: clasificación, manejo', ['fractura', 'luxacion']),
    a('Traumatismo craneal, traumatismo de columna, politraumatizado', ['traumatismo', 'politrauma', 'craneal', 'columna']),
    a('Atención inicial ante emergencias neurológicas, psiquiátricas-gestacionales y cuidados al neonato', ['neurolog', 'ictus', 'convulsi', 'psiquiatr', 'gestac', 'parto', 'neonato']),
  ],
  18: [
    a('Inicio, desarrollo y propagación de un incendio', ['desarrollo del incendio', 'propagacion', 'flashover', 'backdraft', 'combustion subita', 'fase de (crecimiento|desarrollo|decaimiento)']),
    a('Riesgos para las personas y riesgos para las edificaciones debido a incendios en el interior de edificaciones', ['riesgo', 'humo', 'toxic', 'colapso']),
    a('Incendios en vivienda, edificios de gran altura, aparcamientos subterráneos', ['vivienda', 'gran altura', 'aparcamiento']),
    a('Estrategia, táctica y operativa en la extinción de incendios estructurales', ['estrategia', 'tactica', 'operativa', 'ataque']),
    a('Precauciones y medidas a adoptar como criterios generales en la extinción y ventilación de incendios', ['precaucion', 'criterios generales']),
    a('La ventilación de humos y gases', ['ventilacion', 'control de humo', 'evacuacion de humo']),
    a('Técnicas de ventilación', ['ventilacion (natural|forzada|horizontal|vertical|por presion)', 'presion positiva', '\\bvpp\\b']),
  ],
  19: [
    a('Características y tipología de incendios industriales', ['incendios? industrial', 'establecimiento industrial', 'tipologia']),
    a('Riesgos en los diferentes sectores de la madera, papel, fibras y productos textiles, industria química, líquidos inflamables, plásticos y gomas, metal congelados y similares, alimentación y otros', ['madera', 'papel', 'textil', 'quimic', 'liquidos? inflamable', 'plastico', 'goma', 'metal', 'alimenta']),
    a('Estrategia, táctica y operativa en la extinción de incendios industriales', ['estrategia', 'tactica', 'operativa']),
  ],
  20: [
    a('Comportamiento del incendio forestal', ['comportamiento', 'propagacion', 'topografia', 'viento', 'modelo de combustible']),
    a('Seguridad y prevención de riesgos en incendios forestales', ['seguridad', 'prevencion de riesgos', 'ocela', 'laces']),
    a('Autoprotección', ['autoproteccion', 'zona segura', 'refugio']),
    a('Extinción, operaciones, métodos y formas de realizar el combate de incendios forestales', ['ataque (directo|indirecto)', 'contrafuego', 'cortafuego', 'linea de defensa', 'combate']),
    a('Estrategia, táctica y operativa en la extinción de incendios forestales', ['estrategia', 'tactica']),
    a('Vehículos autobomba y tendidos de mangueras', ['autobomba', 'tendido', 'manguera']),
    a('Herramientas manuales habituales en incendios forestales', ['batefuego', 'pulaski', 'mcleod', 'azada', 'rastrillo', 'herramientas? manual']),
  ],
  21: [
    a('Equipos y herramientas de excarcelación', ['separador', 'cizalla', 'cilindro', 'herramientas? hidraulica', 'expansor', 'equipo de excarcelacion']),
    a('Actuación del bombero en el lugar del accidente: medidas de seguridad, acceso a las víctimas y extracción', ['\\bpas\\b', 'reconocimiento', 'zonific', 'emplazamiento', 'estabiliz', 'acceso', 'atrapamiento', 'respuesta inicial', 'control de riesgos']),
    a('Técnicas de excarcelación', ['tecnicas? de (corte|excarcelacion)', 'creacion de espacio', 'tercera puerta', 'apertura de puerta']),
    a('Tácticas según la situación del vehículo: extracción lateral, por el techo y por la parte trasera', ['techo', 'lateral', 'trasera', 'porton', 'salpicadero', 'plan(es)? de extraccion']),
    a('Primeros auxilios en el rescate de accidentes de tráfico', ['primeros auxilios', 'collarin', 'inmoviliz', 'herido']),
    a('Vehículos especiales, eléctricos, de hidrógeno, híbridos y otros', ['electric', 'hibrid', 'hidrogeno', '\\bglp\\b', '\\bgnc\\b', 'alto voltaje', 'nuevas tecnologias', 'vehiculos? a gas']),
  ],
  22: [
    a('normativa y marco legal de trabajos en altura', ['rd 1215', 'anexo ii', 'andamio', 'escaleras? de mano', 'disposiciones generales', 'normativa', 'marco legal']),
    a('Material de rescate en altura', ['arnes', 'mosqueton', 'descensor', 'bloqueador', 'cuerda', 'sistemas? anticaida']),
    a('dinámica de la progresión', ['progresion', 'ascenso', 'descenso', 'posicionamiento']),
    a('instalación de Sistemas de Anclajes de Seguridad SAS', ['anclaje', '\\bsas\\b', 'reunion']),
    a('nudos', ['nudo']),
    a('Conceptos físicos de las poleas: polea fija y polea móvil', ['polea', 'polipasto', 'desmultiplic']),
    a('Líneas de vida', ['lineas? de vida']),
    a('El factor de caída', ['factor de caida', 'fuerza de (choque|impacto)', 'caida libre', 'distancia libre', 'tirante de aire']),
    a('Mantenimiento y caducidad de materiales', ['caducidad', 'vida util', 'mantenimiento', 'revision periodica']),
  ],
  23: [
    a('Definición de crecida y los factores del proceso, daños, áreas inundables', ['crecida', 'avenida', '(zona|area)s? inundable', 'periodo de retorno', 'dominio publico hidraulico', 'cauce']),
    a('Catálogo de riesgos de la actividad y factores que influyen en la inundación', ['catalogo', 'factores', 'peligrosidad', 'evaluacion (y gestion )?del riesgo', 'tipos de inundacion']),
    a('Características de las inundaciones y medidas de mitigación', ['mitigacion', 'directriz', 'fases y situaciones', 'situacion (0|1|2|3)', 'prealerta', 'plan']),
    a('Técnicas de rescate en aguas superficiales: configuración y conocimiento de los ríos', ['aguas (superficiales|bravas|rapidas)', 'rebufo', 'remolino', 'contracorriente', 'rescate']),
    a('Material de rescate en el medio acuático', ['chaleco', 'bolsa de lanzamiento', 'traje seco', 'neopreno']),
    a('Principios y técnicas del rescate: fases del salvamento, comunicaciones y señales', ['fases del (salvamento|rescate)', 'senales', 'silbato']),
    a('Primeros auxilios en ahogados', ['ahog', 'inmersion']),
  ],
  24: [
    a('enjambre de abejas', ['abeja', 'apis']),
    a('enjambrazón', ['enjambrazon']),
    a('enjambres establecidos', ['establecid', 'colmena', 'panal']),
    a('la avispa velutina (vespa velutina)', ['velutina', 'avispa asiatica']),
    a('Herramientas para el manejo de enjambres', ['herramienta', 'ahumador', 'aspirador', 'trampa']),
    a('Equipos de protección individual y desarrollo de la intervención', ['proteccion individual', '\\bepi\\b', 'traje', 'intervencion', 'medidas de lucha']),
    a('Marco legal', ['real decreto', 'rd 630', 'catalogo', 'especies? exotica', 'invasora', 'ley 42/2007']),
  ],
  25: [
    a('Mercancías peligrosas. Conceptos', ['conceptos', 'definicion', 'mercancia peligrosa']),
    a('Normativa y clasificación según ADR', ['clase \\d', 'clases', 'adr', 'clasificacion', 'tunel']),
    a('Identificación y partes de los depósitos y cisternas que transportan Mercancías Peligrosas', ['cisterna', 'deposito', 'contenedor', 'valvula']),
    a('Código de identificación de riesgos', ['panel naranja', 'numero de (peligro|identificacion)', 'codigo de (peligro|identificacion)', 'numero onu']),
    a('Etiquetas de peligro', ['etiqueta', 'placa']),
    a('Normas de actuación y medidas a adoptar en caso de siniestro', ['actuacion', 'accidente', 'siniestro', 'instrucciones escritas', 'emergencia']),
    a('Explosiones físicas, bleve y boilover', ['bleve', 'boilover', 'boil over', 'explosion fisica', 'slopover']),
  ],
  26: [
    a('Guías de INSARAG Volumen II: Preparación y Respuesta. Manual B: Operaciones', ['insarag', 'marcaje', 'senalizacion', 'coordinacion', 'sectoriz', 'roles', 'niveles asr', '\\basr\\b', 'triage']),
    a('Maniobras de salvamento en estructuras colapsadas', ['colaps']),
    a('Fases de la intervención', ['ciclo de respuesta', 'fases?', 'movilizacion', 'desmovilizacion']),
    a('Técnicas de salvamento', ['tecnicas? de (salvamento|rescate)', 'apuntal', 'penetracion', 'levantamiento']),
    a('Desescarcelación', ['desescarcel', 'liberacion de victima']),
    a('Evacuación y traslado', ['evacuacion', 'traslado', 'camilla']),
    a('Maniobras de salvamento vertical', ['salvamento vertical', 'izado']),
    a('Técnicas de evacuación vertical', ['evacuacion vertical']),
  ],
  27: [
    a('Conceptos generales sobre edificios y construcciones', ['terminologia', 'edificio', 'construccion']),
    a('Elementos estructurales y no estructurales de un edificio', ['pilar', 'viga', 'forjado', 'muro', 'cimentacion', 'elementos? estructural', 'tabique', 'cerramiento', 'cubierta']),
    a('Cargas que soportan', ['carga', 'acciones', 'clasificacion de las acciones', 'sobrecarga', 'peso propio', 'estados? limite', 'situaciones de dimensionado']),
    a('Tipología de estructuras', ['tipologia', 'portico', 'muros de carga']),
    a('Elementos de compartimentación y de comunicación vertical', ['compartiment', 'sector de incendio', 'escalera', 'ascensor', 'vestibulo']),
    a('Respuesta al fuego de los diferentes elementos estructurales y no estructurales', ['resistencia al fuego', 'reaccion al fuego', '\\b(r|ei|rei) ?\\d']),
    a('Materiales de construcción: Pétreos, metálicos y orgánicos (madera)', ['petreo', 'hormigon', 'ladrillo', 'piedra', 'acero', 'metalic', 'madera']),
    a('Tipos de construcción', ['tipos de construccion', 'sistema constructivo']),
    a('Apeos, apuntalamientos y entibaciones', ['apeo', 'apuntal', 'entibac', 'codal']),
    a('Patología de la edificación', ['patologia', 'grieta', 'fisura', 'lesion', 'humedad', 'corrosion', 'asiento']),
    a('Causas, tipos de patologías y patologías debidas a causas constructivas y al fuego', ['causas de', 'patologias? debidas']),
    a('Precauciones y normas generales para disponer un apeo de urgencia', ['apeo de urgencia', 'apeos? provisional']),
  ],
  28: [
    a('Electricidad: definiciones', ['definiciones', 'electricidad']),
    a('Intensidad', ['intensidad', 'amperio']),
    a('Diferencia de potencial', ['diferencia de potencial', 'tension', 'voltio']),
    a('Resistencia y conductividad eléctrica', ['resistencia', 'conductiv', 'ohmio']),
    a('Centrales de generación, líneas de transporte y distribución en alta tensión, subestaciones, líneas de distribución en media tensión, centros de transformación, redes de distribución en baja tensión y acometidas, instalaciones de enlace', ['central', 'alta tension', 'subestacion', 'media tension', 'centros? de transformacion', 'baja tension', 'acometida', 'instalacion(es)? de enlace', 'redes', 'lineas']),
    a('Equipo de protección personal, material de aislamiento y detección, distancias de seguridad en función de la tensión, agentes extintores', ['guantes', 'pertiga', 'banqueta', 'detector de (ausencia de )?tension', 'distancias? de seguridad', 'aislante', 'agentes? extintor', 'equipos? de proteccion']),
    a('Técnicas y procedimientos de actuación en intervenciones con riesgo eléctrico', ['procedimiento', 'cinco reglas', '5 reglas', 'riesgo electrico', 'actuacion', 'contactos? (directos?|indirectos?)', 'efectos de la corriente', 'puesta a tierra']),
  ],
  29: [
    a('Objetivo del plan', ['objetivo', 'objeto']),
    a('Alcance del plan', ['alcance', 'ambito']),
    a('Estructura del plan', ['estructura del plan', 'direccion', 'coordinacion', 'cecopi', 'comite asesor', 'gabinete']),
    a('Estructura operativa', ['estructura operativa', 'grupos? de accion', 'grupo de (intervencion|seguridad|sanitario|logistico|apoyo)', 'pma', 'puesto de mando']),
    a('Operatividad', ['operatividad', 'fases?', 'situacion', 'activacion', 'nivel']),
  ],
  30: [
    a('INUNCAEX', ['inuncaex', 'inundacion']),
    a('TRANSCAEX', ['transcaex', 'mercancias peligrosas']),
    a('RADIOCAEX', ['radiocaex', 'radiologic', 'radiactiv']),
    a('PLASISMEX', ['plasismex', 'sismic', 'terremoto']),
  ],
  31: [
    a(T31, ['objeto', 'definiciones', 'obligaciones', 'comprobacion', 'formacion', 'consulta', 'entrada en vigor', 'guia tecnica', 'disposicion final'], { art: [[1, 6]], etiqueta: 'Articulado (arts. 1-6 y disposiciones)' }),
    a(T31, ['anexo i\\b', 'anexo i:', 'equipos? moviles', 'organos de accionamiento', 'resguardo', 'puesta en marcha', 'parada'], { loc: 'anexo i\\b', etiqueta: 'Anexo I: requisitos de los equipos' }),
    a(T31, ['anexo ii', 'escaleras? de mano', 'andamio', 'cuerdas', 'trabajos en altura', 'elevacion de cargas'], { loc: 'anexo ii\\b', etiqueta: 'Anexo II: utilización de los equipos' }),
  ],
  32: [
    a('objeto y ámbito de aplicación', ['objeto', 'ambito']),
    a('Exigencias básicas de seguridad en caso de incendio', ['exigencias? basicas? si\\b', 'exigencias basicas de seguridad en caso de incendio'], { loc: 'si ?[1236]\\b' }),
    a('Exigencia básica SI 4: instalaciones de protección contra incendios', ['si ?4\\b', 'instalaciones de proteccion contra incendios', 'extintor', '\\bbie\\b', 'columna seca', 'rociador', 'hidrante', 'deteccion'], { loc: '\\bsi ?4\\b' }),
    a('Exigencia básica SI 5: intervención de bomberos', ['si ?5\\b', 'intervencion de (los )?bomberos', 'aproximacion', 'entorno de los edificios', 'accesibilidad por fachada', 'espacio de maniobra'], { loc: '\\bsi ?5\\b' }),
    a('DB SUA: Seguridad de Utilización', ['\\bsua\\b', 'seguridad de utilizacion', 'accesibilidad']),
    a('DB SUA 4: Seguridad frente al riesgo causado por iluminación inadecuada', ['sua ?4\\b', 'iluminacion', 'alumbrado'], { loc: 'sua ?4\\b' }),
    a('DB SUA 7: Seguridad frente al riesgo causado por vehículos en movimiento', ['sua ?7\\b', 'vehiculos en movimiento'], { loc: 'sua ?7\\b' }),
  ],
  33: [
    a('objeto y ámbito de aplicación', ['objeto', 'ambito']),
    a('Sistemas de abastecimiento de agua contra incendios', ['abastecimiento']),
    a('hidrantes', ['hidrante']),
    a('bocas de incendio equipadas', ['\\bbie\\b', 'bocas? de incendio']),
    a('columnas secas', ['columnas? secas?']),
  ],
  34: [
    a(T34, ['objeto', 'ambito', 'definiciones', 'proyecto', 'puesta en servicio', 'inspeccion', 'cumplimiento', 'exigencias basicas', 'incendios? en establecimientos'], { etiqueta: 'Real decreto y articulado del reglamento' }),
    a(T34, ['anexo i\\b', 'anexo i:', 'caracterizacion', 'nivel de riesgo', 'carga de fuego'], { loc: 'anexo i\\b', etiqueta: 'Anexo I: caracterización de los establecimientos' }),
    a(T34, ['anexo ii', 'anexo iii', 'anexo iv', 'hidrante', 'deteccion', 'extintor', '\\bbie\\b', 'columna seca', 'evacuacion', 'aproximacion', 'control de humo', 'abastecimiento'], { loc: 'anexo (ii|iii|iv)\\b', etiqueta: 'Anexos II-IV: requisitos constructivos e instalaciones' }),
  ],
  35: [
    a(T35, ['\\bex-', 'red autonomica', 'catalogo', 'red (basica|intercomarcal|local)', 'conceptos rectores'], { etiqueta: 'Red autonómica de Extremadura (carreteras EX en la provincia)' }),
    a(T35, ['\\b(a|n|ap)-\\d', 'red de carreteras del estado', 'red estatal'], { etiqueta: 'Red del Estado en la provincia (A, N)' }),
    a(T35, ['\\bba-\\d', 'red provincial', 'carreteras provinciales'], { etiqueta: 'Red provincial de la Diputación de Badajoz (BA)' }),
  ],
  36: [
    a('El territorio de la provincia de Badajoz', ['marco', 'territorio', 'superficie', 'comarca']),
    a('Municipios: denominación, ubicación y límites administrativos', ['limites? administrativos?', 'limita con', 'linda', 'municipio']),
    a('Clasificación de los municipios por número de habitantes', ['habitantes', 'poblacion', 'padron']),
    a('Orografía e Hidrografía: picos principales, Sierra a la que pertenecen, ubicación y altitud de cada uno', ['pico', 'sierra', 'altitud', 'cerro', 'orografi']),
    a('Ríos y arroyos de cauce continuo: denominación, cuenca, ubicación y recorrido de estos', ['\\brio\\b', 'arroyo', 'cuenca', 'afluente', 'desemboca', 'guadiana', 'zujar', 'matachel', 'ardila']),
    a('Lagos, presas, embalses, humedales y lagunas: Denominación y ubicación', ['embalse', 'presa', 'laguna', 'humedal', '\\blago']),
  ],
  37: [a('Plan de prevención del CPEI-Badajoz', ['.'])],
  38: [
    a('ITF Horario de actividades', [], { id: '^CPEI-T38-HOR' }),
    a('ITF EPIs y Vestuario de permanencia', [], { id: '^CPEI-T38-VES' }),
    a('ITF Limpieza de EPIs en el parque', [], { id: '^CPEI-T38-LIM' }),
  ],
  39: [
    a('Protocolo de movilización del CPEI', [], { id: '^CPEI-T39-MOV' }),
    a('Protocolo de Radiocomunicaciones del CPEI-Badajoz', ['radio', 'indicativo', 'repetidor', 'cecob', '\\bcanal', 'icao'], { id: '^CPEI-T39-MOV' }),
    a('Manual software de navegación SOS. Profesional', [], { id: '^CPEI-T39-(SOP|SPE)' }),
  ],
  40: [
    a('Procedimiento de conducción del CPEI-Badajoz', [], { id: '^CPEI-T40-(PT01|S\\d)' }),
    a('Procedimiento de trabajo con amianto del CPEI-Badajoz', [], { id: '^CPEI-T40-PT03' }),
  ],
};
