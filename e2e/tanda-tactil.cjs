// Solo QA. Perfil local desechable y navegación táctil, sin backend ni cuentas.
const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const base = 'http://127.0.0.1:4318';

async function tanda(engine, errores = false) {
  const profile = mkdtempSync(join(tmpdir(), 'tanda-'));
  let ctx;
  const log = msg => console.log(engine.name(), msg);
  async function abrir(fecha = '2026-12-20T12:00:00Z') {
    ctx = await engine.launchPersistentContext(profile, {
      viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true,
      serviceWorkers: 'block', timezoneId: 'Europe/Madrid',
    });
    ctx.setDefaultTimeout(12000);
    await ctx.route('**/*', route => new URL(route.request().url()).origin === base
      ? route.continue() : route.abort());
    const p = ctx.pages()[0] || await ctx.newPage();
    await p.clock.setFixedTime(new Date(fecha));
    await p.addInitScript(() => {
      localStorage.setItem('mira_onboarding_v1', JSON.stringify({ outcome: 'skipped', at: new Date().toISOString() }));
    });
    await p.goto(base + '/');
    await p.locator('#btn-exit-demo').waitFor();
    return p;
  }
  async function iniciar(p, retomar) {
    await p.locator('#mobile-tab-mas').tap();
    await p.locator('#mas-sesion_diaria').tap();
    const boton = p.locator('#btn-start-daily-session:enabled');
    assert.equal((await boton.innerText()).includes('Retomar'), retomar);
    await boton.tap();
    await p.locator('#btn-reveal-recall').waitFor();
  }
  async function responder(p, grade) {
    await p.locator('#btn-reveal-recall').tap();
    await p.locator('#btn-grade-' + grade).tap();
  }
  const estado = p => p.evaluate(() => ({
    posicion: JSON.parse(localStorage.getItem('dailyRecallPending_v1:demo')),
    notas: JSON.parse(localStorage.getItem('mira_recall_registro_v1:demo')).e,
    srs: JSON.parse(localStorage.getItem('mira_recall_srs_v1:demo')).d,
  }));
  const pregunta = p => p.locator('#daily-session-root h2').innerText();
  try {
    if (errores === 'dominio') {
      // Dos recuerdos espaciados aún no garantizan siete días de intervalo.
      const casos = [[0, 2, 1, 0], [1, 2, 3, 0], [4, 2, 8, 1], [12, 1, 10, 0], [22, 2, 24, 1]];
      let primera, clave;
      for (const [i, [dia, nota, intervalo, dominio]] of casos.entries()) {
        const fecha = new Date(Date.UTC(2026, 11, 20 + dia, 12)).toISOString();
        const p = await abrir(fecha);
        await iniciar(p, false);
        if (!i) primera = await pregunta(p);
        assert.ok(await pregunta(p) === primera, 'No aparece la misma ficha al vencer');
        await responder(p, nota);
        await p.locator('#btn-reveal-recall').waitFor();
        const { notas, srs } = await estado(p);
        if (!i) clave = notas[0].slice(1, 3);
        assert.ok(notas.every(n => n[1] === clave[0] && n[2] === clave[1]));
        assert.deepEqual(notas.map(n => n[3]), casos.slice(0, i + 1).map(c => c[1]));
        const datos = srs[clave[0]][clave[1]];
        assert.equal(datos[0], intervalo);
        assert.equal(datos[2], Date.UTC(2026, 11, 20 + dia) / 86400000 + intervalo);
        assert.equal(datos[6], nota);
        await ctx.close();
        const vuelta = await abrir(fecha);
        await vuelta.locator('#btn-tu-progreso').tap();
        const texto = await vuelta.locator('#progreso-resumen').innerText();
        assert.match(texto, new RegExp('^Dominas ' + dominio + ' de '));
        const semana = vuelta.locator('#evolucion-semanal tbody tr').last();
        assert.equal(await semana.locator('td').last().innerText(), String(dominio));
        if (nota === 1) assert.match(texto, /Tras una duda/);
        log('OK dominio D+' + dia + ' intervalo ' + intervalo + ' resumen y semana ' + dominio);
        await ctx.close();
      }
      return;
    }
    if (errores) {
      // Horario peninsular. El primer cambio de día ocurre dentro de la misma fecha UTC.
      const fechas = ['2026-12-20T23:55:00+01:00', '2026-12-21T00:05:00+01:00',
        '2026-12-22T12:00:00+01:00', '2026-12-23T12:00:00+01:00'];
      let inicial, clave;
      for (const [dia, fecha] of fechas.entries()) {
        const p = await abrir(fecha);
        await iniciar(p, false);
        if (!dia) inicial = await pregunta(p);
        else assert.ok(await pregunta(p) === inicial, 'No se recuperó la ficha al vencer');
        const nota = dia < 2 ? 0 : 2;
        await responder(p, nota);
        await p.locator('#btn-reveal-recall').waitFor();
        const { posicion, notas, srs } = await estado(p);
        assert.equal(notas.length, dia + 1);
        assert.equal(posicion.keys.length, posicion.total - 1);
        // La posición pertenece a la tanda actual. El registro y el SRS abarcan todos los días.
        assert.deepEqual(posicion.grades, nota === 0 ? [1, 0, 0] : [0, 0, 1]);
        assert.deepEqual(notas.map(n => n[3]), [0, 0, 2, 2].slice(0, dia + 1));
        assert.deepEqual(notas.map(n => n[0]), fechas.slice(0, dia + 1).map((_, i) => Date.UTC(2026, 11, 20 + i) / 86400000));
        const tarjetas = Object.entries(srs).flatMap(([deck, cards]) =>
          Object.entries(cards).map(([id, datos]) => ({ key: JSON.stringify([deck, id]), datos })));
        assert.equal(tarjetas.length, 1);
        if (!dia) clave = tarjetas[0].key;
        assert.ok(notas.every(n => JSON.stringify([n[1], n[2]]) === clave), 'Historial de otra ficha');
        assert.ok(tarjetas[0].key === clave, 'Cambió la identidad de la ficha');
        const [intervalo, , vence, , aciertos, fallos, ultima, fechaNota] = tarjetas[0].datos;
        assert.equal(fechaNota, Date.UTC(2026, 11, 20 + dia) / 86400000);
        assert.equal(ultima, nota);
        assert.equal(fallos, Math.min(2, dia + 1));
        assert.equal(aciertos, Math.max(0, dia - 1));
        assert.equal(intervalo, dia === 3 ? 3 : 1);
        assert.equal(vence, fechaNota + intervalo);
        const proxima = await pregunta(p);
        assert.ok(proxima !== inicial);
        log('OK D+' + dia + ' nota ' + nota + ' intervalo ' + intervalo);
        await ctx.close();
        if (!dia || dia === 3) {
          const vuelta = await abrir(fecha);
          await iniciar(vuelta, true);
          assert.ok(await pregunta(vuelta) === proxima, 'No se recuperó la siguiente ficha');
          assert.equal((await estado(vuelta)).notas.length, dia + 1);
          await ctx.close();
        }
      }
      return;
    }
    let p = await abrir();
    await iniciar(p, false);
    await responder(p, 1);
    await p.locator('#btn-reveal-recall').waitFor();
    const siguiente = await pregunta(p);
    const guardado = await estado(p);
    const total = guardado.posicion.total;
    assert.ok(Number.isInteger(total) && total >= 2 && total <= 100);
    assert.equal(guardado.notas.length, 1);
    assert.equal(guardado.posicion.keys.length, total - 1);
    await p.locator('#daily-session-root').getByRole('button', { name: 'Salir', exact: true }).tap();
    await p.locator('#daily-session-root').waitFor({ state: 'detached' });
    await ctx.close();
    p = await abrir();
    assert.ok(JSON.stringify(await estado(p)) === JSON.stringify(guardado), 'Estado alterado al reabrir');
    await iniciar(p, true);
    assert.ok(await pregunta(p) === siguiente, 'Ficha distinta al retomar');
    log('OK primera reapertura y segunda ficha');
    for (let i = 1; i < total; i++) await responder(p, 2);
    const resumen = await p.locator('#daily-session-grades').innerText();
    assert.equal(resumen.trim(), 'La sabías: ' + (total - 1) + ' · Dudosas: 1 · No la sabías: 0');
    const final = await estado(p);
    assert.equal(final.posicion, null);
    assert.equal(final.notas.length, total);
    await ctx.close();
    p = await abrir();
    assert.ok(JSON.stringify(await estado(p)) === JSON.stringify(final), 'Estado alterado tras completar');
    log('OK segunda reapertura sin posición pendiente, notas y SRS intactos. Total ' + total);
  } finally {
    await ctx?.close();
    rmSync(profile, { recursive: true, force: true });
  }
}

(async () => {
  for (const engine of [webkit, chromium]) {
    try { await tanda(engine); await tanda(engine, true); await tanda(engine, 'dominio'); }
    catch (error) { console.error(engine.name(), error); process.exitCode = 1; }
  }
})();
