// Prueba de la migración 68 (consultas del alumno) en PGlite.
//   npm i --no-save @electric-sql/pglite && node supabase/tests/consultas_68.pglite.mjs
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const read = (f) => readFileSync(new URL(`../migrations/${f}`, import.meta.url), 'utf8');
const db = new PGlite();
const A = '00000000-0000-0000-0000-00000000000a';
const B = '00000000-0000-0000-0000-00000000000b';
await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated;
  grant usage on schema public to anon, authenticated;
  insert into auth.users values ('${A}'), ('${B}');
`);
const sql = read('68_consultas_alumnos.sql');
await db.exec(sql);
await db.exec(sql); // idempotente

const como = async (uid, q, params, role = 'authenticated') => {
  await db.exec(`set request.jwt.claim.sub = '${uid}'; set role ${role}`);
  try { return await db.query(q, params); } finally { await db.exec('reset role'); }
};
const enviar = (uid, mensaje, motivo = 'Temario y estudio', role) =>
  como(uid, 'select public.enviar_consulta($1, $2, $3) r', [motivo, mensaje, 'Tema 3'], role);

assert.equal((await enviar(A, '  Duda sobre el artículo 2  ')).rows[0].r.status, 'received');
assert.equal((await como(A, 'select mensaje from public.consultas')).rows[0].mensaje, 'Duda sobre el artículo 2');
assert.equal((await como(B, 'select * from public.consultas')).rows.length, 0, 'otro alumno no la ve');
await assert.rejects(() => enviar('', 'sin sesión'), /not_authenticated/);
await assert.rejects(() => enviar(A, 'anónimo', undefined, 'anon'), /permission denied/);
await assert.rejects(() => enviar(A, ' a  '), /invalid_arguments/);
await assert.rejects(() => enviar(A, 'x'.repeat(2001)), /invalid_arguments/);
await assert.rejects(() => enviar(A, 'mensaje válido', 'Otro'), /invalid_arguments/);
await assert.rejects(() => como(A, `insert into public.consultas(user_id, motivo, mensaje) values ('${B}', 'Temario y estudio', 'directa')`), /permission denied/);
await assert.rejects(() => como(A, 'delete from public.consultas'), /permission denied/);
for (let i = 0; i < 9; i++) await enviar(A, `consulta ${i + 2}`);
await assert.rejects(() => enviar(A, 'la undécima'), /rate_limited/);
assert.equal((await enviar(B, 'otro alumno sí puede')).rows[0].r.status, 'received');
await db.exec(`delete from auth.users where id = '${A}'`);
assert.equal((await db.query('select count(*)::int n from public.consultas')).rows[0].n, 1, 'borrar la cuenta borra sus consultas');
await db.exec(read('68_consultas_alumnos_down.sql'));
assert.equal((await db.query(`select to_regclass('public.consultas') t`)).rows[0].t, null);
await db.exec(sql);
console.log('ok - consultas 68');
