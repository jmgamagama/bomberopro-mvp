// PR #338 · Aceptación de la separación por derechos en la RUTA REAL DEL ALUMNO, a 360×740, sobre el cliente compilado
// (build + `vite preview`), sin servidor y sin Supabase: todo lo que no sea el propio preview se bloquea.
// Comprueba: (1) que el alumno ve las 3.450 fichas visibles, incluidas las 564 candidatas nuevas, recorriendo cada mazo
// con «Siguiente» (mismo orden y mismo número que la regla del alumno); (2) que no aparece ninguna ficha retenida ni
// texto de un supuesto pendiente, ni en pantalla ni en NINGÚN archivo descargado, incluido el precaché del service worker.
// Esto NO es aceptación contra staging ni producción, ni acredita derechos o revisión humana.
// Uso:
//   VITE_SUPABASE_URL=http://127.0.0.1:9 VITE_SUPABASE_ANON_KEY=ficticia npm run build
//   npx vite-node scripts/centinelas-derechos-338.ts /tmp/centinelas-338.json   (genera lo esperado; fuera del repo)
//   npx vite preview --host 127.0.0.1 --port 4325 --strictPort &
//   BASE_URL=http://127.0.0.1:4325 SENTINELAS=/tmp/centinelas-338.json NODE_PATH=<node_modules con playwright> node e2e/separacion-derechos-360.cjs
const { chromium } = require('playwright');
const fs = require('node:fs');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:4325';
const SENTINELAS = process.env.SENTINELAS || '/tmp/centinelas-338.json';
const OUT = process.env.OUT || '/tmp';
const log = (...a) => console.log(...a);
const res = []; const check = (n, ok, d = '') => { res.push(ok); log(`${ok ? 'OK  ' : 'FAIL'} ${n} ${d}`); };
const esperado = JSON.parse(fs.readFileSync(SENTINELAS, 'utf8'));
const TOTAL = Object.values(esperado.visibles).reduce((n, d) => n + d.conceptos.length, 0);
const ordenar = (xs) => [...xs].sort();

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'es-ES', serviceWorkers: 'block' });
  const origen = new URL(BASE).origin;
  const externas = []; const cuerpos = []; // texto de cada archivo descargado de la app
  await ctx.route('**/*', (route) => {
    const u = new URL(route.request().url());
    if (u.origin === origen) return route.continue();
    externas.push(u.origin); return route.abort();
  });
  const page = await ctx.newPage();
  const errores = []; page.on('pageerror', (e) => errores.push(e.message));
  page.on('response', async (r) => {
    if (new URL(r.url()).origin !== origen) return;
    const tipo = r.headers()['content-type'] || '';
    if (!/javascript|json|html|css|text|xml/.test(tipo)) return;
    try { cuerpos.push({ url: r.url(), texto: await r.text() }); } catch { /* respuesta cancelada */ }
  });

  await page.goto(BASE);
  await page.evaluate(() => localStorage.setItem('mira_onboarding_v1', JSON.stringify({ outcome: 'started', at: new Date().toISOString() })));
  await page.reload();
  await page.getByRole('heading', { level: 1 }).first().waitFor({ timeout: 20000 });
  await page.getByRole('navigation', { name: 'Navegación móvil' }).getByRole('button', { name: 'Más' }).click();
  check('el menú «Más» no ofrece «Casos prácticos» (supuestos pendientes)', (await page.getByText('Casos prácticos').count()) === 0);
  await page.locator('#mas-recuerdo').click();
  const tablist = page.getByRole('tablist', { name: 'Temas de recuerdo' });
  await tablist.waitFor({ timeout: 20000 });
  const cabecera = await page.getByText(/Elige un tema · \d+ fichas de repaso/).first().innerText();
  check(`cabecera del alumno: ${TOTAL} fichas de repaso`, cabecera.includes(`${TOTAL} fichas de repaso`), cabecera);
  check('sin scroll horizontal en el índice de temas', (await page.evaluate(() => document.documentElement.scrollWidth)) <= 360);
  const preparacion = await page.locator('#recall-en-preparacion').innerText().catch(() => '');
  log('EN PREPARACIÓN:', preparacion.replace(/\s+/g, ' ').slice(0, 200));
  check('el T21 (todo retenido) figura «en preparación» y no como tema con fichas', /21/.test(preparacion) && (await tablist.locator('#recall-tab-tema21').count()) === 0);
  await page.screenshot({ path: `${OUT}/separacion-01-indice.png` });

  // Recorrido de cada mazo visible: mismas fichas, mismo número, ninguna de más.
  const vistas = {}; let sumaVista = 0; let mazosOk = 0;
  for (const [deckId, d] of Object.entries(esperado.visibles)) {
    // Clic por DOM: el aviso fijo de invitado puede tapar pestañas al desplazarse; aquí se mide el contenido, no el tamaño táctil.
    await tablist.locator(`#recall-tab-${d.topic}`).evaluate((el) => el.click());
    if ((await page.locator('#recall-lotes').count()) > 0) await page.locator('#recall-lotes').locator(`#recall-tab-${deckId}`).evaluate((el) => el.click());
    await page.getByText(/^Ficha 1 de \d+$/).first().waitFor({ timeout: 15000 });
    const n = Number((await page.getByText(/^Ficha 1 de \d+$/).first().innerText()).match(/de (\d+)/)[1]);
    const conceptos = await page.evaluate(async (n) => {
      const raf = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
      const out = [];
      for (let i = 0; i < n; i++) {
        const cab = document.querySelector('article span.font-semibold')?.textContent?.trim();
        if (cab !== `Ficha ${i + 1} de ${n}`) { out.push(`@@ERROR cabecera ${cab} en ${i + 1}`); break; }
        out.push(document.querySelector('article h2')?.textContent ?? '');
        if (i < n - 1) { [...document.querySelectorAll('article button')].find((b) => /Siguiente/.test(b.textContent)).click(); await raf(); }
      }
      return out;
    }, n);
    vistas[deckId] = conceptos; sumaVista += conceptos.length;
    const ok = n === d.conceptos.length && JSON.stringify(ordenar(conceptos)) === JSON.stringify(ordenar(d.conceptos));
    if (ok) mazosOk++; else check(`mazo ${deckId}: ${n} fichas vistas, ${d.conceptos.length} esperadas`, false);
  }
  check(`los ${Object.keys(esperado.visibles).length} mazos visibles muestran exactamente las fichas esperadas`, mazosOk === Object.keys(esperado.visibles).length, `(${mazosOk})`);
  check(`fichas recorridas en pantalla: ${TOTAL}`, sumaVista === TOTAL, `(${sumaVista})`);

  // Las candidatas nuevas (familias no pendientes) se ven.
  const cuenta = (xs) => xs.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());
  let candidatasVistas = 0;
  const vistasPorMazo = Object.fromEntries(Object.entries(vistas).map(([k, v]) => [k, cuenta(v)]));
  for (const c of esperado.candidatas) if ((vistasPorMazo[c.deck]?.get(c.concepto) || 0) > 0) candidatasVistas++;
  check(`candidatas nuevas visibles: ${esperado.candidatas.length}`, esperado.candidatas.length === 564 && candidatasVistas === 564, `(${candidatasVistas})`);

  // Ninguna retenida en pantalla (un concepto retenido solo vale si es idéntico a uno visible del mismo mazo).
  const retenidasEnPantalla = esperado.retenidas.filter((r) => {
    const visto = vistasPorMazo[r.deck]?.get(r.concepto) || 0;
    const legitimo = esperado.visibles[r.deck]?.conceptos.filter((c) => c === r.concepto).length || 0;
    return visto > legitimo;
  });
  check(`ninguna de las ${esperado.retenidas.length} fichas retenidas aparece en pantalla`, retenidasEnPantalla.length === 0, JSON.stringify(retenidasEnPantalla.map((r) => r.id).slice(0, 5)));

  // Supuestos: la ruta directa #supuestos no muestra nada pendiente ni falla.
  await page.goto(`${BASE}/#supuestos`); await page.reload();
  await page.waitForTimeout(1500);
  const textoSupuestos = await page.locator('body').innerText();
  check('la ruta #supuestos no muestra texto de ningún supuesto pendiente', !esperado.supuestos.some((t) => textoSupuestos.includes(t)));
  check('sin errores de JavaScript en toda la sesión', errores.length === 0, JSON.stringify(errores.slice(0, 3)));
  await page.screenshot({ path: `${OUT}/separacion-02-supuestos.png` });

  // Precaché del service worker: se descarga cada archivo que lista y se suma a lo ya descargado.
  const sw = await (await page.request.get(`${BASE}/sw.js`)).text();
  const urls = [...new Set([...sw.matchAll(/\burl:\s*["']([^"']+)["']/g)].map((m) => m[1]))];
  let descargadas = 0;
  for (const u of urls) {
    if (!/\.(js|html|json|css|webmanifest|svg|txt|xml)$/.test(u.split('?')[0])) continue;
    const r = await page.request.get(new URL(u, BASE + '/').href);
    if (r.ok()) { cuerpos.push({ url: u, texto: await r.text() }); descargadas++; }
  }
  cuerpos.push({ url: 'sw.js', texto: sw });
  check('el precaché del service worker lista archivos y se han descargado', urls.length > 20 && descargadas > 20, `(${urls.length} listados, ${descargadas} de texto)`);
  const fugasFichas = esperado.retenidas.filter((r) => cuerpos.some((b) => b.texto.includes(r.concepto) && b.texto.includes(r.respuesta)));
  check(`ninguna ficha retenida en los ${cuerpos.length} archivos descargados (incluido el precaché)`, fugasFichas.length === 0, JSON.stringify(fugasFichas.map((r) => r.id).slice(0, 5)));
  const forma = (t) => [t, JSON.stringify(t).slice(1, -1)];
  const fugasSup = esperado.supuestos.filter((t) => cuerpos.some((b) => forma(t).some((f) => b.texto.includes(f))));
  check('ningún texto de supuestos pendientes en los archivos descargados (incluido el precaché)', fugasSup.length === 0, `(${fugasSup.length})`);
  // Todo lo externo se aborta en el contexto; solo se admite el destino ficticio de la configuración (127.0.0.1:9).
  check('sin servidor ni Supabase: las únicas peticiones externas apuntan al destino ficticio y se abortaron', externas.every((o) => o === 'http://127.0.0.1:9'), JSON.stringify([...new Set(externas)]));

  await browser.close();
  const ok = res.every(Boolean);
  log(ok ? `TODO OK (${res.length})` : `FALLOS: ${res.filter((x) => !x).length} de ${res.length}`);
  process.exit(ok ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
