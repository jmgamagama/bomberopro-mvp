// Solo QA. Perfil local desechable y navegación táctil, sin backend ni cuentas.
const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const base = 'http://127.0.0.1:4318';

async function tanda(engine) {
  const profile = mkdtempSync(join(tmpdir(), 'tanda-'));
  let ctx;
  const log = msg => console.log(engine.name(), msg);
  async function abrir() {
    ctx = await engine.launchPersistentContext(profile, {
      viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true,
      serviceWorkers: 'block', timezoneId: 'Europe/Madrid',
    });
    ctx.setDefaultTimeout(12000);
    await ctx.route('**/*', route => new URL(route.request().url()).origin === base
      ? route.continue() : route.abort());
    const p = ctx.pages()[0] || await ctx.newPage();
    await p.clock.setFixedTime(new Date('2026-12-20T12:00:00Z'));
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
    try { await tanda(engine); }
    catch (error) { console.error(engine.name(), error); process.exitCode = 1; }
  }
})();
