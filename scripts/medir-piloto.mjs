// #79. Uso local sin dependencias. Nunca subir observaciones al repositorio ni a CI.
// node scripts/medir-piloto.mjs --test
// node scripts/medir-piloto.mjs --plantilla > /ruta/privada/piloto.json
// node scripts/medir-piloto.mjs < /ruta/privada/piloto.json
// Una fila por plaza. iniciado = primera sesión de estudio. finalizo = completó y guardó
// la primera tanda. d1/d7 = actividad de estudio en el día natural +1/+7 (Madrid).
// true o false solo tras observación. null si falta evidencia o la ventana sigue abierta.
// incidencias = número confirmado desde el acceso hasta D7, incluso si falla el inicio. satisfaccion = respuesta 1-5.
// Antes de la tanda y en D7 aplicar formas distintas A/B, mismo tiempo y puntuación.
// Alternar AB/BA por plaza. Antes de declarar formasRevisadas exigir cotejo humano
// por epígrafe, fuente vigente, dificultad y tipo de tarea, sin repetir preguntas.
// exposicion = true si durante la práctica se mostró algún ítem de evaluación o su solución.
// false solo con evidencia de aislamiento de ambas formas. null si no se puede comprobar.
// Estudiar el mismo concepto en una ficha distinta no constituye exposición al ítem.
// pre y post son aciertos sobre el mismo total. Nunca usar autoevaluaciones de fichas.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

function plantilla() {
  return {
    formasRevisadas: false, total: null,
    plazas: Array.from({ length: 10 }, (_, i) => ({
      plaza: i + 1, iniciado: null, finalizo: null, d1: null, d7: null,
      incidencias: null, satisfaccion: null, orden: i % 2 ? 'BA' : 'AB', pre: null, post: null, exposicion: null,
    })),
  };
}
function exigir(ok, campo) {
  if (!ok) throw new Error('Revisar ' + campo);
}
function estructura(obj, modelo) {
  exigir(obj && typeof obj === 'object' && !Array.isArray(obj) &&
    Object.keys(obj).sort().join('|') === Object.keys(modelo).sort().join('|') &&
    Object.keys(modelo).every(k => Object.hasOwn(obj, k)), 'campos de plantilla');
}
const entero = (n, min, max) => Number.isSafeInteger(n) && n >= min && n <= max;
const media = xs => xs.length ? Number((xs.reduce((a,b) => a+b, 0) / xs.length).toFixed(2)) : null;
function resumen(datos) {
  const modelo = plantilla();
  estructura(datos, modelo);
  const { plazas, total, formasRevisadas } = datos;
  exigir(typeof formasRevisadas === 'boolean' && (total === null ? !formasRevisadas : entero(total, 1, 10000)), 'formas y total');
  exigir(Array.isArray(plazas) && plazas.length === 10, 'diez plazas');
  const ids = new Set();
  for (const p of plazas) {
    // Una plantilla anterior carece de evidencia de aislamiento.
    if (p && typeof p === 'object' && !Object.hasOwn(p, 'exposicion')) p.exposicion = null;
    estructura(p, modelo.plazas[0]);
    exigir(entero(p.plaza, 1, 10) && !ids.has(p.plaza), 'plaza duplicada o fuera de rango');
    ids.add(p.plaza);
    const fila = 'plaza ' + p.plaza;
    exigir(p.orden === modelo.plazas[p.plaza - 1].orden, fila + ' orden');
    for (const k of ['iniciado','finalizo','d1','d7','exposicion']) exigir([null,true,false].includes(p[k]), fila + ' ' + k);
    if (p.iniciado !== true) exigir(['finalizo','d1','d7','post','satisfaccion','exposicion'].every(k => p[k] === null), fila + ' sin inicio');
    exigir(p.incidencias === null || entero(p.incidencias, 0, 100000), fila + ' incidencias');
    exigir(p.satisfaccion === null || entero(p.satisfaccion, 1, 5), fila + ' satisfacción');
    for (const k of ['pre','post']) exigir(p[k] === null || (total !== null && entero(p[k], 0, total)), fila + ' ' + k);
  }
  const activos = plazas.filter(p => p.iniciado);
  const contar = (k, grupo = activos) => ({
    si: grupo.filter(p => p[k] === true).length,
    no: grupo.filter(p => p[k] === false).length,
    pendientes: grupo.filter(p => p[k] === null).length,
  });
  const inc = plazas.filter(p => p.incidencias !== null);
  const sat = activos.flatMap(p => p.satisfaccion === null ? [] : [p.satisfaccion]);
  const pares = activos.filter(p => p.pre !== null && p.post !== null);
  const aislados = pares.filter(p => p.exposicion === false);
  function cambio(grupo) {
    return { n: grupo.length, puntosPorcentuales: media(grupo.map(p => 100 * (p.post - p.pre) / total)) };
  }
  return {
    inicio: contar('iniciado', plazas), finalizacion: contar('finalizo'), d1: contar('d1'), d7: contar('d7'),
    incidencias: { n: inc.length, totalObservado: inc.length ? inc.reduce((a,p) => a + p.incidencias, 0) : null },
    satisfaccion: { n: sat.length, mediaSobre5: media(sat) },
    paresCompletos: pares.length, sinPar: activos.length - pares.length,
    exposicionEnPares: contar('exposicion', pares),
    cambioDescriptivo: formasRevisadas && aislados.length > 0 ? {
      conjunto: cambio(aislados), AB: cambio(aislados.filter(p => p.orden === 'AB')), BA: cambio(aislados.filter(p => p.orden === 'BA')),
    } : null,
  };
}
function pruebas() {
  const d = plantilla();
  const vacio = resumen(d);
  assert.equal(vacio.inicio.pendientes, 10);
  assert.equal(vacio.incidencias.totalObservado, null);
  assert.equal(vacio.satisfaccion.mediaSobre5, null);
  d.total = 10;
  Object.assign(d.plazas[0], { iniciado:true, finalizo:true, d1:false, d7:true, pre:0, post:5, incidencias:0, satisfaccion:4 });
  Object.assign(d.plazas[1], { iniciado:true, finalizo:false, d1:true, d7:false, pre:9, post:7, incidencias:2 });
  Object.assign(d.plazas[2], { iniciado:true, pre:10 });
  assert.equal(resumen(d).cambioDescriptivo, null);
  d.formasRevisadas = true;
  assert.equal(resumen(d).cambioDescriptivo, null);
  const anterior = structuredClone(d);
  for (const p of anterior.plazas) delete p.exposicion;
  assert.equal(resumen(anterior).cambioDescriptivo, null);
  d.plazas[0].exposicion = true;
  d.plazas[1].exposicion = false;
  const mixto = resumen(d);
  assert.equal(mixto.paresCompletos, 2);
  assert.deepEqual(mixto.exposicionEnPares, {si:1,no:1,pendientes:0});
  assert.equal(mixto.cambioDescriptivo.AB.n, 0);
  assert.deepEqual(mixto.cambioDescriptivo.conjunto, {n:1,puntosPorcentuales:-20});
  assert.equal(mixto.d7.si, 1);
  d.plazas[1].exposicion = true;
  assert.equal(resumen(d).cambioDescriptivo, null);
  d.plazas[0].exposicion = false;
  d.plazas[1].exposicion = false;
  const r = resumen(d);
  for (const k of ['finalizacion','d1','d7']) assert.deepEqual(r[k], {si:1,no:1,pendientes:1});
  assert.equal(r.sinPar, 1);
  assert.deepEqual(r.cambioDescriptivo.conjunto, {n:2,puntosPorcentuales:15});
  assert.equal(r.cambioDescriptivo.BA.puntosPorcentuales, -20);
  assert.deepEqual(r.incidencias, {n:2,totalObservado:2});
  assert.deepEqual(r.satisfaccion, {n:1,mediaSobre5:4});
  for (const caso of [{plaza:2},{orden:'BA'},{iniciado:false},{post:11},{pre:-1},{d7:0},{exposicion:'false'},{incidencias:-1},{satisfaccion:6},{nombre:''}]) {
    const copia = structuredClone(d);
    Object.assign(copia.plazas[0], caso);
    assert.throws(() => resumen(copia), /Revisar/);
  }
  Object.assign(d.plazas[3], { iniciado:false, pre:4, incidencias:1 });
  assert.equal(resumen(d).incidencias.totalObservado, 3);
  assert.equal(resumen(d).sinPar, 1);
  assert.equal(resumen(d).inicio.no, 1);
  console.log('OK datos ficticios, ausencias, ventanas abiertas, pares, exposición, orden y validaciones');
}
try {
  const modo = process.argv[2];
  if (modo === '--test') pruebas();
  else if (modo === '--plantilla') console.log(JSON.stringify(plantilla(), null, 2));
  else if (!modo) console.log(JSON.stringify(resumen(JSON.parse(readFileSync(0,'utf8'))), null, 2));
  else throw new Error('Revisar argumentos');
} catch (error) {
  console.error(error.message?.startsWith('Revisar ') ? error.message : 'Entrada no válida');
  process.exitCode = 1;
}
