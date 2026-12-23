// Prueba de la revisión de las preguntas antiguas del tema 30 (planes especiales de la CAEX)
// en Postgres en memoria: carga los cuatro planes en borrador, aplica el fichero de vínculos
// (vincular, corregir, retirar_duplicada, despublicar, mantener) con registro y comprueba
// que la vuelta atrás con qa_changes_20260923 deja las preguntas como estaban.
//
// Los ficheros de preguntas inéditas y el de vínculos NO están en este repositorio público
// (AGENTS.md): se leen de TEMA30_DIR. Si no están, la prueba se omite.
//
//   npm i --no-save @electric-sql/pglite
//   TEMA30_DIR=/ruta/tema30 node supabase/tests/vinculos_tema30.pglite.mjs
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { strict as assert } from 'node:assert';

const read = (f) => readFileSync(new URL(`../migrations/${f}`, import.meta.url), 'utf8');
const py = (...a) => execFileSync('python3', a, { encoding: 'utf8', maxBuffer: 1e8 });
const DIR = process.env.TEMA30_DIR ?? 'data/tema30';
const PLANES = ['inuncaex', 'transcaex', 'radiocaex', 'plasismex'].map((p) => `${DIR}/${p}.json`);
const VINC = `${DIR}/vinculos-produccion-tema30.json`;
if (![...PLANES, VINC].every(existsSync)) {
  console.log(`omitida: faltan los ficheros del tema 30 en ${DIR} (TEMA30_DIR)`);
  process.exit(0);
}
const carga = PLANES.map((c) => py('scripts/cargar_conceptos.py', c, '--estado', 'borrador', '--compacto')).join('\n');
const vinculos = py('scripts/aplicar_vinculos.py', VINC);
const mapa = JSON.parse(readFileSync(VINC, 'utf8'));
const por = (a) => mapa.preguntas.filter((e) => e.accion === a).map((e) => e.question_id);
const db = new PGlite();
const one = async (s, p = []) => (await db.query(s, p)).rows[0];
const n = async (s, p = []) => Number((await one(s, p)).n);
let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log('ok -', name); };

await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth;
  create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
  create table public.topics (id serial primary key, convocatoria_id int, numero int, nombre text not null);
  insert into public.topics (id, convocatoria_id, numero, nombre) values (1, 1, 1, 'Constitución Española'), (9, 1, 30, 'Tema 30');
  create table public.users_app (id uuid primary key);
  create table public.questions (id bigserial primary key, topic_id int references topics(id), enunciado text not null,
    opciones jsonb not null, correcta char(1) not null, explicacion text, fuente_normativa text, estado text default 'borrador',
    nivel int default 1, origen_tipo text, origen_archivo text, hash_dedupe text,
    veces_respondida int default 0, veces_acertada int default 0);
  create table public.question_reports (id bigserial primary key, question_id bigint, user_id uuid, categoria text);
  create table public.qa_changes_20260923 (id bigserial primary key, question_id bigint, campo text, valor_anterior text,
    motivo text, created_at timestamptz default now());
`);
await db.exec(read('09_motor_conceptos_v1.sql'));
// Réplica de las preguntas antiguas (contenido ficticio, ids reales), publicadas, nivel 1 y sin concepto.
for (const e of mapa.preguntas) {
  await db.query(`insert into questions (id, topic_id, enunciado, opciones, correcta, estado, nivel)
    values ($1, 9, 'Pregunta', '[{"letra":"a","texto":"A"},{"letra":"b","texto":"B"},{"letra":"c","texto":"C"}]', 'c', 'publicada', 1)`,
    [e.question_id]);
}
await db.exec(`select setval('questions_id_seq', 100000)`);
const foto = `select md5(string_agg(id || estado || nivel::text || coalesce(concept_id,'') || opciones::text || correcta, ',' order by id)) h
  from questions where hash_dedupe is null`;
const antes = (await one(foto)).h;

await test('el fichero de vínculos cubre cada pregunta una sola vez y con acciones conocidas', async () => {
  const ids = mapa.preguntas.map((e) => e.question_id);
  assert.equal(new Set(ids).size, ids.length);
  const conocidas = ['vincular', 'corregir', 'retirar_duplicada', 'despublicar', 'mantener', 'reubicar'];
  assert.deepEqual(mapa.preguntas.filter((e) => !conocidas.includes(e.accion)), []);
  for (const e of mapa.preguntas) assert.ok(e.motivo, `motivo vacío en ${e.question_id}`);
});

await test('aplica la revisión tras cargar los planes en borrador', async () => {
  await db.exec(carga);
  await db.exec(vinculos);
  const vinc = [...por('vincular'), ...por('corregir')];
  assert.equal(await n(`select count(*) n from questions where id = any($1) and concept_id is not null and nivel = 2 and estado = 'publicada'`, [vinc]), vinc.length);
  assert.equal(await n(`select count(*) n from questions where id = any($1) and estado = 'duplicada'`, [por('retirar_duplicada')]), por('retirar_duplicada').length);
  assert.equal(await n(`select count(*) n from questions where id = any($1) and estado = 'borrador'`, [por('despublicar')]), por('despublicar').length);
  const quietas = [...por('mantener'), ...por('reubicar')];
  assert.equal(await n(`select count(*) n from questions where id = any($1) and estado = 'publicada' and concept_id is null and nivel = 1`, [quietas]), quietas.length);
  for (const e of mapa.preguntas.filter((x) => x.accion === 'corregir' && x.cambios?.correcta)) {
    assert.equal((await one(`select correcta from questions where id = $1`, [e.question_id])).correcta, e.cambios.correcta);
  }
  assert.equal(await n(`select count(*) n from questions where hash_dedupe is not null and estado <> 'borrador'`), 0, 'lo nuevo sigue en borrador');
});

await test('la vuelta atrás con el registro deja las preguntas antiguas como estaban', async () => {
  await db.exec(`
    update questions q set concept_id = nullif(split_part(l.valor_anterior,'|',1),''), nivel = nullif(split_part(l.valor_anterior,'|',2),'')::int
      from qa_changes_20260923 l where l.question_id = q.id and l.campo = 'concept_id|nivel' and l.motivo like 'revisión tema 30%';
    update questions q set estado = l.valor_anterior from qa_changes_20260923 l
      where l.question_id = q.id and l.campo = 'estado' and l.motivo like 'revisión tema 30%';
    update questions q set opciones = l.valor_anterior::jsonb from qa_changes_20260923 l
      where l.question_id = q.id and l.campo = 'opciones' and l.motivo like 'revisión tema 30%';
    update questions q set correcta = l.valor_anterior from qa_changes_20260923 l
      where l.question_id = q.id and l.campo = 'correcta' and l.motivo like 'revisión tema 30%';`);
  assert.equal((await one(foto)).h, antes);
});

console.log(`\n${passed} pruebas superadas`);
