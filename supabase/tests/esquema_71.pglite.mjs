// Migración 71: plantilla de bloque. Postgres en memoria (PGlite).
//   NODE_PATH=<dir con @electric-sql/pglite> node supabase/tests/esquema_71.pglite.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
const { PGlite } = createRequire(import.meta.url)('@electric-sql/pglite');
const read = (f) => readFileSync(new URL(`../migrations/${f}`, import.meta.url), 'utf8');
const db = new PGlite();
await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin;
  create schema auth; grant usage on schema auth to anon, authenticated;
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('t.uid', true), '')::uuid $$;
  create table topics (id int primary key, numero int, convocatoria_id int);
  create table concepts (id text primary key, topic_id int, documento text, respuesta text, cita text, fuente text, pagina int, estado text);
  create table user_concept_state (user_id uuid, concept_id text, stability float8, reps int, lapses int, last_review_at timestamptz, last_grade int, due_at timestamptz, verificar_pendiente boolean default false);
  create table questions (id int, concept_id text, estado text);
  create table question_reports (question_id int, user_id uuid, categoria text);
  create function concept_visible_state(s float8, reps int, lapses int, l timestamptz, g int, n timestamptz) returns text language sql immutable as
    $$ select case when s is null then 'por_aprender' when g = 1 then 'debil' else 'aprendiendo' end $$;
  create function _puede_ver_concepto(n int, d text) returns boolean language sql stable as
    $$ select n not in (38,39,40) or current_setting('t.pro', true) = '1' $$;
  insert into topics values (1,1,1),(40,40,1),(81,40,3);
  insert into concepts values ('a',40,'D1','r','c','f',1,'publicado'),('b',40,'D1','r','c','f',2,'publicado'),
    ('z',40,'D1','r','c','f',3,'borrador'),('n',40,'D1','r','c','f',4,'publicado'),('u',1,'CE','r','c','f',1,'publicado'),('x',81,'D1','r','c','f',1,'publicado');`);
await db.exec(read('70_esquema_por_conceptos.sql'));
const antes = (await db.query("select pg_get_functiondef('get_concept_esquema(integer)'::regprocedure) d")).rows[0].d;
await db.exec(read('71_plantilla_de_bloque.sql'));
await db.exec(`insert into concept_esquema (concept_id,bloque,bloque_orden,orden,imprescindible,linea,publicado) values
  ('b','Segundo',2,2,false,'la **b**',true),('a','Primero',1,1,true,'la **a**',true),('z','Primero',1,3,false,'la **z**',true),
  ('n','Primero',1,4,false,'la **n**',false),('u','Uno',1,1,true,'la **u**',true),('x','X',1,1,true,'la **x**',true);
  insert into user_concept_state values ('00000000-0000-0000-0000-000000000001','a',1,1,0,now(),1,now()+interval '10 min'),('00000000-0000-0000-0000-000000000002','b',1,1,0,now(),1,now());`);
const esquema = async () => (await db.query('select get_concept_esquema(40) j')).rows[0].j;
await db.exec(`insert into esquema_bloque (topic_id,documento,bloque,idea,conecta,fallo,tablas,secuencias,publicado) values
  (40,'D1','Primero','i','c','f','[{"titulo":"t","cab":["a"],"filas":[["b"]]}]','[{"titulo":"s","pasos":["1","2"]}]',true),
  (40,'D1','Segundo','oculta','c','f','[]','[]',false),(81,'D1','Primero','ajena','c','f','[]','[]',true);
  set t.uid = '00000000-0000-0000-0000-000000000001'; set role authenticated`);
assert.deepEqual(await esquema(), []); // sin plan pro tampoco se ve la explicación
await db.exec("set t.pro = '1'");
const e = await esquema();
assert.deepEqual(e.map((b) => [b.bloque, b.idea, b.tablas.length, b.secuencias.length, b.lineas.length]),
  [['Primero', 'i', 1, 1, 1], ['Segundo', null, 0, 0, 1]]); // la no publicada y la de otra convocatoria no salen
await assert.rejects(db.query('select * from esquema_bloque'), /permission denied/);
await db.exec('reset role; set role anon');
await assert.rejects(esquema(), /permission denied/);
await db.exec('reset role');
await db.exec(read('71_plantilla_de_bloque_down.sql'));
assert.equal((await db.query("select pg_get_functiondef('get_concept_esquema(integer)'::regprocedure) d")).rows[0].d, antes);
console.log('esquema_71: ok');
