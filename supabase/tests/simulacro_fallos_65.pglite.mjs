// Migración 65: los FALLOS del simulacro programan repaso; los aciertos siguen sin mover el calendario.
// Postgres en memoria (PGlite); no usa Supabase remoto. Carga la función real de la 17 y el renombrado
// de la 52 (los archivos de migraciones, sin copias) y aplica el parche de la 65.
//   NODE_PATH=<dir con @electric-sql/pglite> node supabase/tests/simulacro_fallos_65.pglite.mjs
//   … --sin-migracion  → debe FALLAR (demuestra que el defecto existe sin la 65)
//
// Límite: las huellas md5 de la 65 se calcularon con pg_get_functiondef de Postgres 17 en Supabase
// (producción y staging, idénticas, 23/12). PGlite es Postgres 18 y la 17 del repo no es byte a byte
// la función de producción, así que aquí se neutraliza SOLO la comprobación de huella; el parche de
// texto, la exigencia de una única coincidencia y la vuelta atrás se ejercitan tal cual.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { randomUUID } from 'node:crypto';
const { PGlite } = createRequire(import.meta.url)('@electric-sql/pglite');

const sinMigracion = process.argv.includes('--sin-migracion');
const read = (f) => readFileSync(new URL(`../migrations/${f}`, import.meta.url), 'utf8');
/** Extrae de una migración la definición completa de una función (de CREATE al ; tras el cuerpo). */
const fn = (file, name) => {
  const sql = read(file);
  const start = sql.search(new RegExp(`CREATE OR REPLACE FUNCTION ${name.replace('.', '\\.')}\\s*\\(`));
  assert.ok(start >= 0, `${name} no está en ${file}`);
  const tag = sql.slice(start).match(/AS\s+(\$\w*\$)/);
  const body = start + tag.index + tag[0].length;
  const end = sql.indexOf(tag[1], body) + tag[1].length;
  return sql.slice(start, sql.indexOf(';', end) + 1);
};
/** La migración sin la comprobación de huella (ver «Límite» arriba). */
const sinHuellas = (sql) => sql
  .replace(/IF md5\(d\) <> '[0-9a-f]{32}' THEN[\s\S]*?END IF;/, '')
  .replace(/IF h <> '[0-9a-f]{32}' THEN RAISE EXCEPTION[^;]*;\s*END IF;/, '');

const U = '00000000-0000-4000-8000-0000000000aa';
const db = new PGlite();
const one = async (sql, p = []) => (await db.query(sql, p)).rows[0];
let passed = 0;
const test = async (name, f) => { await f(); passed++; console.log(`ok - ${name}`); };

await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth; create schema private;
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create table topics (id int primary key, convocatoria_id int);
  create table questions (id bigint primary key, topic_id int references topics(id), opciones jsonb, correcta char(1),
    concept_id text, veces_respondida int default 0, veces_acertada int default 0);
  create table attempts (id bigserial primary key, user_id uuid, question_id bigint, acierto boolean not null,
    respuesta char(1), tiempo_ms int, modo text, session_id uuid, nivel int, client_attempt_id uuid, confidence text,
    created_at timestamptz default now());
  create unique index on attempts (user_id, client_attempt_id) where client_attempt_id is not null;
  create table user_question_state (user_id uuid, question_id bigint, estado text, aciertos_consecutivos int default 0,
    fallos int default 0, exitos int default 0, topic_id int, convocatoria_id int, ultima_respuesta_at timestamptz,
    ultimo_acierto_at timestamptz, ultimo_fallo_at timestamptz, ultima_confianza text, ultimo_tiempo_ms int,
    updated_at timestamptz, primary key (user_id, question_id));
  create table review_queue (user_id uuid, question_id bigint, due_at timestamptz, step int, primary key (user_id, question_id));
  create table study_sessions (id uuid primary key, user_id uuid, modo text, convocatoria_id int,
    preguntas_respondidas int, aciertos int, updated_at timestamptz);
  -- Doble de la evidencia de concepto (la prueban concept_engine y escalera): solo registra la llamada.
  create table evidencia (concept_id text, kind text, question_id bigint, correct boolean);
  create function public._record_concept_event(p_user uuid, p_client uuid, p_concept text, p_kind text, p_q bigint,
    p_correct boolean, p_conf text, p_self text, p_ms int, p_session uuid, p_now timestamptz) returns jsonb
    language sql as $$ insert into evidencia values (p_concept, p_kind, p_q, p_correct); select '{}'::jsonb $$;
  insert into topics values (1, 1);
  insert into questions (id, topic_id, opciones, correcta, concept_id) select g, 1,
    '[{"letra":"a","texto":"Uno"},{"letra":"b","texto":"Dos"},{"letra":"c","texto":"Tres"}]', 'b', 'C' || g
    from generate_series(1, 6) g;
`);
await db.exec(fn('17_correccion_en_servidor.sql', 'public.record_attempt_v2'));
await db.exec(`
  ALTER FUNCTION public.record_attempt_v2(uuid, uuid, bigint, boolean, text, integer, text, uuid, integer, text) SET SCHEMA private;
  ALTER FUNCTION private.record_attempt_v2(uuid, uuid, bigint, boolean, text, integer, text, uuid, integer, text) RENAME TO _record_attempt_v2_unfiltered;
`);
const def = async () => (await one(`select pg_get_functiondef('private._record_attempt_v2_unfiltered(uuid,uuid,bigint,boolean,text,integer,text,uuid,integer,text)'::regprocedure) d`)).d;
const antes = await def();
if (!sinMigracion) await db.exec(sinHuellas(read('65_simulacro_fallos_a_repaso.sql')));
await db.query("select set_config('request.jwt.claim.sub', $1, false)", [U]);

const responder = (q, texto, modo, extra = {}) => db.query(
  `select private._record_attempt_v2_unfiltered($1::uuid, $2::uuid, $3::bigint, null, $4, 9000, $5, $6::uuid, 1, $7) r`,
  [extra.key ?? randomUUID(), U, q, texto, modo, randomUUID(), extra.conf ?? null]);
const estado = (q) => one('select u.estado, u.fallos, r.step, round(extract(epoch from r.due_at - now()) / 3600) horas from user_question_state u left join review_queue r using (user_id, question_id) where u.user_id = $1 and u.question_id = $2', [U, q]);

await test('un fallo de simulacro programa repaso en 4 h (paso 0) y queda «dudada»', async () => {
  await responder(1, 'Uno', 'simulacro');
  assert.deepEqual(await estado(1), { estado: 'dudada', fallos: 1, step: 0, horas: '4' });
});

await test('un fallo de simulacro deja evidencia de test fallado en su concepto (una sola memoria)', async () => {
  assert.deepEqual(await one('select concept_id, kind, correct from evidencia where question_id = 1'), { concept_id: 'C1', kind: 'test', correct: false });
});

await test('un acierto de simulacro sigue sin mover el calendario ni crear estado', async () => {
  await responder(2, 'Dos', 'simulacro');
  assert.equal(await estado(2), undefined);
  assert.equal(await one('select 1 x from evidencia where question_id = 2'), undefined);
});

await test('un acierto de simulacro no borra el repaso que ya tenía la pregunta', async () => {
  await responder(3, 'Uno', 'adaptativo');
  const previo = await one('select due_at, step from review_queue where user_id = $1 and question_id = 3', [U]);
  await responder(3, 'Dos', 'simulacro');
  assert.deepEqual(await one('select due_at, step from review_queue where user_id = $1 and question_id = 3', [U]), previo);
});

await test('fallo con seguridad alta en simulacro → «crítica» y repaso en 10 min, como en Entrenar', async () => {
  await responder(4, 'Tres', 'simulacro', { conf: 'alta' });
  const e = await one("select u.estado, round(extract(epoch from r.due_at - now()) / 60) minutos from user_question_state u join review_queue r using (user_id, question_id) where u.user_id = $1 and u.question_id = 4", [U]);
  assert.deepEqual(e, { estado: 'critica', minutos: '10' });
});

await test('todo intento de simulacro se sigue guardando en attempts y el reenvío es idempotente', async () => {
  const key = randomUUID();
  await responder(5, 'Uno', 'simulacro', { key });
  const n = await one("select count(*)::int n from attempts where modo = 'simulacro'");
  const r = (await db.query(`select private._record_attempt_v2_unfiltered($1::uuid, $2::uuid, 5, null, 'Uno', 9000, 'simulacro',
    (select session_id from attempts where client_attempt_id = $1::uuid), 1, null) r`, [key, U])).rows[0].r;
  assert.equal(r.status, 'duplicate');
  assert.equal((await one("select count(*)::int n from attempts where modo = 'simulacro'")).n, n.n);
  assert.equal((await one('select fallos from user_question_state where user_id = $1 and question_id = 5', [U])).fallos, 1);
});

await test('la 65 solo cambia la línea del simulacro', async () => {
  const despues = await def();
  const linea = (s) => s.split('\n').filter((l) => /IF v_simulacro/.test(l));
  assert.equal(antes.replace(/IF v_simulacro THEN/, 'IF v_simulacro AND v_acierto THEN'), despues);
  assert.deepEqual(linea(despues).map((l) => l.trim().slice(0, 33)), ['IF v_simulacro AND v_acierto THEN']);
});

await test('vuelta atrás: la 65 down restaura exactamente la función anterior', async () => {
  await db.exec(sinHuellas(read('65_simulacro_fallos_a_repaso_down.sql')));
  assert.equal(await def(), antes);
});

console.log(`\n${passed} pruebas superadas`);
