// Migración 69: total de preguntas practicables por tema. Postgres en memoria (PGlite).
//   NODE_PATH=<dir con @electric-sql/pglite> node supabase/tests/total_preguntas_69.pglite.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
const { PGlite } = createRequire(import.meta.url)('@electric-sql/pglite');
const read = (f) => readFileSync(new URL(`../migrations/${f}`, import.meta.url), 'utf8');
const db = new PGlite();
await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin;
  create table topics (id int primary key, numero int, convocatoria_id int);
  create table questions (id int primary key, topic_id int, estado text, concept_id text);
  -- Doble del permiso real: los temas internos 38-40 solo con plan «pro».
  create function _puede_ver_pregunta(p_numero int, p_concept_id text) returns boolean language sql stable as
    $$ select p_numero not in (38,39,40) or p_concept_id = 'MOV' or current_setting('t.pro', true) = '1' $$;
  insert into topics values (1,1,1),(4,4,1),(39,39,1),(81,41,3);
  insert into questions values (1,1,'publicada','a'),(2,1,'publicada',null),(3,1,'borrador',null),
    (4,4,'publicada',null),(5,39,'publicada','MOV'),(6,39,'publicada','x'),(7,81,'publicada',null);`);
await db.exec(read('69_total_preguntas_por_tema.sql'));
const cuenta = async () => (await db.query('select get_topic_question_counts() j')).rows[0].j;
assert.deepEqual(await cuenta(), { 1: 2, 4: 1, 39: 1 }); // sin borradores, sin otra convocatoria, sin internas
await db.exec("set t.pro = '1'");
assert.deepEqual(await cuenta(), { 1: 2, 4: 1, 39: 2 });
await db.exec(read('69_total_preguntas_por_tema_down.sql'));
await assert.rejects(cuenta());
console.log('ok - 69: totales, permisos y marcha atrás');
