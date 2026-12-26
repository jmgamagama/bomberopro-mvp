// Solo QA. Perfil local desechable y navegación táctil, sin backend ni cuentas.
const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const base = process.env.QA_CUENTA === '1' ? 'http://127.0.0.1:4319' : 'http://127.0.0.1:4318';

async function tanda(engine, errores = false) {
  const profile = mkdtempSync(join(tmpdir(), 'tanda-'));
  let ctx;
  const log = msg => console.log(engine.name(), msg);
  async function abrir(fecha = '2026-12-20T12:00:00Z') {
    ctx = await engine.launchPersistentContext(profile, {
      ...(errores === 'suspension' ? { headless: false, ignoreDefaultArgs: ['--disable-backgrounding-occluded-windows'] } : {}),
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
    if (errores === 'sin-indexeddb') {
      const p = await abrir();
      await p.evaluate(() => {
        window.denegacionesQA = 0;
        Object.defineProperty(window, 'indexedDB', { configurable: true, get() {
          window.denegacionesQA++;
          throw new DOMException('QA', 'SecurityError');
        } });
      });
      await iniciar(p, false);
      await responder(p, 1);
      await p.locator('#btn-reveal-recall').waitFor();
      assert.ok(await p.evaluate(() => window.denegacionesQA > 0));
      const una = await estado(p);
      assert.equal(una.notas.length, 1);
      assert.deepEqual(una.posicion.grades, [0, 1, 0]);
      const segunda = await pregunta(p);
      await p.locator('#daily-session-root').getByRole('button', { name: 'Salir', exact: true }).tap();
      await p.locator('#daily-session-root').waitFor({ state: 'detached' });
      await p.reload();
      await p.locator('#btn-exit-demo').waitFor();
      await iniciar(p, true);
      assert.equal(await pregunta(p), segunda);
      assert.deepEqual(await estado(p), una);
      log('OK IndexedDB denegado al leer, una nota y segunda ficha exacta tras recargar');
      return;
    }
    if (errores === 'almacenamiento' || errores === 'sin-reintento') {
      // Solo en el documento de prueba. Fallos selectivos de las escrituras locales del invitado.
      let p = await abrir();
      const bloquear = (metodo, clave) => p.evaluate(([metodo, clave]) => {
        const original = Storage.prototype[metodo];
        Storage.prototype[metodo] = function (key, ...args) {
          if (this === localStorage && key === clave) {
            if (metodo === 'removeItem') throw new DOMException('Bloqueado', 'SecurityError');
            throw new DOMException('Lleno', 'QuotaExceededError');
          }
          return original.call(this, key, ...args);
        };
        window.restaurarQA = () => { Storage.prototype[metodo] = original; };
      }, [metodo, clave]);
      const restaurar = () => p.evaluate(() => window.restaurarQA());
      const posicion = 'dailyRecallPending_v1:demo';
      await iniciar(p, false);
      await responder(p, 2);
      await p.locator('#btn-reveal-recall').waitFor();
      const una = await estado(p);
      assert.equal(una.notas.length, 1);
      const segunda = await pregunta(p);
      await bloquear('setItem', 'mira_recall_srs_v1:demo');
      await responder(p, 1);
      await p.locator('#recall-save-error').filter({ hasText: 'almacenamiento local está lleno' }).waitFor();
      assert.ok(await pregunta(p) === segunda, 'Avanzó sin guardar la respuesta');
      for (const n of [0, 1, 2]) assert.ok(await p.locator('#btn-grade-' + n).isDisabled());
      assert.deepEqual(await estado(p), una);
      if (errores === 'sin-reintento') {
        // La respuesta que no se pudo grabar debe volver a pedirse.
        await ctx.close();
        p = await abrir();
        await iniciar(p, true);
        assert.ok(await pregunta(p) === segunda, 'Se perdió la ficha aún sin valorar');
        assert.deepEqual(await estado(p), una);
        await bloquear('setItem', posicion);
        await responder(p, 1);
        await p.getByRole('button', { name: 'Reintentar guardar la posición', exact: true }).waitFor();
        const parcial = await estado(p);
        assert.deepEqual(parcial.posicion, una.posicion);
        assert.deepEqual(parcial.notas.map(n => n[3]), [2, 1]);
        const terceraPendiente = await pregunta(p);
        // Esta vez la nota sí se guardó. No debe repetirse aunque persista la posición anterior.
        await ctx.close();
        p = await abrir();
        await p.locator('#btn-sesion-hoy').filter({ hasText: 'Retomar mi plan de hoy' }).tap();
        await p.locator('#btn-reveal-recall').waitFor();
        assert.ok(await pregunta(p) === terceraPendiente, 'Se repitió la segunda ficha ya valorada');
        assert.deepEqual(await estado(p), parcial);
        const cantidad = una.posicion.total;
        assert.equal(cantidad, 30);
        await responder(p, 2);
        await p.locator('#btn-reveal-recall').waitFor();
        const reparada = await estado(p);
        assert.deepEqual(reparada.posicion.keys, una.posicion.keys.slice(2));
        assert.equal(reparada.posicion.partial, true);
        assert.deepEqual(reparada.notas.map(n => n[3]), [2, 1, 2]);
        log('OK sin reintentar, vuelve la ficha sin nota y se omite la ya valorada con posición antigua');
        for (let i = 3; i < cantidad - 1; i++) await responder(p, 2);
        await p.locator('#btn-reveal-recall').waitFor();
        const ultima = await estado(p);
        assert.equal(ultima.posicion.keys.length, 1);
        await bloquear('removeItem', posicion);
        await responder(p, 2);
        await p.getByRole('button', { name: 'Reintentar cierre', exact: true }).waitFor();
        await p.getByText(/^Resumen parcial/).waitFor();
        const completo = await estado(p);
        assert.deepEqual(completo.posicion, ultima.posicion);
        assert.equal(completo.notas.length, cantidad);
        assert.equal(new Set(completo.notas.map(n => JSON.stringify([n[1], n[2]]))).size, cantidad);
        assert.deepEqual(completo.notas.slice(0, 3), reparada.notas);
        await ctx.close();
        p = await abrir();
        await p.locator('#mobile-tab-mas').tap();
        await p.locator('#mas-sesion_diaria').tap();
        await p.locator('#btn-start-daily-session:enabled').filter({ hasText: 'Empezar sesión de recuerdo' }).waitFor();
        const reabierta = await estado(p);
        assert.deepEqual(reabierta.notas, completo.notas);
        assert.deepEqual(reabierta.srs, completo.srs);
        log('OK cierre sin reintentar, resumen parcial explícito, 30 notas únicas y sin ofrecer retomar la última');
        return;
      }
      await restaurar();
      await bloquear('setItem', posicion);
      await p.getByRole('button', { name: 'Reintentar guardado', exact: true }).tap();
      const reintento = p.getByRole('button', { name: 'Reintentar guardar la posición', exact: true });
      await reintento.waitFor();
      const dos = await estado(p);
      assert.deepEqual(dos.notas.map(n => n[3]), [2, 1]);
      assert.deepEqual(dos.posicion, una.posicion);
      const tercera = await pregunta(p);
      await restaurar();
      await reintento.tap();
      await reintento.waitFor({ state: 'detached' });
      const guardado = await estado(p);
      assert.deepEqual(guardado.notas, dos.notas);
      assert.deepEqual(guardado.srs, dos.srs);
      assert.deepEqual(guardado.posicion.keys, una.posicion.keys.slice(1));
      assert.deepEqual(guardado.posicion.grades, [0, 1, 1]);
      await ctx.close();
      p = await abrir();
      await iniciar(p, true);
      assert.ok(await pregunta(p) === tercera, 'No se recuperó la tercera ficha');
      assert.deepEqual(await estado(p), guardado);
      log('OK cuota agotada en respuesta y posición, dos notas sin duplicar y tercera ficha tras reapertura');
      const total = guardado.posicion.total;
      for (let i = 2; i < total - 1; i++) await responder(p, 2);
      await p.locator('#btn-reveal-recall').waitFor();
      const antes = await estado(p);
      assert.equal(antes.posicion.keys.length, 1);
      await bloquear('removeItem', posicion);
      await responder(p, 2);
      const cierre = p.getByRole('button', { name: 'Reintentar cierre', exact: true });
      await cierre.waitFor();
      const pendiente = await estado(p);
      assert.deepEqual(pendiente.posicion, antes.posicion);
      assert.equal(pendiente.notas.length, total);
      await restaurar();
      await cierre.tap();
      await cierre.waitFor({ state: 'detached' });
      assert.deepEqual(await estado(p), { ...pendiente, posicion: null });
      assert.equal((await p.locator('#daily-session-grades').innerText()).trim(),
        'La sabías: ' + (total - 1) + ' · Dudosas: 1 · No la sabías: 0');
      await ctx.close();
      p = await abrir();
      assert.deepEqual(await estado(p), { ...pendiente, posicion: null });
      log('OK cierre bloqueado y recuperado, sin repetir la nota final tras reabrir, total ' + total);
      return;
    }
    if (errores === 'pausa') {
      // Treinta fallos en pantalla, una semana sin abrir la app y tres sesiones cortas.
      const clave = n => JSON.stringify(n.slice(1, 3));
      let p = await abrir();
      await iniciar(p, false);
      for (let i = 0; i < 30; i++) await responder(p, 0);
      await p.locator('#daily-session-grades').waitFor();
      const inicial = await estado(p);
      const deuda = new Set(inicial.notas.map(clave));
      assert.equal(deuda.size, 30);
      assert.ok(inicial.notas.every(n => n[3] === 0));
      await ctx.close();
      const vistas = new Set();
      for (const [j, esperadas] of [12, 12, 6].entries()) {
        p = await abrir('2026-12-27T12:00:00Z');
        await p.locator('#mobile-tab-mas').tap();
        await p.locator('#mas-sesion_diaria').tap();
        const corta = p.getByRole('radio', { name: '10 min', exact: true });
        if (!j) await corta.tap();
        assert.equal(await corta.getAttribute('aria-checked'), 'true');
        await p.locator('#btn-start-daily-session:enabled').tap();
        for (let i = 0; i < 15; i++) await responder(p, 2);
        await p.locator('#daily-session-grades').waitFor();
        const { posicion, notas } = await estado(p);
        assert.equal(posicion, null);
        assert.equal(notas.length, 30 + 15 * (j + 1));
        assert.deepEqual(notas.slice(0, 30), inicial.notas);
        const tanda = notas.slice(-15);
        assert.ok(tanda.every(n => n[3] === 2 && n[0] === inicial.notas[0][0] + 7));
        const recuperadas = tanda.filter(n => deuda.has(clave(n))).length;
        assert.equal(recuperadas, esperadas);
        for (const n of tanda) vistas.add(clave(n));
        assert.equal(vistas.size, 15 * (j + 1));
        log('OK pausa de siete días, tanda ' + (j + 1) + ', fallos recuperados ' + recuperadas + ', nuevas ' + (15 - recuperadas));
        await ctx.close();
      }
      assert.ok([...deuda].every(k => vistas.has(k)));
      return;
    }
    const denegada = errores === 'turnos-sin-idb';
    const congelar = errores === 'suspension';
    const mixta = congelar || errores === 'sin-idb-primera' || errores === 'sin-idb-segunda';
    const bloquearPrimera = congelar || denegada || errores === 'sin-idb-primera';
    const bloquearSegunda = denegada || errores === 'sin-idb-segunda';
    const antigua = errores === 'lectura-antigua' || denegada || mixta;
    if (errores === 'turnos' || antigua) {
      const bloquear = () => Object.defineProperty(window, 'indexedDB', { get() {
        throw new DOMException('QA', 'SecurityError');
      } }) && true;
      const p = await abrir();
      if (bloquearPrimera) await p.evaluate(bloquear);
      await iniciar(p, false);
      await responder(p, 1);
      await p.locator('#btn-reveal-recall').waitFor();
      const una = await estado(p);
      const otra = await ctx.newPage();
      await otra.clock.setFixedTime(new Date('2026-12-20T12:00:00Z'));
      await otra.goto(base + '/');
      await otra.locator('#btn-exit-demo').waitFor();
      if (bloquearSegunda) await otra.evaluate(bloquear);
      await iniciar(otra, true);
      assert.ok(await pregunta(p) === await pregunta(otra));
      // El tercer documento retiene el turno real hasta que ambas respuestas estén en cola.
      const control = await ctx.newPage();
      await control.goto(base + '/');
      const retener = () => control.evaluate(() => new Promise((ok, fail) => {
        navigator.locks.request('mira:daily-recall', () => new Promise(fin => {
          window.liberar = fin;
          ok(true);
        })).catch(fail);
      }));
      const liberar = () => control.evaluate(() => window.liberar());
      const cola = n => control.waitForFunction(async esperado =>
        (await navigator.locks.query()).pending.filter(l => l.name === 'mira:daily-recall').length === esperado,
        n, { polling: 50, timeout: 4000 });
      // Preparar ambas vistas antes del turno para que la revelación no consuma la espera del guardado.
      for (const vista of [otra, p]) {
        await vista.bringToFront();
        await vista.locator('#btn-reveal-recall').tap();
        await vista.locator('#btn-grade-0').waitFor();
      }
      for (const vista of [p, otra]) {
        await vista.evaluate(() => {
          window.escriturasQA = [];
          const guardar = Storage.prototype.setItem;
          Storage.prototype.setItem = function (key, value) {
            const result = guardar.call(this, key, value);
            if (key === 'dailyRecallPending_v1:demo')
              window.escriturasQA.push(JSON.parse(value)?.grades);
            return result;
          };
        });
      }
      if (antigua) {
        // Solo en el segundo documento. Mantener el estado que vio al abrir,
        // sin tocar los Web Locks ni la base transaccional del navegador.
        await otra.evaluate(() => {
          const leer = Storage.prototype.getItem;
          const anterior = new Map(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)]));
          window.lecturasQA = 0;
          Storage.prototype.getItem = function (k) {
            if (this !== localStorage) return leer.call(this, k);
            if (k === 'dailyRecallPending_v1:demo') window.lecturasQA++;
            return anterior.get(k) ?? null;
          };
          window.restaurarQA = () => { Storage.prototype.getItem = leer; };
        });
      }
      await retener();
      const desde = Date.now();
      await p.locator('#btn-grade-2').tap();
      await cola(1);
      await otra.bringToFront();
      await otra.locator('#btn-grade-0').tap();
      await cola(2);
      assert.ok(require('node:util').isDeepStrictEqual(una, await estado(p)));
      if (antigua) await otra.evaluate(() => { window.lecturasQA = 0; });
      await liberar();
      log('turnos hasta liberar (ms) ' + (Date.now() - desde));
      try {
        await otra.getByRole('alert').filter({ hasText: 'El progreso ha cambiado' }).waitFor();
      } finally {
        if (antigua) await otra.evaluate(() => window.restaurarQA());
        for (const [i, vista] of [p, otra].entries()) {
          const actual = await estado(vista);
          const escrituras = await vista.evaluate(() => window.escriturasQA);
          log('turno ' + i + ' ' + JSON.stringify({ escrituras, notas: actual.notas.length,
            grades: actual.posicion?.grades, alertas: await vista.getByRole('alert').count() }));
        }
      }
      assert.deepEqual(await otra.evaluate(() => window.escriturasQA), []);
      await p.bringToFront();
      await p.locator('#btn-reveal-recall').waitFor();
      const dos = await estado(p);
      assert.equal(dos.notas.length, 2);
      assert.deepEqual(dos.posicion.grades, [0, 1, 1]);
      assert.deepEqual(dos.posicion.keys, una.posicion.keys.slice(1));
      if (antigua) {
        assert.ok(await otra.evaluate(() => window.lecturasQA > 0));
        if (denegada || mixta) {
          const reservas = () => control.evaluate(async () =>
            (await navigator.locks.query()).held.filter(l => l.name === 'mira:daily-view:demo').map(l => l.mode));
          const tercera = await pregunta(p);
          if (mixta) {
            assert.deepEqual(await reservas(), [bloquearPrimera ? 'exclusive' : 'shared']);
            if (congelar) {
              const cdp = await ctx.newCDPSession(p);
              await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: false });
              await p.evaluate(() => {
                window.cicloQA = [];
                for (const evento of ['freeze', 'resume']) {
                  document.addEventListener(evento, () => window.cicloQA.push(evento));
                }
              });
              await otra.bringToFront();
              log('visibilidad antes de congelar ' + await p.evaluate(() => document.visibilityState));
              assert.equal(await p.evaluate(() => document.visibilityState), 'hidden');
              try {
                await cdp.send('Page.setWebLifecycleState', { state: 'frozen' });
                assert.deepEqual(await reservas(), ['exclusive']);
                assert.deepEqual(await estado(otra), dos);
              } finally {
                await cdp.send('Page.setWebLifecycleState', { state: 'active' });
                await cdp.detach();
              }
              await p.bringToFront();
              log('eventos ' + await p.evaluate(() => window.cicloQA.join(',')));
              await p.waitForFunction(() => window.cicloQA.includes('resume'));
              assert.deepEqual(await p.evaluate(() => window.cicloQA), ['freeze', 'resume']);
              assert.equal(await pregunta(p), tercera);
              assert.deepEqual(await estado(p), dos);
              log('OK freeze/resume con reserva exclusiva y conflicto pendiente');
            }
            await p.locator('#daily-session-root').getByRole('button', { name: 'Salir', exact: true }).tap();
            await p.locator('#daily-session-root').waitFor({ state: 'detached' });
            await control.waitForFunction(async () =>
              !(await navigator.locks.query()).held.some(l => l.name === 'mira:daily-view:demo'));
            assert.deepEqual(await estado(p), dos);
          } else {
            await p.close();
          }
          await otra.bringToFront();
          await otra.locator('#daily-session-root').getByRole('button', { name: 'Volver a Inicio' }).tap();
          await otra.locator('#daily-session-root').waitFor({ state: 'detached' });
          await iniciar(otra, true);
          assert.equal(await pregunta(otra), tercera);
          assert.deepEqual(await estado(otra), dos);
          await responder(otra, 0);
          await otra.locator('#btn-reveal-recall').waitFor();
          const trasCierre = await estado(otra);
          assert.deepEqual(trasCierre.posicion.grades, [1, 1, 1]);
          assert.equal(trasCierre.notas.length, 3);
          assert.deepEqual(await reservas(), [bloquearSegunda ? 'exclusive' : 'shared']);
          assert.deepEqual(trasCierre.posicion.keys, dos.posicion.keys.slice(1));
          log('OK reserva liberada, tercera ficha exacta y nota única ' + errores);
        }
        log('OK lectura antigua forzada, conflicto sin segunda escritura ' + errores);
        return;
      }
      log('OK turnos, dos notas opuestas en cola real, solo se aplica la primera');
      await retener();
      await responder(p, 0);
      await cola(1);
      await p.getByText(/La respuesta sigue sin guardarse/).waitFor();
      await cola(0);
      await liberar();
      assert.ok(require('node:util').isDeepStrictEqual(dos, await estado(p)));
      await p.getByRole('button', { name: 'Reintentar guardado', exact: true }).tap();
      await p.locator('#btn-reveal-recall').waitFor();
      const tres = await estado(p);
      assert.equal(tres.notas.length, 3);
      assert.deepEqual(tres.posicion.grades, [1, 1, 1]);
      assert.deepEqual(tres.posicion.keys, dos.posicion.keys.slice(1));
      log('OK turnos, espera agotada, reintento único sin nota tardía');
      return;
    }
    if (errores === 'fuente') {
      let p = await abrir();
      await p.locator('#mobile-tab-mas').tap();
      await p.locator('#mas-sesion_diaria').tap();
      const lista = p.locator('#daily-session-preferred:enabled');
      const tema = lista.locator('option:enabled').filter({ hasText: /Constitución Española/i }).first();
      await lista.selectOption(await tema.getAttribute('value'));
      await p.locator('#btn-start-daily-session:enabled').tap();
      await responder(p, 2);
      for (let i = 1; i < 30; i++) {
        await p.locator('#btn-reveal-recall').waitFor();
        const ficha = await pregunta(p);
        const antes = await estado(p);
        await p.locator('#btn-reveal-recall').tap();
        await p.locator('#btn-grade-2').waitFor();
        const enlace = p.locator('#daily-session-root a[href*="BOE-A-1978-31229#a"]');
        if (!(await enlace.count())) {
          await p.locator('#btn-grade-2').tap();
          continue;
        }
        const url = new URL(await enlace.getAttribute('href'));
        assert.equal(url.origin, 'https://www.boe.es');
        assert.equal(url.searchParams.get('id'), 'BOE-A-1978-31229');
        assert.match(url.hash, /^#a\d+$/);
        const articulo = url.hash.slice(2);
        const esquema = p.locator('[data-ver-esquema="' + url.hash.slice(1) + '"]');
        await esquema.tap();
        await p.getByTestId('foco-material').filter({ hasText: 'Desde esta ficha: Artículo ' + articulo + ',' }).waitFor();
        await p.locator('[data-resaltado]').waitFor();
        await p.getByRole('button', { name: 'Volver a la ficha' }).tap();
        await p.locator('#btn-grade-2').waitFor();
        assert.ok(await pregunta(p) === ficha);
        assert.ok(require('node:util').isDeepStrictEqual(antes, await estado(p)));
        await ctx.close();
        p = await abrir();
        await iniciar(p, true);
        assert.ok(await pregunta(p) === ficha);
        await responder(p, 2);
        // El toque puede terminar antes de que Web Locks complete el guardado.
        await p.locator('#btn-reveal-recall').waitFor();
        const despues = await estado(p);
        assert.equal(despues.notas.length, antes.notas.length + 1);
        assert.deepEqual(despues.posicion.keys, antes.posicion.keys.slice(1));
        log('OK fuente CE art. ' + articulo + ', resaltado, vuelta sin nota, cierre y una valoración al retomar');
        return;
      }
      assert.fail('Sin enlace de artículo de la Constitución en la tanda preferente');
    }
    if (errores === 'ritmo') {
      // Reloj local controlado. Sin inyectar historial ni modificar las preferencias fuera de la UI.
      const origen = Date.parse('2026-12-20T12:00:00Z');
      let p = await abrir();
      const portada = async () => {
        await p.locator('#mobile-tab-mas').tap();
        await p.locator('#mas-sesion_diaria').tap();
        await p.locator('#btn-start-daily-session:enabled').waitFor();
      };
      const detalle = () => p.locator('#daily-session-minutos-detalle').innerText();
      const cuenta = () => p.locator('#daily-session-count').innerText();
      await portada();
      await p.getByRole('radio', { name: '10 min', exact: true }).tap();
      assert.match(await detalle(), /10 min ≈ 15 fichas .*40 s por ficha/);
      assert.equal(await cuenta(), '15');
      await p.locator('#btn-start-daily-session').tap();
      for (let i = 1; i <= 10; i++) {
        await p.locator('#btn-reveal-recall').waitFor();
        await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))));
        await p.clock.setFixedTime(new Date(origen + i * 60000));
        await responder(p, 2);
        await p.locator('#btn-reveal-recall').waitFor();
        const actual = await estado(p);
        assert.equal(actual.notas.length, i);
        assert.equal(actual.notas.at(-1)[6], 60000);
        assert.equal(actual.posicion.total, 15);
        assert.equal(actual.posicion.keys.length, 15 - i);
      }
      const pendiente = await estado(p);
      const siguiente = await pregunta(p);
      // Cierre sin pulsar Salir y reapertura después de una hora de inactividad.
      await ctx.close();
      p = await abrir(new Date(origen + 70 * 60000).toISOString());
      await p.locator('#btn-sesion-hoy').filter({ hasText: 'Retomar mi plan de hoy' }).waitFor();
      assert.match(await p.locator('#sesion-hoy-texto').innerText(), /5 fichas .*unos 5 min/);
      await portada();
      assert.match(await detalle(), /10 min ≈ 10 fichas .*60 s por ficha/);
      assert.equal(await cuenta(), '5');
      const retomar = p.locator('#btn-start-daily-session').filter({ hasText: 'Retomar' });
      await retomar.tap();
      await p.locator('#btn-reveal-recall').waitFor();
      assert.ok(await pregunta(p) === siguiente, 'Se perdió la ficha once');
      assert.deepEqual(await estado(p), pendiente);
      for (let i = 0; i < 5; i++) await responder(p, 2);
      assert.equal((await p.locator('#daily-session-grades').innerText()).trim(),
        'La sabías: 15 · Dudosas: 0 · No la sabías: 0');
      const cierre = await estado(p);
      assert.equal(cierre.posicion, null);
      assert.equal(cierre.notas.length, 15);
      assert.equal(new Set(cierre.notas.map(n => JSON.stringify([n[1], n[2]]))).size, 15);
      assert.deepEqual(cierre.notas.slice(0, 10), pendiente.notas);
      await ctx.close();
      p = await abrir('2026-12-21T12:00:00Z');
      await portada();
      assert.equal(await cuenta(), '10');
      await p.locator('#btn-start-daily-session').tap();
      await responder(p, 2);
      await p.locator('#btn-reveal-recall').waitFor();
      const manana = await estado(p);
      assert.equal(manana.posicion.total, 10);
      assert.equal(manana.posicion.keys.length, 9);
      assert.equal(manana.notas.length, 16);
      log('OK ritmo de 60 s, cierre abrupto, 5 pendientes tras una hora, 15 únicas y nueva tanda D+1 de 10');
      return;
    }
    if (errores === 'corta') {
      // Día 0. Crear deuda real desde la interfaz, sin inyectar fichas ni notas.
      let p = await abrir();
      await iniciar(p, false);
      const fallada = await pregunta(p);
      await responder(p, 0);
      await p.locator('#btn-reveal-recall').waitFor();
      const primera = await estado(p);
      assert.equal(primera.posicion.total, 30);
      const [, deck, id] = primera.notas[0];
      const clave = JSON.stringify([deck, id]);
      for (let i = 1; i < 30; i++) await responder(p, 2);
      await p.locator('#daily-session-grades').waitFor();
      const ayer = await estado(p);
      assert.equal(ayer.notas.length, 30);
      assert.equal(ayer.posicion, null);
      await ctx.close();

      const fecha = '2026-12-21T12:00:00Z';
      p = await abrir(fecha);
      await p.locator('#mobile-tab-mas').tap();
      await p.locator('#mas-sesion_diaria').tap();
      const minutos = p.getByRole('radio', { name: '10 min', exact: true });
      await minutos.tap();
      assert.equal(await minutos.getAttribute('aria-checked'), 'true');
      await p.locator('#btn-start-daily-session:enabled').tap();
      await responder(p, 2);
      await p.locator('#btn-reveal-recall').waitFor();
      const tandaCorta = await estado(p);
      assert.equal(tandaCorta.posicion.total, 15);
      assert.equal(tandaCorta.posicion.keys.at(-1), clave);
      for (let i = 1; i < 14; i++) await responder(p, 2);
      await p.locator('#btn-reveal-recall').waitFor();
      const antes = await estado(p);
      assert.deepEqual(antes.posicion.keys, [clave]);
      assert.equal(antes.notas.length, 44);
      assert.ok(await pregunta(p) === fallada, 'Falta el fallo de ayer');
      await p.locator('#daily-session-root').getByRole('button', { name: 'Salir', exact: true }).tap();
      await p.locator('#daily-session-root').waitFor({ state: 'detached' });
      await ctx.close();

      p = await abrir(fecha);
      await p.locator('#btn-sesion-hoy').filter({ hasText: 'Retomar mi plan de hoy' }).tap();
      await p.locator('#btn-reveal-recall').waitFor();
      assert.deepEqual(await estado(p), antes);
      assert.ok(await pregunta(p) === fallada, 'El fallo cambió al retomar');
      await responder(p, 2);
      const resumen = await p.locator('#daily-session-grades').innerText();
      assert.equal(resumen.trim(), 'La sabías: 15 · Dudosas: 0 · No la sabías: 0');
      const final = await estado(p);
      assert.equal(final.posicion, null);
      assert.equal(final.notas.length, 45);
      assert.deepEqual(final.notas.slice(0, 44), antes.notas);
      assert.equal(new Set(final.notas.slice(30).map(n => JSON.stringify([n[1], n[2]]))).size, 15);
      assert.deepEqual(final.notas.at(-1).slice(0, 4), [primera.notas[0][0] + 1, deck, id, 2]);
      assert.equal(final.srs[deck][id][2], primera.notas[0][0] + 2);
      log('OK 30 a 15 fichas, fallo D+1 retomado desde Inicio tras cierre y 45 notas, siguiente repaso D+2');
      return;
    }
    if (errores === 'pestanas') {
      const home = await abrir();
      const boton = home.locator('#btn-sesion-hoy');
      await boton.filter({ hasText: 'Empezar mi plan de hoy' }).waitFor();
      const otra = await ctx.newPage();
      await otra.goto(base + '/');
      await otra.locator('#btn-exit-demo').waitFor();
      await iniciar(otra, false);
      await responder(otra, 1);
      await otra.locator('#btn-reveal-recall').waitFor();
      const segunda = await pregunta(otra);
      const guardado = await estado(otra);
      assert.equal(guardado.notas.length, 1);
      await home.bringToFront();
      await boton.filter({ hasText: 'Retomar mi plan de hoy' }).waitFor();
      for (const [key, value] of [
        ['mira_minutos_dia_v1:demo', '10'],
        ['mira_fecha_examen_v1:demo', '2027-01-15'],
      ]) {
        await otra.evaluate(([k, v]) => {
          if (localStorage.getItem(k) !== null) throw new Error('Preferencia previa inesperada');
          localStorage.setItem(k, v);
        }, [key, value]);
        await boton.filter({ hasText: 'Empezar mi plan de hoy' }).waitFor();
        await otra.evaluate(k => localStorage.removeItem(k), key);
        await boton.filter({ hasText: 'Retomar mi plan de hoy' }).waitFor();
      }
      log('OK preferencias de minutos y fecha en dos pestañas');
      await boton.tap();
      await home.locator('#btn-reveal-recall').waitFor();
      assert.ok(await pregunta(home) === segunda, 'No se recuperó la segunda ficha');
      assert.deepEqual(await estado(home), guardado);
      await responder(home, 2);
      await home.locator('#btn-reveal-recall').waitFor();
      const final = await estado(home);
      assert.equal(final.notas.length, 2);
      assert.deepEqual(final.posicion.grades, [0, 1, 1]);
      assert.deepEqual(final.posicion.keys, guardado.posicion.keys.slice(1));
      log('OK Inicio en dos pestañas, segunda ficha exacta y dos notas sin duplicar');
      const tercera = await pregunta(home);
      const rechazarNotaAntigua = async (p, esperado) => {
        await p.bringToFront();
        await responder(p, 0);
        const root = p.locator('#daily-session-root');
        await root.getByRole('alert').filter({ hasText: 'El progreso ha cambiado' }).waitFor();
        assert.deepEqual(await estado(p), esperado);
        await root.getByRole('button', { name: 'Volver a Inicio', exact: true }).tap();
        await root.waitFor({ state: 'detached' });
        assert.deepEqual(await estado(p), esperado);
      };
      // La pestaña antigua intenta marcar como fallada la segunda ficha ya valorada.
      await rechazarNotaAntigua(otra, final);
      const retomar = otra.locator('#btn-sesion-hoy').filter({ hasText: 'Retomar mi plan de hoy' });
      await retomar.tap();
      await otra.locator('#btn-reveal-recall').waitFor();
      assert.ok(await pregunta(otra) === tercera, 'La pestaña antigua no recuperó la tercera ficha');
      await otra.locator('#btn-reveal-recall').tap();
      await home.evaluate(() => localStorage.setItem('mira_minutos_dia_v1:demo', '10'));
      await otra.locator('#btn-grade-2').tap();
      const aviso = otra.locator('#daily-session-root');
      await aviso.getByRole('alert').filter({ hasText: 'Las preferencias han cambiado. No se guardó esta respuesta.' }).waitFor();
      assert.deepEqual(await estado(otra), final);
      await aviso.getByRole('button', { name: 'Volver a Inicio', exact: true }).tap();
      await aviso.waitFor({ state: 'detached' });
      await otra.locator('#btn-sesion-hoy').filter({ hasText: 'Empezar mi plan de hoy' }).waitFor();
      await home.evaluate(() => localStorage.removeItem('mira_minutos_dia_v1:demo'));
      await retomar.tap();
      await otra.locator('#btn-reveal-recall').waitFor();
      assert.equal(await pregunta(otra), tercera);
      assert.deepEqual(await estado(otra), final);
      log('OK cambio de minutos con ficha abierta, nota rechazada y tercera ficha intacta');
      const total = final.posicion.total;
      assert.ok(Number.isInteger(total) && total >= 3 && total <= 100);
      for (let i = 2; i < total; i++) await responder(otra, 2);
      const resumen = await otra.locator('#daily-session-grades').innerText();
      assert.equal(resumen.trim(), 'La sabías: ' + (total - 1) + ' · Dudosas: 1 · No la sabías: 0');
      const completo = await estado(otra);
      assert.equal(completo.posicion, null);
      assert.equal(completo.notas.length, total);
      // Con la posición ya eliminada, la otra pestaña tampoco puede reabrir la tanda.
      await rechazarNotaAntigua(home, completo);
      await home.locator('#sesion-hoy-texto').filter({ hasText: 'Hoy ya has hecho tu sesión' }).waitFor();
      assert.equal(await home.getByRole('button', { name: 'Retomar mi plan de hoy' }).count(), 0);
      log('OK dos notas atrasadas rechazadas, recuperación en tercera ficha y cierre sin reabrir, total ' + total);
      return;
    }
    if (errores === 'inicio') {
      const anoche = '2026-12-31T22:59:00Z';
      let p = await abrir(anoche);
      await iniciar(p, false);
      await responder(p, 1);
      await p.locator('#btn-reveal-recall').waitFor();
      const guardado = await estado(p);
      await ctx.close();
      p = await abrir(anoche);
      const boton = p.locator('#btn-sesion-hoy');
      await boton.filter({ hasText: 'Retomar mi plan de hoy' }).waitFor();
      await p.clock.setFixedTime(new Date('2026-12-31T23:01:00Z'));
      await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
      await boton.filter({ hasText: 'Empezar mi plan de hoy' }).waitFor();
      assert.deepEqual(await estado(p), guardado);
      await boton.tap();
      await p.locator('#btn-reveal-recall').waitFor();
      await responder(p, 2);
      await p.locator('#btn-reveal-recall').waitFor();
      const nuevo = await estado(p);
      assert.equal(nuevo.notas.length, 2);
      assert.deepEqual(nuevo.posicion.grades, [0, 0, 1]);
      assert.notEqual(nuevo.posicion.context, guardado.posicion.context);
      log('OK Inicio tras medianoche, nueva tanda sin perder historial ni sumar notas de ayer');
      return;
    }
    if (errores === 'medianoche') {
      const despues = '2026-12-31T23:01:00Z';
      let p = await abrir('2026-12-31T22:59:00Z');
      await iniciar(p, false);
      await responder(p, 1);
      await p.locator('#btn-reveal-recall').waitFor();
      const antes = await estado(p);
      const total = antes.posicion.total;
      assert.ok(total >= 3 && total <= 100);
      await p.clock.setFixedTime(new Date(despues));
      await responder(p, 2);
      await p.locator('#btn-reveal-recall').waitFor();
      const siguiente = await pregunta(p);
      const guardado = await estado(p);
      assert.equal(guardado.notas.length, 2);
      assert.notEqual(guardado.posicion.context, antes.posicion.context);
      assert.deepEqual(guardado.posicion.keys, antes.posicion.keys.slice(1));
      await p.locator('#daily-session-root').getByRole('button', { name: 'Salir', exact: true }).tap();
      await p.locator('#daily-session-root').waitFor({ state: 'detached' });
      await ctx.close();
      p = await abrir(despues);
      await iniciar(p, true);
      assert.ok(await pregunta(p) === siguiente, 'Orden alterado al cruzar medianoche');
      for (let i = 2; i < total; i++) await responder(p, 2);
      const resumen = await p.locator('#daily-session-grades').innerText();
      assert.equal(resumen.trim(), 'La sabías: ' + (total - 1) + ' · Dudosas: 1 · No la sabías: 0');
      const final = await estado(p);
      assert.equal(final.posicion, null);
      assert.equal(final.notas.length, total);
      log('OK medianoche Madrid, reapertura en tercera ficha y desglose completo de ' + total);
      return;
    }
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

async function repasoCuenta(engine, recuperar = false, examen = false) {
  const browser = await engine.launch();
  try {
    const alternar = examen === 'alternar';
    const actividadB = [];
    const reanudar = examen === 'reanudar' || alternar;
    const pendienteNota = examen === 'pendiente-nota';
    const teclado = examen === 'teclado' || reanudar || pendienteNota;
    const ctx = await browser.newContext(teclado ? {
      viewport: { width: 1280, height: 640 }, serviceWorkers: 'block'
    } : { viewport: { width: 360, height: 740 },
      isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    ctx.setDefaultTimeout(10000);
    const user = { id: '00000000-0000-4000-8000-00000000000a', email: 'a@example.test',
      aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {} };
    const larga = examen === 'lectura';
    const perdida = examen === 'perdida';
    const limite = examen === 'hora-respuesta' || examen === 'hora-confianza';
    const vigencia = perdida || limite ? 14400 : 3600;
    const sesion = { user, access_token: 'qa-ficticia', refresh_token: 'r', token_type: 'bearer',
      expires_in: vigencia, expires_at: Math.floor(Date.now() / 1000) + vigencia };
    const id = '9007199254740993';
    const entregas = [], respuestas = [], intentos = [];
    const otra = { ...user, id: user.id.slice(0, -1) + 'b', email: 'b@example.test' };
    const envios = [];
    const examenId = '00000000-0000-4000-8000-000000000033';
    const correcciones = [];
    const caducado = examen === 'caducado';
    let inicios = 0;
    const salida = examen === 'salida';
    const corte = examen === 'corte';
    const completo = examen === 'completo' || corte || perdida;
    let resultadoGuardado;
    const solicitudes = [], registros = new Map();
    let reabierto = false;
    const ids = completo ? Array.from({ length: 55 }, (_, i) => String(BigInt(id) + BigInt(i))) : [id, '9007199254740995'];
    const tema = i => i < 15 && completo ? 35 + i % 6 : 1 + i % 34;
    const preguntas = ids.map((qid, i) => ({
      id: qid, microconcept_id: 'tema-' + tema(i), nivel: i % 3 + 1, type: 'test_literal',
      question: 'Simulacro ficticio ' + i + (larga ? '. En el ejercicio se indican varias condiciones de acceso y salida para los equipos participantes.'.repeat(3) : ''),
      options: ['Correcta QA', 'Incorrecta QA', 'Alternativa QA'].map(op =>
        op + (larga ? '. El equipo confirma la ubicación del punto de encuentro y la disponibilidad de los recursos asignados.'.repeat(2) : '')),
      fuente: 'Referencia QA ' + i, tema: { numero: tema(i), titulo: 'Tema ficticio' }
    }));
    let etapa = 'inicial';
    let pendiente = true;
    let confirmar;
    const guardado = new Promise(resolve => { confirmar = resolve; });
    await ctx.route('**/*', async route => {
      const req = route.request();
      const url = new URL(req.url());
      if (url.origin === base) return route.continue();
      if (url.origin !== 'http://127.0.0.1:54321') return route.abort();
      console.log(engine.name(), req.method(), url.pathname);
      if (req.method() === 'OPTIONS') return route.fulfill({ status: 204 });
      const json = data => route.fulfill({ json: data });
      if ((reanudar || pendienteNota) && url.pathname === '/auth/v1/logout') return route.fulfill({ status: 204 });
      if ((reanudar || pendienteNota) && url.pathname === '/auth/v1/token' && url.searchParams.get('grant_type') === 'password')
        return json(alternar && req.postDataJSON().email === otra.email
          ? { ...sesion, user: otra, access_token: 'qa-b' } : sesion);
      if (url.pathname === '/auth/v1/user') return json(req.headers().authorization === 'Bearer qa-b' ? otra : user);
      const fn = url.pathname.split('/').pop();
      if (fn === 'get_concept_progress') return json({ total: 1, por_aprender: 1, aprendiendo: 0,
        debil: 0, dominado: 0, consolidado: 0, vencidos: 0, dominio_ponderado: null });
      if (examen && ['begin_exam_session_v3', 'grade_exam_v3', 'record_attempt_v2'].includes(fn)) {
        if (alternar && req.headers().authorization === 'Bearer qa-b') {
          actividadB.push(fn);
          if (fn !== 'begin_exam_session_v3') return route.fulfill({ status: 403, json: {} });
          return json({session_id: '00000000-0000-4000-8000-000000000035',
            questions: preguntas.map((q, i) => ({...q, id: String(701 + i), question: 'Segundo perfil QA ' + i}))});
        }
        if (req.headers().authorization !== 'Bearer qa-ficticia') return route.fulfill({ status: 403, json: {} });
        if (fn === 'begin_exam_session_v3') {
          inicios++;
          return json({ session_id: inicios === 1 ? examenId : '00000000-0000-4000-8000-000000000034', questions: preguntas });
        }
        const params = req.postDataJSON();
        if (fn === 'record_attempt_v2') {
          if (corte) {
            solicitudes.push(params);
            const key = params.p_client_attempt_id;
            if (registros.has(key)) return json({ status: 'duplicate', attempt_id: registros.get(key) });
            registros.set(key, registros.size + 1);
            envios.push(params);
            // Dejar en vuelo la confirmación 17 hasta que la página se cierre.
            if (!reabierto && registros.size === 17) return;
            return json({ status: 'saved', attempt_id: registros.size });
          }
          envios.push(params);
          return json({ status: 'saved', attempt_id: envios.length });
        }
        correcciones.push(params);
        if ((perdida || pendienteNota) && resultadoGuardado) {
          if (JSON.stringify(params) !== JSON.stringify(correcciones[0]))
            return route.fulfill({ status: 409, json: { code: '23505', message: 'exam_already_submitted' } });
          return json({ ...resultadoGuardado, status: 'duplicate' });
        }
        if (caducado && params.p_delivery_session_id === examenId)
          return route.fulfill({ status: 403, json: { code: '42501', message: 'question_session_expired' } });
        const detalle = params.p_answers.map(a => ({ ...a, acierto: a.respuesta === 'Correcta QA',
          correct_answer: 'Correcta QA', explanation: 'Explicación ficticia del simulacro' }));
        if (perdida) {
          resultadoGuardado = { detalle, total: detalle.length, aciertos: detalle.filter(d => d.acierto).length };
          return route.abort('failed');
        }
        if (pendienteNota) {
          resultadoGuardado = { detalle, total: detalle.length, aciertos: detalle.filter(d => d.acierto).length };
          await guardado;
        }
        if (salida) await guardado;
        if (completo || salida || caducado || limite || teclado) return json({ status: 'saved', detalle, total: detalle.length,
          aciertos: detalle.filter(d => d.acierto).length });
        return json({ status: correcciones.length === 1 ? 'saved' : 'duplicate',
          detalle: correcciones.length === 1 ? detalle.slice(0, 1) : detalle.reverse() });
      }
      if (fn === 'record_attempt_v2') {
        const params = req.postDataJSON();
        if (recuperar) {
          envios.push({ etapa, params, propia: req.headers().authorization === 'Bearer qa-ficticia' });
          // El servidor ficticio recibió el intento, pero se perdió su confirmación.
          if (etapa === 'inicial') return route.abort('failed');
          return json({ status: 'duplicate', attempt_id: 1 });
        }
        const { p_question_id, p_respuesta } = params;
        intentos.push([p_question_id, p_respuesta]);
        if (p_respuesta === 'Correcta QA') await guardado;
        pendiente = p_respuesta !== 'Correcta QA';
        return json({ status: 'saved', attempt_id: intentos.length });
      }
      if (!['begin_error_session_v3', 'submit_question_answer_v3'].includes(fn)) return json([]);
      if (req.headers().authorization !== 'Bearer qa-ficticia') return route.fulfill({ status: 403, json: {} });
      const body = req.postDataJSON();
      if (fn === 'begin_error_session_v3') {
        const session_id = '00000000-0000-4000-8000-' + String(entregas.length + 1).padStart(12, '0');
        entregas.push(session_id);
        return json({ session_id, questions: pendiente ? [{ id, delivery_session_id: session_id,
          microconcept_id: 'tema-1', level: 'N1', type: 'test_literal', question: 'Pregunta ficticia pendiente',
          options: ['Correcta QA', 'Incorrecta QA', 'Alternativa QA'], fuente: 'Fuente ficticia',
          tema: { numero: 1, titulo: 'Tema ficticio' }, motivo: 'error', fallado_at: '2026-11-01T10:00:00Z' }] : [] });
      }
      respuestas.push([body.p_question_id, body.p_delivery_session_id, body.p_respuesta]);
      if (body.p_question_id !== id || body.p_delivery_session_id !== entregas.at(-1))
        return route.fulfill({ status: 403, json: { message: 'question_not_in_session' } });
      return json({ status: 'saved', question_id: id, acierto: body.p_respuesta === 'Correcta QA',
        correct_answer: 'Correcta QA', explanation: 'Explicación de prueba QA' });
    });
    await ctx.addInitScript(({ sesion, otra }) => {
      const s = location.search === '?perfil=b' ? { ...sesion, user: otra, access_token: 'qa-b' } : sesion;
      window.addEventListener('bomberopro:save-state', e => { window.qaEstado = e.detail.state; });
      localStorage.setItem('sb-127-auth-token', JSON.stringify(s));
      localStorage.setItem('mira_onboarding_v1', JSON.stringify({ outcome: 'started', at: new Date().toISOString() }));
    }, { sesion, otra });
    let p = await ctx.newPage();
    p.on('requestfailed', req => console.log(engine.name(), 'failed', new URL(req.url()).pathname));
    await p.goto(base + '/');
    await p.getByRole('button', { name: 'Salir (cerrar sesión)' }).waitFor();
    if (examen) {
      const inicio = Date.now();
      if (!completo || perdida) await p.clock.setFixedTime(new Date(inicio));
      if (teclado) await p.locator('#nav-btn-simulacro').press('Enter');
      else await p.locator('#mobile-tab-simulacro').tap();
      // Simular el primer toque al volver de segundo plano antes del próximo tick.
      if (limite) await p.evaluate(() => {
        const programar = window.setInterval.bind(window);
        window.setInterval = (fn, ms, ...args) => {
          if (ms !== 1000 || typeof fn !== 'function') return programar(fn, ms, ...args);
          return programar(() => {
            if (!window.qaPausa) fn(...args);
          }, ms);
        };
      });
      const lote = examen === 'completo' ? p.waitForResponse(r =>
        r.url().split('?')[0] === 'http://127.0.0.1:54321/rest/v1/rpc/begin_exam_session_v3' &&
        r.request().method() === 'POST') : null;
      if (teclado) {
        await p.locator('#btn-start-exam').press('Enter');
        const tabular = async id => {
          await p.keyboard.press('Tab');
          assert.equal(await p.evaluate(() => document.activeElement.id), id);
        };
        const elegidas = [];
        for (let i = 1; i <= 2; i++) {
          await p.getByText('Pregunta ' + i + ' de 2', { exact: true }).waitFor();
          const titulo = p.locator('#mock-question-text');
          const texto = await titulo.innerText();
          const q = preguntas.find(item => item.question === texto.trim());
          assert.ok(q);
          const foco = await p.evaluate(() => document.activeElement.id || document.activeElement.tagName);
          console.log(engine.name(), 'teclado pregunta', i, 'foco', foco);
          assert.equal(foco, 'mock-question-text');
          assert.equal(await p.getByRole('group', {name: texto, exact: true}).count(), 1);
          assert.ok(await titulo.evaluate(el => {
            const r = el.getBoundingClientRect();
            return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + 10));
          }));
          await tabular('mock-option-0');
          await p.keyboard.press('Space');
          await p.locator('#mock-option-0[aria-pressed="true"]').waitFor();
          const opcion = await p.locator('#mock-option-0').innerText();
          const respuesta = q.options.find(t => opcion.includes(t));
          assert.ok(respuesta);
          elegidas.push({question_id: q.id, respuesta});
          for (const id of ['mock-option-1','mock-option-2','mock-conf-btn-baja','mock-conf-btn-media','mock-conf-btn-alta']) await tabular(id);
          await p.keyboard.press('Enter');
          await p.locator('#mock-conf-btn-alta[aria-pressed="true"]').waitFor();
          if (reanudar && i === 2) {
            const otraPagina = await ctx.newPage();
            await otraPagina.goto(base + '/');
            await otraPagina.getByRole('button', {name: 'Salir (cerrar sesión)'}).click();
            await p.bringToFront();
            await p.getByLabel(/correo/i).first().waitFor();
            assert.equal(await titulo.count(), 0);
            assert.equal(correcciones.length, 0);
            await otraPagina.close();
            if (alternar) {
              await p.getByLabel(/correo/i).first().fill(otra.email);
              await p.getByLabel('Contraseña', {exact:false}).first().fill('PruebaQA123');
              await p.getByRole('button', {name:/^Entrar$/}).press('Enter');
              await p.locator('#btn-start-exam').waitFor();
              assert.equal(await p.locator('#mock-recuperado,#mock-question-text').count(), 0);
              await p.locator('#btn-start-exam').press('Enter');
              await p.getByText('Pregunta 1 de 2', {exact:true}).waitFor();
              assert.match(await titulo.innerText(), /^Segundo perfil QA /);
              assert.equal(await p.locator('#active-exam-container [aria-pressed="true"]').count(), 0);
              await p.locator('#mock-option-1').press('Enter');
              await p.locator('#mock-conf-btn-baja').press('Enter');
              await p.locator('#mock-conf-btn-baja[aria-pressed="true"]').waitFor();
              const aviso = p.waitForEvent('dialog');
              const salidaB = p.getByRole('button', {name: 'Salir (cerrar sesión)'}).click();
              const dialogo = await aviso;
              assert.match(dialogo.message(), /simulacro sigue en curso/i);
              await dialogo.accept();
              await salidaB;
              await p.getByLabel(/correo/i).first().waitFor();
              assert.deepEqual(actividadB, ['begin_exam_session_v3']);
              console.log(engine.name(), 'perfil B sin datos de A, salida confirmada');
            }
            await p.clock.setFixedTime(new Date(inicio + 65000));
            await p.getByLabel(/correo/i).first().fill(user.email);
            await p.getByLabel('Contraseña', {exact:false}).first().fill('PruebaQA123');
            await p.getByRole('button', {name:/^Entrar$/}).press('Enter');
            if (alternar) {
              await p.locator('#mock-recuperado, #btn-start-exam').first().waitFor();
              console.log(engine.name(), 'retorno A', await p.locator('#mock-recuperado').count(), 'inicio nuevo', await p.locator('#btn-start-exam').count());
            }
            await p.locator('#mock-recuperado').waitFor();
            await p.getByText('Pregunta 2 de 2', {exact:true}).waitFor();
            assert.equal(await titulo.innerText(), texto);
            assert.equal(await p.locator('#mock-option-0[aria-pressed="true"]').innerText(), opcion);
            await p.locator('#mock-conf-btn-alta[aria-pressed="true"]').waitFor();
            assert.equal(inicios, 1);
            const focoRecuperado = await p.evaluate(() => document.activeElement.id || document.activeElement.tagName);
            console.log(engine.name(), 'recuperación foco', focoRecuperado, await p.getByRole('timer').innerText());
            assert.equal(focoRecuperado, 'mock-question-text');
            assert.match(await p.getByRole('timer').innerText(), /58:55$/);
            for (const id of ['mock-option-0','mock-option-1','mock-option-2','mock-conf-btn-baja','mock-conf-btn-media','mock-conf-btn-alta']) await tabular(id);
          }
          if (pendienteNota && i === 2) await p.clock.setFixedTime(new Date(inicio + 5000));
          await tabular('btn-mock-next');
          await p.keyboard.press('Enter');
        }
        if (pendienteNota) {
          const limite = Date.now() + 10000;
          while (!resultadoGuardado && Date.now() < limite) await new Promise(resolve => setTimeout(resolve, 25));
          assert.ok(resultadoGuardado);
          assert.ok(await p.locator('#btn-mock-next').isDisabled());
          const segunda = await ctx.newPage();
          await segunda.goto(base + '/');
          await segunda.getByRole('button', {name:'Salir (cerrar sesión)'}).click();
          await p.bringToFront();
          await p.getByLabel(/correo/i).first().waitFor();
          await segunda.close();
          await p.clock.setFixedTime(new Date(inicio + 65000));
          await p.getByLabel(/correo/i).first().fill(user.email);
          await p.getByLabel('Contraseña', {exact:false}).first().fill('PruebaQA123');
          await p.getByRole('button', {name:/^Entrar$/}).press('Enter');
          const boton = p.getByRole('button', {name:'Reintentar corrección', exact:true});
          await boton.waitFor();
          const tardia = p.waitForResponse(r => r.url().endsWith('/grade_exam_v3') && r.request().method() === 'POST');
          confirmar();
          assert.equal((await (await tardia).json()).status, 'saved');
          for (const selector of ['[id^="mock-option-"]', '[id^="mock-conf-btn-"]']) {
            const controles = p.locator(selector);
            assert.equal(await controles.count(), 3);
            assert.ok(await controles.evaluateAll(items => items.every(item => item.disabled)));
          }
          assert.equal(envios.length, 0);
          assert.equal(inicios, 1);
          assert.equal(correcciones.length, 1);
          const foco = await p.evaluate(() => document.activeElement.id || document.activeElement.tagName);
          console.log(engine.name(), 'nota pendiente foco', foco);
          assert.equal(foco, 'btn-mock-next');
          await p.keyboard.press('Enter');
        }
        await p.locator('#mock-result-title').waitFor();
        await p.waitForFunction(() => window.qaEstado === 'saved');
        assert.ok(await p.locator('[aria-labelledby="mock-result-title"]').evaluate(el => el === document.activeElement));
        const entregaTeclado = {p_delivery_session_id: examenId, p_answers: elegidas};
        assert.deepEqual(correcciones, pendienteNota ? [entregaTeclado, entregaTeclado] : [entregaTeclado]);
        assert.equal(envios.length, 2);
        if (pendienteNota) {
          assert.deepEqual(envios.map(e => e.p_question_id).sort(), elegidas.map(e => e.question_id).sort());
          assert.deepEqual(envios.map(e => e.p_tiempo_ms).sort(), [0,5000]);
          assert.equal(inicios, 1);
          console.log(engine.name(), 'OK nota pendiente, reintento idéntico, 2 registros y tiempos intactos');
        }
        if (reanudar) {
          assert.deepEqual(envios.map(e => e.p_confidence), ['alta','alta']);
          assert.equal(envios.find(e => e.p_question_id === elegidas[1].question_id).p_tiempo_ms, 65000);
          console.log(engine.name(), 'OK recuperación tras cierre en otra pestaña, dos respuestas y 65 s');
        }
        if (alternar) {
          assert.deepEqual(actividadB, ['begin_exam_session_v3']);
          await p.getByRole('button', {name: 'Salir (cerrar sesión)'}).click();
          await p.getByLabel(/correo/i).first().fill(otra.email);
          await p.getByLabel('Contraseña', {exact:false}).first().fill('PruebaQA123');
          await p.getByRole('button', {name:/^Entrar$/}).press('Enter');
          await p.locator('#btn-start-exam').waitFor();
          assert.equal(await p.locator('#mock-recuperado,#mock-question-text,#mock-result-title').count(), 0);
          assert.deepEqual(actividadB, ['begin_exam_session_v3']);
          assert.equal(inicios, 1);
          assert.equal(correcciones.length, 1);
          assert.equal(envios.length, 2);
          console.log(engine.name(), 'OK aislamiento A-B-A-B, solo se corrige A, B sin intento ni resultado');
        }
        console.log(engine.name(), 'OK teclado de inicio a resumen, dos respuestas guardadas');
        return;
      }
      await p.locator('#btn-start-exam').tap();
      if (limite) {
        await p.getByText('Pregunta 1 de 2', { exact: true }).waitFor();
        const titulo = await p.locator('#mock-question-text').innerText();
        const primera = preguntas.find(q => titulo.trim() === q.question);
        assert.ok(primera);
        const segunda = preguntas.find(q => q.id !== primera.id);
        await p.clock.setFixedTime(new Date(inicio + 3599999));
        const opcion = texto => p.locator('[id^="mock-option-"]').filter({ hasText: new RegExp(texto) });
        await opcion('Correcta QA').tap();
        await p.locator('#mock-conf-btn-alta').tap();
        await p.locator('#mock-conf-btn-alta[aria-pressed="true"]').waitFor();
        await p.evaluate(() => { window.qaPausa = true; });
        await p.clock.setFixedTime(new Date(inicio + 3600000));
        assert.equal(correcciones.length, 0);
        if (examen === 'hora-respuesta') await opcion('Incorrecta QA').tap();
        else await p.locator('#mock-conf-btn-media').tap();
        await p.locator('#mock-result-title').waitFor();
        await p.evaluate(() => { window.qaPausa = false; });
        await p.waitForFunction(() => window.qaEstado === 'saved');
        assert.equal(inicios, 1);
        assert.deepEqual(correcciones, [{ p_delivery_session_id: examenId, p_answers: [
          { question_id: primera.id, respuesta: 'Correcta QA' },
          { question_id: segunda.id, respuesta: '' },
        ] }]);
        assert.match(await p.locator('#mock-result-summary').textContent(), /Acierto 50 por ciento/);
        assert.equal(envios.length, 1);
        assert.equal(envios[0].p_question_id, primera.id);
        assert.equal(envios[0].p_respuesta, 'Correcta QA');
        assert.equal(envios[0].p_confidence, 'alta');
        assert.equal(envios[0].p_tiempo_ms, 3600000);
        assert.equal(envios[0].p_acierto, true);
        console.log(engine.name(), 'OK', examen, 'toque tardío descartado, alta intacta, un blanco, un registro a 3600 s');
        return;
      }
      if (completo) {
        const orden = [], esperadas = [];
        const recibidas = new Map();
        if (lote) {
          const rpc = await lote;
          assert.ok(rpc.ok());
          const datos = await rpc.json();
          assert.equal(datos.questions.length, 55);
          for (const item of datos.questions) recibidas.set(item.question, item.id);
          assert.equal(recibidas.size, 55);
        }
        for (let i = 0; i < 55; i++) {
          await p.getByText('Pregunta ' + (i + 1) + ' de 55', { exact: true }).waitFor();
          const titulo = await p.locator('#mock-question-text').innerText();
          const q = preguntas.find(item => titulo.trim() === item.question);
          assert.ok(q);
          if (lote) {
            const enunciado = p.locator('#mock-question-text');
            // No desplazar la pantalla para hacer pasar la prueba.
            await p.waitForFunction(() => {
              const el = document.getElementById('mock-question-text');
              if (!el || document.visibilityState !== 'visible') return false;
              for (let n = el; n; n = n.parentElement)
                if (Number(getComputedStyle(n).opacity) === 0) return false;
              const rect = el.getBoundingClientRect();
              return el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
            }, undefined, { timeout: 3000 });
            assert.ok(await enunciado.isVisible());
            assert.equal(recibidas.get((await enunciado.innerText()).trim()), q.id);
          }
          orden.push(q);
          const respuesta = i < 40 ? 'Correcta QA' : i >= 45 && i < 50 ? '' : 'Incorrecta QA';
          esperadas.push({ question_id: q.id, respuesta });
          if (respuesta) {
            await p.locator('[id^="mock-option-"]').filter({ hasText: new RegExp(respuesta) }).tap();
            await p.locator('#mock-conf-btn-alta').tap();
          }
          await p.locator('#btn-mock-next').tap();
        }
        assert.equal(new Set(orden.map(q => q.id)).size, 55);
        if (lote) console.log(engine.name(), 'OK visibilidad de 55 enunciados ficticios cotejados con RPC');
        assert.equal(orden.slice(0, 50).filter(q => q.tema.numero >= 35).length, 15);
        if (perdida) {
          await p.locator('#mock-exam-grade-error').waitFor();
          assert.ok(resultadoGuardado);
          assert.equal(correcciones.length, 1);
          assert.equal(envios.length, 0);
          assert.equal(await p.locator('#mock-result-title').count(), 0);
          await p.clock.setFixedTime(new Date(inicio + 121 * 60000));
          await p.getByRole('button', { name: 'Reintentar corrección' }).tap();
        }
        await p.locator('#mock-result-title').waitFor();
        const entrega = { p_delivery_session_id: examenId, p_answers: esperadas };
        assert.deepEqual(correcciones, perdida ? [entrega, entrega] : [entrega]);
        assert.match(await p.locator('#mock-result-summary').textContent(), /Nota 7,67 de 10\. Acierto 80 por ciento/);
        const filas = p.locator('#mock-fallos > ol > li');
        assert.equal(await filas.count(), 5);
        for (const [i, q] of orden.slice(40, 45).entries()) {
          await filas.nth(i).getByText((i + 1) + '. ' + q.question, { exact: true }).waitFor();
          await filas.nth(i).getByText('Fuente: ' + q.fuente, { exact: true }).first().waitFor();
        }
        const cola = 'bomberopro:pending-attempts:v1:' + user.id;
        let pendientes;
        if (corte) {
          const limite = Date.now() + 30000;
          while (solicitudes.length < 17 && Date.now() < limite) await new Promise(resolve => setTimeout(resolve, 50));
          assert.equal(solicitudes.length, 17);
          pendientes = await p.evaluate(k => JSON.parse(localStorage.getItem(k) || '[]'), cola);
          assert.equal(pendientes.length, 34);
          assert.equal(pendientes[0].key, solicitudes[16].p_client_attempt_id);
          await p.close();
          reabierto = true;
          p = await ctx.newPage();
          await p.goto(base + '/');
        }
        await p.waitForFunction(() => window.qaEstado === 'saved', null, { timeout: 30000 });
        if (corte) {
          assert.equal(await p.evaluate(k => localStorage.getItem(k), cola), null);
          assert.equal(correcciones.length, 1);
          assert.equal(solicitudes.length, 51);
          assert.deepEqual(solicitudes[17], solicitudes[16]);
          assert.deepEqual(solicitudes.slice(17).map(s => s.p_client_attempt_id), pendientes.map(e => e.key));
          console.log(engine.name(), 'OK corte 16 confirmados, 34 recuperados, un duplicate idéntico, cola vacía');
        }
        assert.equal(envios.length, 50);
        assert.equal(new Set(envios.map(e => e.p_client_attempt_id)).size, 50);
        assert.equal(new Set(envios.map(e => e.p_session_id)).size, 1);
        assert.ok(envios[0].p_session_id);
        for (const { question_id, respuesta } of esperadas) {
          const intento = envios.find(e => e.p_question_id === question_id);
          if (!respuesta) { assert.equal(intento, undefined); continue; }
          assert.equal(intento.p_nivel, preguntas.find(q => q.id === question_id).nivel);
          assert.equal(intento.p_modo, 'simulacro');
          assert.equal(intento.p_user_id, user.id);
          assert.equal(intento.p_respuesta, respuesta);
          assert.equal(intento.p_acierto, respuesta === 'Correcta QA');
        }
        if (perdida) {
          assert.equal(inicios, 1);
          assert.equal(await p.locator('#mock-exam-grade-error').count(), 0);
          console.log(engine.name(), 'OK pérdida de corrección, reintento idéntico a 121 min, duplicate, 50 registros únicos');
        }
        console.log(engine.name(), 'OK 50+5, 15 locales, 40 aciertos, 5 fallos, 5 blancos, 5 reservas falladas sin penalizar, 7,67/10, 5 fuentes y 50 registros');
        return;
      }
      if (larga) {
        const titulo = p.locator('#mock-question-text');
        await p.getByText('Pregunta 1 de 2', { exact: true }).waitFor();
        const inicial = await titulo.innerText();
        await p.locator('[id^="mock-option-"]').last().tap();
        await p.locator('#mock-conf-btn-alta').tap();
        const antes = await titulo.boundingBox();
        assert.ok(antes.y < 0, 'El caso debe exigir desplazamiento');
        await p.locator('#btn-mock-next').tap();
        await p.getByText('Pregunta 2 de 2', { exact: true }).waitFor();
        assert.notEqual(await titulo.innerText(), inicial);
        const visible = await p.waitForFunction(() => {
          const el = document.getElementById('mock-question-text');
          const r = el.getBoundingClientRect();
          return r.top >= 0 && el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + 10));
        }, undefined, {timeout: 3000}).then(() => true, error => {
          if (error.name !== 'TimeoutError') throw error;
          return false;
        });
        console.log(engine.name(), 'lectura móvil', JSON.stringify({antes, despues: await titulo.boundingBox(), visible}));
        assert.ok(visible, 'Falta el inicio de la segunda pregunta tras avanzar');
        assert.ok(await titulo.evaluate(el => el === document.activeElement));
        assert.equal(correcciones.length, 0);
        return;
      }
      const elegidas = [];
      for (let i = 0; i < 2; i++) {
        const titulo = await p.locator('#mock-question-text').innerText();
        const q = preguntas.find(item => titulo.includes(item.question));
        assert.ok(q);
        const respuesta = q.id === id ? 'Incorrecta QA' : 'Correcta QA';
        if (i === 1) await p.clock.setFixedTime(new Date(inicio + 4000));
        elegidas.push({ question_id: q.id, respuesta });
        await p.locator('[id^="mock-option-"]').filter({ hasText: new RegExp(respuesta) }).tap();
        await p.locator('#mock-conf-btn-alta').tap();
        await p.locator('#btn-mock-next').tap();
      }
      if (caducado) {
        await p.getByRole('alert').filter({ hasText: /simulacro ha caducado/i }).waitFor();
        assert.equal(await p.locator('#btn-mock-next, #mock-result-title').count(), 0);
        assert.equal(envios.length, 0);
        assert.equal(inicios, 1);
        assert.equal(correcciones.length, 1);
        await p.locator('#btn-start-exam').tap();
        await p.getByText('Pregunta 1 de 2', { exact: true }).waitFor();
        assert.equal(inicios, 2);
        assert.equal(await p.locator('#mock-exam-grade-error, #mock-recuperado, #active-exam-container [aria-pressed="true"]').count(), 0);
        for (let i = 0; i < 2; i++) {
          await p.locator('[id^="mock-option-"]').filter({ hasText: /Correcta QA/ }).tap();
          await p.locator('#mock-conf-btn-alta').tap();
          await p.locator('#btn-mock-next').tap();
        }
        await p.locator('#mock-result-title').waitFor();
        await p.waitForFunction(() => window.qaEstado === 'saved');
        assert.equal(correcciones.length, 2);
        assert.notEqual(correcciones[1].p_delivery_session_id, examenId);
        assert.match(await p.locator('#mock-result-summary').textContent(), /Acierto 100 por ciento/);
        assert.equal(envios.length, 2);
        assert.ok(envios.every(e => e.p_acierto && e.p_respuesta === 'Correcta QA'));
        console.log(engine.name(), 'OK caducidad sin nota ni registros, nueva sesión limpia y dos aciertos');
        return;
      }
      const comprobarCierre = async () => {
        for (const selector of ['[id^="mock-option-"]', '[id^="mock-conf-btn-"]']) {
          const controles = p.locator(selector);
          assert.ok(await controles.count() >= 2);
          assert.ok(await controles.evaluateAll(items => items.every(item => item.disabled)));
        }
      };
      if (salida) {
        const limite = Date.now() + 10000;
        while (!correcciones.length && Date.now() < limite) await new Promise(resolve => setTimeout(resolve, 25));
        assert.deepEqual(correcciones, [{ p_delivery_session_id: examenId, p_answers: elegidas }]);
        await comprobarCierre();
        assert.ok(await p.locator('#btn-mock-next').isDisabled());
        const datos = () => p.evaluate(() => Object.entries(localStorage).filter(([key]) =>
          /^(mira_(demo_)?(attempts|memory_states)|bomberopro:pending-attempts)/.test(key)).sort());
        const antes = await datos();
        p.once('dialog', dialog => dialog.accept());
        await p.locator('#btn-back-home-mock').tap();
        await p.locator('#mock-exam-root').waitFor({ state: 'detached' });
        const recibida = p.waitForResponse(r => r.url().endsWith('/grade_exam_v3') && r.request().method() === 'POST');
        confirmar();
        const respuesta = await recibida;
        assert.equal(respuesta.ok(), true);
        await respuesta.finished();
        await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        assert.deepEqual(await datos(), antes);
        assert.equal(envios.length, 0);
        assert.equal(await p.locator('#mock-result-title').count(), 0);
        console.log(engine.name(), 'OK salida confirmada antes de recibir corrección, sin intentos ni cambios de memoria');
        return;
      }
      await p.locator('#mock-exam-grade-error').waitFor();
      await comprobarCierre();
      assert.ok(await p.getByRole('button', { name: 'Reintentar corrección' }).isEnabled());
      await p.clock.setFixedTime(new Date(inicio + 14000));
      assert.equal(await p.locator('#mock-result-title').count(), 0);
      assert.equal(envios.length, 0);
      assert.deepEqual(correcciones, [{ p_delivery_session_id: examenId, p_answers: elegidas }]);
      await p.locator('#btn-mock-next').tap();
      await p.locator('#mock-result-title').waitFor();
      assert.equal(correcciones.length, 2);
      assert.deepEqual(correcciones[1], correcciones[0]);
      assert.match(await p.locator('#mock-result-summary').textContent(), /Acierto 50 por ciento/);
      const fallos = await p.locator('#mock-fallos').innerText();
      assert.match(fallos, /Simulacro ficticio 0/);
      assert.match(fallos, /Referencia QA 0/);
      assert.doesNotMatch(fallos, /Simulacro ficticio 1/);
      await p.waitForFunction(() => window.qaEstado === 'saved');
      assert.equal(envios.length, 2);
      assert.deepEqual(elegidas.map(a => envios.find(e => e.p_question_id === a.question_id).p_tiempo_ms), [0, 4000]);
      assert.match(await p.locator('#mock-result-summary').textContent(), /Tiempo medio 2 segundos/);
      console.log(engine.name(), 'OK tiempos 0 y 4000 ms, media 2 s tras reintento a los 14 s');
      for (const q of preguntas) {
        const intento = envios.find(e => e.p_question_id === q.id);
        assert.equal(intento.p_modo, 'simulacro');
        assert.equal(intento.p_user_id, user.id);
        assert.equal(intento.p_acierto, q.id !== id);
      }
      console.log(engine.name(), 'OK respuestas cerradas tras fallo, simulacro parcial sin nota ni intentos, reintento idéntico, 50%, referencia y dos registros');
      return;
    }
    await p.locator('#mobile-tab-mas').tap();
    await p.locator('#mas-errors').tap();
    for (const [i, opcion] of ['Incorrecta QA', 'Correcta QA'].entries()) {
      console.log(engine.name(), 'repaso', i, entregas.length);
      await p.getByRole('button', { name: /Repasar mis errores \(1\)/ }).tap();
      await p.getByRole('heading', { name: 'Pregunta ficticia pendiente' }).waitFor();
      assert.equal(entregas.length, i + 1);
      await p.getByRole('button', { name: new RegExp(opcion) }).tap();
      await p.locator('#conf-btn-alta').tap();
      await p.getByText('Explicación de prueba QA', { exact: true }).waitFor();
      assert.deepEqual(respuestas[i], [id, entregas[i], opcion]);
      if (recuperar) {
        const cola = 'bomberopro:pending-attempts:v1:' + user.id;
        const leer = () => p.evaluate(k => JSON.parse(localStorage.getItem(k) || '[]'), cola);
        await p.locator('#mira-save-failure-banner').getByText('1 respuesta pendiente.').waitFor();
        const inicial = await leer();
        assert.equal(inicial.length, 1);
        assert.equal(inicial[0].params.p_question_id, id);
        assert.equal(inicial[0].params.p_user_id, user.id);
        assert.equal(inicial[0].params.p_respuesta, opcion);
        assert.match(inicial[0].key, /^[0-9a-f-]{36}$/i);
        assert.equal(inicial[0].key, inicial[0].params.p_client_attempt_id);
        assert.ok(envios.length > 0);
        const previos = envios.length;
        etapa = 'otra';
        await p.goto(base + '/?perfil=b');
        await p.getByRole('button', { name: 'Salir (cerrar sesión)' }).waitFor();
        await p.waitForFunction(() => window.qaEstado === 'failed');
        assert.equal(envios.length, previos);
        assert.deepEqual(await leer(), inicial);
        etapa = 'vuelta';
        await p.goto(base + '/');
        await p.waitForFunction(() => window.qaEstado === 'saved');
        assert.deepEqual(await leer(), []);
        assert.equal(envios.length, previos + 1);
        assert.equal(envios.at(-1).etapa, 'vuelta');
        for (const envio of envios) {
          assert.ok(envio.propia);
          assert.deepEqual(envio.params, inicial[0].params);
        }
        assert.equal(respuestas.length, 1);
        console.log(engine.name(), 'OK confirmación perdida, cola aislada A-B-A, bigint y clave intactos, duplicate vacía la cola');
        return;
      }
      await p.locator('#btn-next-question').tap();
      await p.getByRole('button', { name: 'Ver errores pendientes', exact: true }).tap();
      if (i === 1) {
        try {
          await p.getByText('Cargando tus errores…', { exact: true }).waitFor();
          assert.equal(entregas.length, 2);
          assert.equal(pendiente, true);
          assert.equal(await p.getByRole('button', { name: /Repasar mis errores/ }).count(), 0);
        } finally { confirmar(); }
      }
    }
    await p.getByText('No tienes errores pendientes', { exact: true }).waitFor();
    assert.equal(await p.getByText('Pregunta ficticia pendiente').count(), 0);
    assert.equal(entregas.length, 3);
    assert.equal(respuestas.length, 2);
    assert.deepEqual(intentos, [[id, 'Incorrecta QA'], [id, 'Correcta QA']]);
    console.log(engine.name(), 'OK errores de cuenta simulada: fallo, nueva tanda, acierto, espera al registro, panel vacío, bigint exacto en corrección y registro');
  } finally { await browser.close(); }
}

(async () => {
  if (process.argv[2] === '--suspension') return tanda(chromium, 'suspension');
  if (process.env.QA_CUENTA !== '1') {
    require('node:child_process').execFileSync('xvfb-run', ['-a', process.execPath, __filename, '--suspension'], { stdio: 'inherit' });
  }
  for (const engine of [webkit, chromium]) {
    try {
      if (process.env.QA_CUENTA === '1') { await repasoCuenta(engine); await repasoCuenta(engine, true); await repasoCuenta(engine, false, true); await repasoCuenta(engine, false, 'completo'); await repasoCuenta(engine, false, 'corte'); await repasoCuenta(engine, false, 'salida'); await repasoCuenta(engine, false, 'caducado'); await repasoCuenta(engine, false, 'perdida'); await repasoCuenta(engine, false, 'hora-respuesta'); await repasoCuenta(engine, false, 'hora-confianza'); await repasoCuenta(engine, false, 'lectura'); await repasoCuenta(engine, false, 'teclado'); await repasoCuenta(engine, false, 'reanudar'); await repasoCuenta(engine, false, 'alternar'); await repasoCuenta(engine, false, 'pendiente-nota'); }
      else { await tanda(engine); await tanda(engine, true); await tanda(engine, 'dominio'); await tanda(engine, 'medianoche'); await tanda(engine, 'inicio'); await tanda(engine, 'pestanas'); await tanda(engine, 'corta'); await tanda(engine, 'ritmo'); await tanda(engine, 'sin-indexeddb'); await tanda(engine, 'almacenamiento'); await tanda(engine, 'sin-reintento'); await tanda(engine, 'fuente'); for (let i = 0; i < (engine === webkit ? 4 : 1); i++) await tanda(engine, 'turnos'); await tanda(engine, 'lectura-antigua'); await tanda(engine, 'turnos-sin-idb'); await tanda(engine, 'sin-idb-primera'); await tanda(engine, 'sin-idb-segunda'); await tanda(engine, 'pausa'); }
    }
    catch (error) { console.error(engine.name(), error); process.exitCode = 1; }
  }
})();
