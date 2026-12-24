// Migración 64 (#299): lo recién acertado en «Estudiar» no sale como «nuevo» en Entrenar ni en Por temas.
// Postgres en memoria; no usa Supabase remoto. Carga los archivos reales de las migraciones, sin copias.
//   NODE_PATH=<dir con @electric-sql/pglite> node supabase/tests/solape_modos_64.pglite.mjs
//   … --sin-migracion  → debe FALLAR (demuestra que el defecto existe sin la 64)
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
const U = '00000000-0000-4000-8000-0000000000aa';
const V = '00000000-0000-4000-8000-0000000000bb';
const db = new PGlite();
const rows = async (sql, p = []) => (await db.query(sql, p)).rows;
const one = async (sql, p = []) => (await rows(sql, p))[0];
const useUser = (id) => db.query("select set_config('request.jwt.claim.sub', $1, false)", [id ?? '']);
let passed = 0;
const test = async (name, f) => { await f(); passed++; console.log(`ok - ${name}`); };

await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth;
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create table topics (id int primary key, convocatoria_id int, numero int, nombre text);
  create table users_app (id uuid primary key);
  create table questions (id bigint primary key, topic_id int references topics(id), nivel int default 1, enunciado text,
    opciones jsonb, correcta char(1), explicacion text, fuente_normativa text, estado text,
    veces_respondida int default 0, veces_acertada int default 0);
  create table question_reports (id bigserial primary key, question_id bigint, user_id uuid, categoria text);
  create table user_question_state (user_id uuid, question_id bigint, estado text, fallos int default 0,
    ultima_respuesta_at timestamptz, primary key (user_id, question_id));
  create table review_queue (user_id uuid, question_id bigint, due_at timestamptz, primary key (user_id, question_id));
  create table attempts (id bigserial primary key, user_id uuid, question_id bigint, acierto boolean, confidence text,
    created_at timestamptz default now());
  insert into topics values (1, 1, 1, 'Tema ficticio');
  insert into users_app values ('${U}'), ('${V}');
`);
for (const f of ['09_motor_conceptos_v1.sql', '18_conceptos_test_evaluacion_servidor.sql', '19_escalera_conceptos.sql',
  '49_conceptos_por_niveles.sql', '56_refuerzo_por_episodio.sql']) await db.exec(read(f));
// Plan pro para todos: el acceso por plan lo prueban la 60 y la 61, no esta.
await db.exec(`create or replace function public._user_plan(p_uid uuid) returns text language sql stable as $$ select 'pro'::text $$;`);
await db.exec(read('39_limite_correcciones.sql').match(/CREATE TABLE IF NOT EXISTS public\.answer_check_log[\s\S]*?\);/)[0]);
for (const [f, n] of [
  ['20_no_recortar_opciones_referenciales.sql', 'public._opciones_referenciales'],
  ['47_limite_correcciones_conceptos.sql', 'public._answer_check_limits'],
  ['39_limite_correcciones.sql', 'public._consume_answer_checks'],
  ['47_limite_correcciones_conceptos.sql', 'public.submit_concept_answer'],
  ['50_sesion_por_niveles.sql', 'public.get_study_session'],
  ['59_por_temas_rotacion.sql', 'public.get_topic_study_questions'],
  ['59_por_temas_rotacion.sql', 'public.get_topic_questions_v2'],
  ['38_correccion_servidor_y_fichas_pro.sql', 'public.get_study_session_v2'],
  ['60_temas_internos_solo_pro.sql', 'public._puede_ver_concepto'],
  ['60_temas_internos_solo_pro.sql', 'public._puede_ver_pregunta'],
]) await db.exec(fn(f, n));
const sql52 = read('52_sesiones_de_preguntas_con_correccion_vinculada.sql');
await db.exec(sql52.slice(0, sql52.indexOf('-- Helper no expuesto:')));
for (const n of ['private._issue_question_delivery_session', 'public.begin_study_session_v3', 'public.begin_topic_session_v3'])
  await db.exec(fn('52_sesiones_de_preguntas_con_correccion_vinculada.sql', n));
// Los mismos parches de la 60 y la 61 sobre los dos selectores.
await db.exec(`do $$ declare f text; d text; begin
  foreach f in array array['public.get_study_session(integer)', 'public.get_topic_study_questions(uuid,integer[],integer)'] loop
    d := pg_get_functiondef(f::regprocedure);
    execute replace(d, 'WHERE q.estado = ''publicada''',
      'WHERE q.estado = ''publicada'' AND public._puede_ver_pregunta(t.numero, q.concept_id)');
  end loop; end $$;`);

const SELECTORES = ['public.get_study_session(integer)', 'public.get_topic_study_questions(uuid,integer[],integer)'];
const contrato = async () => Promise.all(SELECTORES.map(s => one(`select md5(pg_get_functiondef(oid)) h, prosecdef,
  proconfig::text c, proacl::text acl, pg_get_function_result(oid) r from pg_proc where oid = '${s}'::regprocedure`)));
const antes = await contrato();
await test('la base de la prueba es exactamente la de producción (huellas 905f5f06 / ed6553ef, 22/12)', async () => {
  assert.deepEqual(antes.map(x => x.h), ['905f5f0617f90e52fa01d592e9f40efc', 'ed6553ef3fb73785b56f75fde451c4a8']);
});
if (!sinMigracion) await db.exec(read('64_solape_conceptos_entrenar.sql'));
const despues = await contrato();

// Concepto C con dos variantes (1 y 2); pregunta 3 sin concepto.
await db.exec(`
  insert into concepts (id, topic_id, pregunta, respuesta, fuente) values ('C', 1, 'Ficticia', 'Ficticia', 'Fixture');
  insert into questions (id, topic_id, enunciado, opciones, correcta, explicacion, fuente_normativa, estado, concept_id)
    select g, 1, 'Pregunta ' || g, '[{"letra":"a","texto":"Uno"},{"letra":"b","texto":"Dos"},{"letra":"c","texto":"Tres"}]',
           'a', 'Explicación', 'Fixture', 'publicada', case when g < 3 then 'C' end from generate_series(1, 3) g;`);
const now = (await one('select now() t')).t.getTime();
const DIA = 86400000;
const event = async (kind, { q = null, correct = null, conf = 'alta', self = null, offset = 0, user = U, id = randomUUID() } = {}) =>
  (await one('select public._record_concept_event($1,$2,$3,$4,$5,$6,$7,$8,8000,null,$9) r',
    [user, id, 'C', kind, q, correct, kind === 'test' ? conf : null, self, new Date(now + offset).toISOString()])).r;
const testQ = (correct, o = {}) => event('test', { q: 1, correct, ...o });
const recuerdo = (self, o = {}) => event('recuerdo', { self, ...o });
const memoria = async () => JSON.stringify(await rows('select * from user_concept_state order by user_id, concept_id'));
const reset = () => db.exec(`truncate concept_answer_receipts, concept_events, user_concept_state, review_queue, user_question_state,
  attempts, question_reports, answer_check_log, private.question_delivery_receipts, private.question_delivery_sessions restart identity cascade;
  update questions set estado = 'publicada'`);
const servidas = async (user = U) => {
  await useUser(user);
  const ids = async (sql, p) => (await rows(sql, p)).map(x => x.id).sort();
  return { entrenar: await ids('select id from get_study_session(20)'),
    temas: await ids('select id from get_topic_study_questions($1, array[1], 20)', [user]) };
};
const caso = (name, setup, q1, q2 = true) => test(name, async () => {
  await reset(); await useUser(U); await setup();
  const m = await memoria();
  const s = await servidas();
  for (const modo of ['entrenar', 'temas']) {
    const esperado = typeof q1 === 'object' ? q1[modo] : q1;
    assert.equal(s[modo].includes('1'), esperado, `${modo}: pregunta 1, salieron ${s[modo]}`);
    assert.equal(s[modo].includes('2'), q2, `${modo}: variante 2`);
    assert.ok(s[modo].includes('3'), `${modo}: la pregunta sin concepto siempre es elegible`);
  }
  assert.equal(await memoria(), m, 'elegir preguntas no cambia la memoria');
});

await caso('sin historial: salen todas', async () => {}, true);
await caso('test acertado: no sale la misma pregunta; sí la otra variante', () => testQ(true), false);
await caso('test fallado y luego «lo recuerdo»: sigue saliendo', async () => { await testQ(false); await recuerdo('si', { offset: 1000 }); }, true);
await caso('test acertado y luego «lo recuerdo»: no sale', async () => { await testQ(true); await recuerdo('si', { offset: 1000 }); }, false);
await caso('acierto, fallo y «lo recuerdo»: manda el último test', async () => {
  await testQ(true); await testQ(false, { offset: 1000 }); await recuerdo('si', { offset: 2000 }); }, true);
await caso('fallo y luego acierto: no sale', async () => { await testQ(false); await testQ(true, { offset: 1000 }); }, false);
await caso('acierto y luego «no lo recuerdo»: vuelve a salir', async () => { await testQ(true); await recuerdo('no', { offset: 1000 }); }, true);
await caso('acierto con confianza baja: sigue saliendo', async () => { await testQ(true, { conf: 'baja' }); await recuerdo('si', { offset: 1000 }); }, true);
await caso('solo ficha: sigue saliendo', () => event('ficha'), true);
await caso('solo recuerdo, sin test: sigue saliendo', () => recuerdo('si'), true);
await caso('lo que hace otra cuenta no influye', () => testQ(true, { user: V }), true);
await caso('acertar la variante 2 no esconde la 1', () => testQ(true, { q: 2 }), true, false);
await caso('rotación 1→2: la 1 vuelve a ser elegible (alcance acordado)', async () => { await testQ(true); await testQ(true, { q: 2, offset: 1000 }); }, true, false);
await caso('repaso del concepto ya vencido: vuelve a salir', () => testQ(true, { offset: -400 * DIA }), true);
await caso('repaso vencido de esa pregunta: prevalece', async () => {
  await testQ(true); await db.query("insert into review_queue values ($1, 1, now() - interval '1 second')", [U]); }, true);
await caso('pregunta crítica: Por temas la conserva; Entrenar la gestiona por repasos', async () => {
  await testQ(true); await db.query("insert into user_question_state values ($1, 1, 'critica', 1)", [U]); }, { entrenar: false, temas: true });
await caso('misma hora, acierto y luego fallo: desempata el último evento', async () => { await testQ(true); await testQ(false); await recuerdo('si'); }, true);
await caso('misma hora, fallo y luego acierto: desempata el último evento', async () => { await testQ(false); await testQ(true); }, false);
await caso('reenvío del mismo evento: no añade nada', async () => {
  const id = randomUUID(); await testQ(true, { id });
  assert.equal((await testQ(true, { id })).status, 'duplicate'); }, false);

// Recorrido público completo: respuesta corregida en servidor → tandas v3.
const responder = (texto, id = randomUUID(), q = 1) =>
  one('select public.submit_concept_answer($1, $2, $3, $4, $5, 8000, null) r', [id, 'C', q, texto, 'alta']);
const v3 = async () => ({ entrenar: (await one('select public.begin_study_session_v3(20) s')).s,
  temas: (await one('select public.begin_topic_session_v3(array[1], 20) s')).s });
const ids = (s) => s.questions.map(q => String(q.id)).sort();

await test('ruta pública: acertar en Estudiar quita la pregunta de las dos tandas v3, sin filtrar claves', async () => {
  await reset(); await useUser(U); await responder('Uno');
  const s = await v3();
  for (const modo of ['entrenar', 'temas']) {
    assert.deepEqual(ids(s[modo]), ['2', '3'], modo);
    assert.ok(s[modo].questions.every(q => !('correct_answer' in q) && !('explanation' in q) && q.delivery_session_id === s[modo].session_id));
  }
});
await test('ruta pública: fallar en Estudiar la mantiene en las dos', async () => {
  await reset(); await useUser(U); await responder('Dos');
  const s = await v3();
  assert.deepEqual([ids(s.entrenar), ids(s.temas)], [['1', '2', '3'], ['1', '2', '3']]);
});
await test('banco agotado: la tanda sale vacía, no se rellena con la recién acertada', async () => {
  await reset(); await useUser(U); await responder('Uno');
  await db.exec("update questions set estado = 'borrador' where id > 1");
  const s = await v3();
  assert.deepEqual([ids(s.entrenar), ids(s.temas)], [[], []]);
});
await test('sin cuenta: las dos tandas se rechazan', async () => {
  await reset(); await useUser(null);
  await assert.rejects(() => one('select public.begin_study_session_v3(20)'), /not_authenticated/);
  await assert.rejects(() => one('select public.begin_topic_session_v3(array[1], 20)'), /not_authenticated/);
  await useUser(U);
});

await test('firmas, SECURITY DEFINER, search_path y permisos no cambian; la función interna no es pública', async () => {
  const sinHuella = (l) => l.map(({ h, ...x }) => x);
  assert.deepEqual(sinHuella(despues), sinHuella(antes));
  const p = await one(`select has_function_privilege('anon', f, 'execute') a, has_function_privilege('authenticated', f, 'execute') b
    from (select 'public._recien_acertadas_en_conceptos(uuid)'::regprocedure::oid f) x`);
  assert.deepEqual(p, { a: false, b: false });
});
await test('la guarda impide aplicarla dos veces', () => assert.rejects(() => db.exec(read('64_solape_conceptos_entrenar.sql')), /no es la versión esperada/));
await test('vuelta atrás exacta y se puede volver a aplicar', async () => {
  await db.exec(read('64_solape_conceptos_entrenar_down.sql'));
  assert.deepEqual(await contrato(), antes);
  assert.equal((await one("select to_regclass('public.concept_events_ultimo_test_idx') i, to_regprocedure('public._recien_acertadas_en_conceptos(uuid)') f")).f, null);
  await db.exec(read('64_solape_conceptos_entrenar.sql'));
  assert.deepEqual(await contrato(), despues);
});
await db.close();
console.log(`\n${passed} pruebas superadas.`);
