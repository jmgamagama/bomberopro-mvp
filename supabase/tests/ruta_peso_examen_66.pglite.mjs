// Pruebas de la migración 66 (ruta por peso en examen e indicador «examen cubierto») en PGlite.
//   npm i --no-save @electric-sql/pglite && node supabase/tests/ruta_peso_examen_66.pglite.mjs
// Parte de la cadena real 09 → 18 → 19 → 49 → 56 (huella de producción del 23/12/2026), aplica la 66
// y comprueba: turnos ponderados por peso, nivel 1 de todos los temas antes que el 2, orden de
// siempre con un tema concreto, temas sin peso no se quedan fuera, indicador de examen cubierto,
// idempotencia, guardias y marcha atrás exacta. Solo datos sintéticos.
// Limitación: réplica mínima del esquema (sin RLS); PGlite no es el Postgres 17 de producción.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
const { PGlite } = createRequire(import.meta.url)('@electric-sql/pglite');

const db = new PGlite();
const migration = (name) => readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8');
const rows = async (sql, args = []) => (await db.query(sql, args)).rows;
const one = async (sql, args = []) => (await rows(sql, args))[0];
const U = '00000000-0000-0000-0000-0000000000aa';
const NOW = '2026-12-23T08:00:00Z';
const H56 = '46237b786c2f503683a35fe9a3566ae0';
const HPROG = 'c5f478b1e8dc20d254243f7b2de556bc';
const hash = async (sig) => (await one(`select md5(pg_get_functiondef('${sig}'::regprocedure)) h`)).h;
const SES = 'public._concept_session(uuid,integer,integer,timestamptz)';
const PROG = 'public.get_concept_progress(integer)';
let passed = 0;
const test = async (name, fn) => { await reset(); await fn(); console.log('PASS', ++passed, name); };

await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth;
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
  create table topics(id int primary key, convocatoria_id int, numero int);
  create table users_app(id uuid primary key);
  create table questions(id bigint primary key, topic_id int references topics(id), enunciado text,
    opciones jsonb, correcta char(1), explicacion text, estado text, nivel int default 1,
    veces_respondida int default 0, veces_acertada int default 0);
  create table question_reports(id bigserial primary key, question_id bigint, user_id uuid, categoria text);
  insert into topics values (1,1,40),(2,1,33),(3,1,34),(4,1,1),(9,3,41);
  insert into users_app values ('${U}');
`);
for (const name of ['09_motor_conceptos_v1.sql', '13_sesion_multitema.sql', '18_conceptos_test_evaluacion_servidor.sql',
  '19_escalera_conceptos.sql', '49_conceptos_por_niveles.sql', '56_refuerzo_por_episodio.sql']) await db.exec(migration(name));
assert.equal(await hash(SES), H56, 'la base de la prueba debe ser la 56 de producción');
assert.equal(await hash(PROG), HPROG, 'la base de la prueba debe ser el get_concept_progress de producción');
const contract = async () => one(`select prosecdef, proconfig, proacl::text, pg_get_function_result(oid) r from pg_proc where oid='${SES}'::regprocedure`);
const contratoAntes = await contract();

await db.exec(migration('66_ruta_peso_examen.sql'));
const H66 = await hash(SES);
const HPROG66 = await hash(PROG);
console.log('huellas 66:', H66, HPROG66);
assert.deepEqual(await contract(), contratoAntes, 'mismo contrato, permisos y seguridad');
await db.query("select set_config('request.jwt.claim.sub',$1,false)", [U]);

const reset = async () => {
  await db.exec('truncate concept_events, user_concept_state, question_reports, questions, concepts restart identity cascade');
  await db.exec('update topics set peso_examen = null');
};
// n conceptos de un tema y nivel, un bloque por concepto para no depender de la apertura por bloque.
const seed = async (topic, prefix, n, nivel = 1) => {
  for (let i = 1; i <= n; i++) {
    await db.query(`insert into concepts(id, topic_id, documento, apartado, bloque, orden, pregunta, respuesta, fuente, prioridad)
      values ($1, $2, 'SINTETICO', $1, $1, $3, 'p', 'r', 'f', $4)`, [`${prefix}${String(i).padStart(2, '0')}`, topic, i, nivel]);
  }
};
const nuevos = async (minutes = 20, topic = null) =>
  (await rows(`select concept_id from public._concept_session($1, $2, $3, $4) where motivo = 'NUEVO' order by pos`, [U, topic, minutes, NOW]))
    .map((r) => r.concept_id);
const cuenta = (ids, prefix) => ids.filter((id) => id.startsWith(prefix)).length;
const sabe = async (id, extra = {}) => {
  const st = { stability: 30, reps: 3, last_grade: 3, last_review_at: NOW, ...extra };
  await db.query(`insert into user_concept_state(user_id, concept_id, stability, difficulty, reps, lapses, first_seen_at,
      last_review_at, due_at, last_grade, updated_at) values ($1,$2,$3,5,$4,0,$5,$5,$5::timestamptz + interval '30 days',$6,$5)`,
  [U, id, st.stability, st.reps, st.last_review_at, st.last_grade]);
};

try {
  await test('la 66 carga los 40 pesos de CPEI Badajoz y no toca otras convocatorias', async () => {
    await db.exec(migration('66_ruta_peso_examen.sql'));
    const r = await one('select count(*)::int n, sum(peso_examen)::float s from topics where convocatoria_id = 1 and peso_examen is not null');
    assert.equal(r.n, 4); // la réplica tiene 4 temas de la convocatoria 1
    assert.equal(Number((await one('select peso_examen from topics where numero = 40')).peso_examen), 4.8);
    assert.equal(Number((await one('select peso_examen from topics where numero = 33')).peso_examen), 1.2);
    assert.equal((await one('select peso_examen from topics where convocatoria_id = 3')).peso_examen, null);
  });

  await test('turnos ponderados: el tema que más pesa entra antes y en tandas de 3', async () => {
    await seed(1, 'A', 12); await seed(2, 'B', 12);
    await db.exec('update topics set peso_examen = 3 where id = 1; update topics set peso_examen = 1 where id = 2');
    // 20 min → 10 nuevos. Claves A: 0,33 0,67 1,0 1,33 por tandas; B: 1,0 2,0. Empate en 1,0 → más peso.
    const ids = await nuevos(20);
    assert.equal(ids.length, 10);
    assert.equal(cuenta(ids, 'A'), 9);
    assert.equal(cuenta(ids, 'B'), 1);
    assert.ok(ids.includes('B01') && ids.includes('A09') && !ids.includes('A10'), ids.join(','));
  });

  await test('con pesos parecidos cada sesión mezcla temas en vez de agotar uno', async () => {
    await seed(1, 'A', 20); await seed(2, 'B', 20);
    await db.exec('update topics set peso_examen = 2 where id in (1, 2)');
    const ids = await nuevos(20);
    assert.ok(cuenta(ids, 'A') >= 4 && cuenta(ids, 'B') >= 4, ids.join(','));
  });

  await test('pasadas: ningún nivel 2 abierto entra mientras quede nivel 1 por ver, aunque pese más', async () => {
    await seed(1, 'A', 6); await seed(2, 'B', 6);
    await seed(3, 'C', 6, 2); // tema solo con nivel 2: abierto (no tiene nivel inferior)
    await db.exec('update topics set peso_examen = 1 where id in (1, 2); update topics set peso_examen = 10 where id = 3');
    const ids = await nuevos(20);
    assert.equal(cuenta(ids, 'C'), 0, ids.join(','));
    assert.equal(cuenta(ids, 'A') + cuenta(ids, 'B'), 10);
    const todos = await nuevos(60); // cupo 32: entran los 12 de nivel 1 y después los de nivel 2
    assert.equal(cuenta(todos, 'C'), 6);
  });

  await test('un tema sin peso no se queda fuera: entra con el peso mínimo', async () => {
    await seed(1, 'A', 3); await seed(4, 'D', 3);
    await db.exec('update topics set peso_examen = 4.8 where id = 1');
    const ids = await nuevos(20);
    assert.equal(cuenta(ids, 'D'), 3);
  });

  await test('con un tema concreto el orden es el de siempre (bloque, orden)', async () => {
    await seed(1, 'A', 8);
    await db.exec('update topics set peso_examen = 4.8 where id = 1');
    const ids = await nuevos(20, 1);
    assert.deepEqual(ids, ['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07', 'A08']);
  });

  await test('examen cubierto: 0 al empezar, techo según los niveles publicados', async () => {
    await seed(1, 'A', 4, 1); await seed(1, 'X', 2, 2); // tema 40: N1 y N2, sin N3
    await seed(2, 'B', 2, 1);                             // tema 33: solo N1
    await db.exec(migration('66_ruta_peso_examen.sql')); // vuelve a cargar los pesos reales
    const p = await one('select public.get_concept_progress(null) j');
    assert.deepEqual(p.j.examen, { total: 8.3, cubierto: 0, disponible: Number((4.8 * 0.85 + 1.2 * 0.65).toFixed(1)) });
    assert.equal(p.j.total, 8); // el resto del resumen sigue igual
  });

  await test('examen cubierto: suma lo que sabe y descuenta lo olvidado', async () => {
    await seed(1, 'A', 4, 1); await seed(2, 'B', 2, 1);
    await db.exec(migration('66_ruta_peso_examen.sql'));
    await sabe('A01'); await sabe('A02');                    // mitad del N1 del tema 40
    await sabe('B01', { stability: 3, reps: 2 });            // aprendiendo con 2 repasos: cuenta
    await sabe('B02', { stability: 3, reps: 1 });            // un solo repaso: no cuenta
    let e = (await one('select public._exam_coverage($1, $2) j', [U, NOW])).j;
    assert.equal(e.cubierto, Number((4.8 * 0.65 * 0.5 + 1.2 * 0.65 * 0.5).toFixed(1)));
    // 60 días después, el aprendiendo de estabilidad 3 se ha olvidado (débil) y deja de contar.
    e = (await one(`select public._exam_coverage($1, $2::timestamptz + interval '60 days') j`, [U, NOW])).j;
    assert.ok(e.cubierto < 2.0, JSON.stringify(e));
    await db.exec(`update user_concept_state set last_grade = 1 where concept_id = 'A01'`);
    e = (await one('select public._exam_coverage($1, $2) j', [U, NOW])).j;
    assert.equal(e.cubierto, Number((4.8 * 0.65 * 0.25 + 1.2 * 0.65 * 0.5).toFixed(1)));
  });

  await test('el resumen de un tema concreto no lleva «examen»; sin sesión, error', async () => {
    await seed(1, 'A', 2);
    const p = await one('select public.get_concept_progress(1) j');
    assert.equal(p.j.examen, undefined);
    await db.query("select set_config('request.jwt.claim.sub','',false)");
    await assert.rejects(db.query('select public.get_concept_progress(null)'), /not_authenticated/);
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [U]);
  });

  await test('_exam_coverage no se puede llamar desde el cliente', async () => {
    const acl = (await one(`select proacl::text a from pg_proc where oid = 'public._exam_coverage(uuid,timestamptz)'::regprocedure`)).a ?? '';
    assert.ok(!/(^|[{,])(anon|authenticated)=/.test(acl) && !/(^|[{,])=X/.test(acl), acl);
  });

  await test('idempotente y con guardia', async () => {
    await db.exec(migration('66_ruta_peso_examen.sql'));
    assert.equal(await hash(SES), H66);
    const def = (await one(`select pg_get_functiondef('${SES}'::regprocedure) d`)).d;
    await db.exec(def.replace('fresh0 AS (', 'fresh0 AS ( -- cambio ajeno\n'));
    await assert.rejects(db.exec(migration('66_ruta_peso_examen.sql')), /no es la versión esperada/);
    await assert.rejects(db.exec(migration('66_ruta_peso_examen_down.sql')), /no es la versión esperada/);
    await db.exec(def);
  });

  await test('marcha atrás exacta y reaplicable', async () => {
    await db.exec(migration('66_ruta_peso_examen_down.sql'));
    assert.equal(await hash(SES), H56);
    assert.equal(await hash(PROG), HPROG);
    assert.deepEqual(await contract(), contratoAntes);
    assert.equal((await one(`select count(*)::int n from information_schema.columns where table_name = 'topics' and column_name = 'peso_examen'`)).n, 0);
    assert.equal((await one(`select count(*)::int n from pg_proc where proname = '_exam_coverage'`)).n, 0);
    await db.exec(migration('66_ruta_peso_examen.sql'));
    assert.equal(await hash(SES), H66);
    assert.equal(await hash(PROG), HPROG66);
  });

  console.log(`\n${passed} pruebas en verde`);
} catch (error) {
  console.error(error);
  process.exit(1);
}
