// Pruebas de la migración 67 (ajustes de la 66 tras la revisión independiente) en PGlite.
//   npm i --no-save @electric-sql/pglite && node supabase/tests/ruta_peso_examen_67.pglite.mjs
// Cadena real 09 → 13 → 18 → 19 → 49 → 56 → 66 y réplica de _puede_ver_concepto (definición de
// producción, migraciones 60-61) con un plan por usuario simulado. Comprueba: un alumno sin pro
// recibe el cupo entero de nuevos visibles; uno pro sigue viendo los internos; el reparto se
// mantiene entre sesiones; orden de la ruta en pantalla; «examen cubierto» con plan y recuerdos
// buenos; guardia, idempotencia y marcha atrás exacta a la 66. Solo datos sintéticos.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
const { PGlite } = createRequire(import.meta.url)('@electric-sql/pglite');

const db = new PGlite();
const migration = (name) => readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8');
const rows = async (sql, args = []) => (await db.query(sql, args)).rows;
const one = async (sql, args = []) => (await rows(sql, args))[0];
const FREE = '00000000-0000-0000-0000-0000000000aa';
const PRO = '00000000-0000-0000-0000-0000000000bb';
const NOW = '2026-12-24T08:00:00Z';
const SES = 'public._concept_session(uuid,integer,integer,timestamptz)';
const COV = 'public._exam_coverage(uuid,timestamptz)';
const hash = async (sig) => (await one(`select md5(pg_get_functiondef('${sig}'::regprocedure)) h`)).h;
let passed = 0;
const test = async (name, fn) => { await reset(); await fn(); console.log('PASS', ++passed, name); };

await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth;
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
  create table topics(id int primary key, convocatoria_id int, numero int);
  create table users_app(id uuid primary key);
  create table planes(user_id uuid primary key, plan text);
  create table questions(id bigint primary key, topic_id int references topics(id), enunciado text,
    opciones jsonb, correcta char(1), explicacion text, estado text, nivel int default 1,
    veces_respondida int default 0, veces_acertada int default 0);
  create table question_reports(id bigserial primary key, question_id bigint, user_id uuid, categoria text);
  -- 1 = T40 (interno), 2 = T38 (interno), 3 = T1, 4 = T33, 5 = T16
  insert into topics values (1,1,40),(2,1,38),(3,1,1),(4,1,33),(5,1,16),(9,3,41);
  insert into users_app values ('${FREE}'),('${PRO}');
  insert into planes values ('${PRO}','pro');
`);
for (const name of ['09_motor_conceptos_v1.sql', '13_sesion_multitema.sql', '18_conceptos_test_evaluacion_servidor.sql',
  '19_escalera_conceptos.sql', '49_conceptos_por_niveles.sql', '56_refuerzo_por_episodio.sql', '66_ruta_peso_examen.sql']) await db.exec(migration(name));
// Réplica de producción (24/12/2026) de las funciones de plan.
await db.exec(`
  create function public._user_plan(p uuid) returns text language sql stable as
    $$ select coalesce((select plan from planes where user_id = p), 'gratis') $$;
  CREATE OR REPLACE FUNCTION public._puede_ver_concepto(p_numero integer, p_documento text)
   RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $f$
    SELECT p_numero IS NULL
        OR p_numero NOT IN (38, 39, 40)
        OR (p_numero = 39 AND p_documento = 'MOV')
        OR (auth.uid() IS NOT NULL AND public._user_plan(auth.uid()) = 'pro');
  $f$;
`);
const H66S = await hash(SES); const H66C = await hash(COV);
assert.equal(H66S, 'bc9f48a0b9f459c254367d1f1d7e817d', 'la base es la 66 de producción');
console.log('huella 66 de _exam_coverage:', H66C);
const acl = async () => (await one(`select proacl::text a from pg_proc where oid = '${COV}'::regprocedure`)).a;
const aclAntes = await acl();
await db.exec(migration('67_ruta_peso_examen_ajustes.sql'));
const H67S = await hash(SES); const H67C = await hash(COV);
console.log('huellas 67:', H67S, H67C);
assert.equal(await acl(), aclAntes, 'mismos permisos');

const reset = async () => {
  await db.exec('truncate concept_events, user_concept_state, question_reports, questions, concepts restart identity cascade');
};
const como = (u) => db.query("select set_config('request.jwt.claim.sub',$1,false)", [u]);
const seed = async (topic, prefix, n, nivel = 1) => {
  for (let i = 1; i <= n; i++) {
    await db.query(`insert into concepts(id, topic_id, documento, apartado, bloque, orden, pregunta, respuesta, fuente, prioridad)
      values ($1, $2, 'SINTETICO', $1, $1, $3, 'p', 'r', 'f', $4)`, [`${prefix}${String(i).padStart(2, '0')}`, topic, i, nivel]);
  }
};
const sesion = async (u, minutes = 20) => {
  await como(u);
  return rows(`select concept_id, motivo from public._concept_session($1, null, $2, $3) order by pos`, [u, minutes, NOW]);
};
const nuevos = async (u, minutes = 20) => (await sesion(u, minutes)).filter((r) => r.motivo === 'NUEVO').map((r) => r.concept_id);
const cuenta = (ids, prefix) => ids.filter((id) => id.startsWith(prefix)).length;
const visto = async (u, id, { reps = 0, stability = null, grade = null } = {}) => db.query(
  `insert into user_concept_state(user_id, concept_id, stability, difficulty, reps, lapses, first_seen_at, last_review_at, due_at, last_grade, updated_at)
   values ($1,$2,$3,5,$4,0,$5,$5,$5::timestamptz + interval '30 days',$6,$5)`, [u, id, stability, reps, NOW, grade]);
const evento = async (u, id, grade) => db.query(
  `insert into concept_events(user_id, client_event_id, concept_id, kind, grade, created_at)
   values ($1, gen_random_uuid(), $2, 'test', $3, $4)`, [u, id, grade, NOW]);

try {
  await test('sin pro: el cupo entero es de temas que puede ver (antes, casi vacío)', async () => {
    await seed(1, 'A', 30); await seed(2, 'B', 30); await seed(3, 'C', 30); await seed(4, 'D', 30);
    const ids = await nuevos(FREE);
    assert.equal(ids.length, 10, ids.join(','));
    assert.equal(cuenta(ids, 'A') + cuenta(ids, 'B'), 0, 'ningún concepto interno');
    assert.ok(cuenta(ids, 'C') >= 3 && cuenta(ids, 'D') >= 3, ids.join(','));
  });

  await test('con pro: los temas internos, que más pesan, siguen primero', async () => {
    await seed(1, 'A', 30); await seed(2, 'B', 30); await seed(3, 'C', 30);
    const ids = await nuevos(PRO);
    assert.equal(ids.length, 10);
    assert.ok(cuenta(ids, 'A') >= 6, ids.join(','));
  });

  await test('el reparto se mantiene entre sesiones: un tema ya avanzado cede turno', async () => {
    await seed(3, 'C', 30); await seed(4, 'D', 30); // T1 2,1 y T33 1,2
    // Primer día: T1 lleva ventaja.
    const dia1 = await nuevos(FREE);
    assert.ok(cuenta(dia1, 'C') > cuenta(dia1, 'D'), dia1.join(','));
    // Ya ha visto 12 de T1 y 0 de T33: le toca a T33 aunque pese menos.
    for (let i = 1; i <= 12; i++) await visto(FREE, `C${String(i).padStart(2, '0')}`);
    const dia2 = await nuevos(FREE);
    assert.ok(cuenta(dia2, 'D') > cuenta(dia2, 'C'), dia2.join(','));
  });

  await test('en pantalla los nuevos salen en el orden de la ruta, en tandas del mismo tema', async () => {
    await seed(3, 'C', 9); await seed(4, 'D', 9); await seed(5, 'E', 3);
    const fichas = (await sesion(FREE, 60)).filter((r) => r.motivo === 'NUEVO').map((r) => r.concept_id);
    assert.deepEqual(fichas.slice(0, 3), ['C01', 'C02', 'C03'], fichas.join(','));
    assert.deepEqual(fichas.slice(-3), ['E01', 'E02', 'E03'], 'el tema ligero, al final');
  });

  await test('con un tema concreto el orden sigue siendo el de siempre', async () => {
    await seed(3, 'C', 8);
    await como(FREE);
    const ids = (await rows(`select concept_id from public._concept_session($1, 3, 20, $2) where motivo = 'NUEVO' order by pos`, [FREE, NOW])).map((r) => r.concept_id);
    assert.deepEqual(ids, ['C01', 'C02', 'C03', 'C04', 'C05', 'C06', 'C07', 'C08']);
  });

  await test('examen cubierto: sin pro, el techo no incluye temas internos', async () => {
    await seed(1, 'A', 4); await seed(3, 'C', 4);
    await como(FREE);
    let e = (await one('select public._exam_coverage($1, $2) j', [FREE, NOW])).j;
    assert.equal(e.disponible, Number((2.1 * 0.65).toFixed(1)));
    assert.equal(e.total, 11); // 4,8 + 2,7 + 2,1 + 1,2 + 0,2 (la convocatoria 3 no cuenta)
    await como(PRO);
    e = (await one('select public._exam_coverage($1, $2) j', [PRO, NOW])).j;
    assert.equal(e.disponible, Number(((4.8 + 2.1) * 0.65).toFixed(1)));
  });

  await test('examen cubierto: un fallo no cuenta como recuerdo bueno', async () => {
    await seed(3, 'C', 2);
    await como(FREE);
    // C01: falló y acertó (reps 2, un solo recuerdo bueno) → no cuenta. C02: dos buenos → cuenta.
    await visto(FREE, 'C01', { reps: 2, stability: 3, grade: 3 }); await evento(FREE, 'C01', 1); await evento(FREE, 'C01', 3);
    await visto(FREE, 'C02', { reps: 2, stability: 3, grade: 3 }); await evento(FREE, 'C02', 3); await evento(FREE, 'C02', 4);
    const e = (await one('select public._exam_coverage($1, $2) j', [FREE, NOW])).j;
    assert.equal(e.cubierto, Number((2.1 * 0.65 * 0.5).toFixed(1)));
  });

  await test('get_concept_progress(NULL) sigue devolviendo examen', async () => {
    await seed(3, 'C', 2);
    await como(FREE);
    const p = (await one('select public.get_concept_progress(null) j')).j;
    assert.ok(p.examen && p.examen.total > 0 && p.total === 2, JSON.stringify(p));
  });

  await test('idempotente y con guardia', async () => {
    await db.exec(migration('67_ruta_peso_examen_ajustes.sql'));
    assert.equal(await hash(SES), H67S);
    const def = (await one(`select pg_get_functiondef('${SES}'::regprocedure) d`)).d;
    await db.exec(def.replace('vistos AS (', 'vistos AS ( -- cambio ajeno\n'));
    await assert.rejects(db.exec(migration('67_ruta_peso_examen_ajustes.sql')), /no es la versión esperada/);
    await assert.rejects(db.exec(migration('67_ruta_peso_examen_ajustes_down.sql')), /no es la versión esperada/);
    await db.exec(def);
  });

  await test('marcha atrás exacta a la 66 y reaplicable', async () => {
    await db.exec(migration('67_ruta_peso_examen_ajustes_down.sql'));
    assert.equal(await hash(SES), H66S);
    assert.equal(await hash(COV), H66C);
    assert.equal(await acl(), aclAntes);
    await db.exec(migration('67_ruta_peso_examen_ajustes.sql'));
    assert.equal(await hash(SES), H67S);
    assert.equal(await hash(COV), H67C);
  });

  console.log(`\n${passed} pruebas en verde`);
} catch (error) {
  console.error(error);
  process.exit(1);
}
