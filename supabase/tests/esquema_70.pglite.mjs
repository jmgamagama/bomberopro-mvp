// Migración 70: esquema por conceptos. Postgres en memoria (PGlite).
//   NODE_PATH=<dir con @electric-sql/pglite> node supabase/tests/esquema_70.pglite.mjs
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
  create table user_concept_state (user_id uuid, concept_id text, stability float8, reps int, lapses int, last_review_at timestamptz, last_grade int);
  create function concept_visible_state(s float8, reps int, lapses int, l timestamptz, g int, n timestamptz) returns text language sql immutable as
    $$ select case when s is null then 'por_aprender' when g = 1 then 'debil' else 'aprendiendo' end $$;
  create function _puede_ver_concepto(n int, d text) returns boolean language sql stable as
    $$ select n not in (38,39,40) or current_setting('t.pro', true) = '1' $$;
  insert into topics values (1,1,1),(40,40,1),(81,40,3);
  insert into concepts values ('a',40,'D1','r','c','f',1,'publicado'),('b',40,'D1','r','c','f',2,'publicado'),
    ('z',40,'D1','r','c','f',3,'borrador'),('n',40,'D1','r','c','f',4,'publicado'),('u',1,'CE','r','c','f',1,'publicado'),('x',81,'D1','r','c','f',1,'publicado');`);
await db.exec(read('70_esquema_por_conceptos.sql'));
await db.exec(`insert into concept_esquema (concept_id,bloque,bloque_orden,orden,imprescindible,linea,publicado) values
  ('b','Segundo',2,2,false,'la **b**',true),('a','Primero',1,1,true,'la **a**',true),('z','Primero',1,3,false,'la **z**',true),
  ('n','Primero',1,4,false,'la **n**',false),('u','Uno',1,1,true,'la **u**',true),('x','X',1,1,true,'la **x**',true);
  insert into user_concept_state values ('00000000-0000-0000-0000-000000000001','a',1,1,0,now(),1),('00000000-0000-0000-0000-000000000002','b',1,1,0,now(),1);`);
const uno = async (q) => (await db.query(q)).rows[0].j;
const esquema = () => uno('select get_concept_esquema(40) j');
const temas = () => uno('select get_temas_con_esquema() j');
assert.deepEqual([await esquema(), await temas()], [[], []]); // sin sesión, nada
await db.exec("set t.uid = '00000000-0000-0000-0000-000000000001'; set role authenticated");
assert.deepEqual([await esquema(), await temas()], [[], [1]]); // sin plan pro, el 40 no se ve
await db.exec("set t.pro = '1'");
const e = await esquema();
assert.deepEqual(e.map((b) => [b.bloque, b.lineas.map((l) => [l.id, l.estado, l.imprescindible])]),
  [['Primero', [['a', 'debil', true]]], ['Segundo', [['b', 'por_aprender', false]]]]); // ni borradores, ni sin publicar, ni estado ajeno
assert.deepEqual(await temas(), [1, 40]);
await assert.rejects(db.query('select * from concept_esquema'), /permission denied/);
await db.exec('reset role; set role anon');
await assert.rejects(esquema(), /permission denied/);
await db.exec('reset role');
await assert.rejects(db.exec("update concept_esquema set linea='sin dato' where concept_id='a'"), /check/);
await db.exec(read('70_esquema_por_conceptos_down.sql'));
await assert.rejects(esquema());
console.log('ok - 70: orden, permisos, estado propio, borradores y marcha atrás');
