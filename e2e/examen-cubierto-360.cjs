// «Examen cubierto» en el inicio con cuenta (migración 66): navegador real (Chromium) con el cliente REAL
// compilado y Supabase SIMULADO con page.route. No acredita staging ni producción.
// Comprueba que el indicador se ve arriba, con cifras en formato español, sin desbordes, y que si el
// servidor aún no manda «examen» el cuadro sigue como antes.
//
// Uso:
//   VITE_SUPABASE_URL=http://127.0.0.1:9 VITE_SUPABASE_ANON_KEY=e2e npx vite build --configLoader runner
//   npx vite preview --port 4317 &
//   BASE_URL=http://localhost:4317 SHOTS=/ruta/capturas node e2e/examen-cubierto-360.cjs
const { chromium, devices } = require('playwright');
const BASE = process.env.BASE_URL || 'http://localhost:4317';
const SHOTS = process.env.SHOTS || '';
const res = []; const check = (n, ok, d = '') => { res.push(ok); console.log(`${ok ? 'OK  ' : 'FAIL'} ${n} ${d}`); };
const user = { id: '00000000-0000-4000-8000-00000000000a', email: 'alumno@example.test', aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {} };
const session = () => ({ access_token: 'e2e', refresh_token: 'r', token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user });
// Cifras ficticias y coherentes.
const progreso = { total: 1660, por_aprender: 1500, aprendiendo: 110, debil: 10, dominado: 30, consolidado: 10, vencidos: 6, dominio_ponderado: 0.21 };
const examen = { total: 50.1, cubierto: 3.4, disponible: 21.8 };
const equipos = [
  ['iphone-se', devices['iPhone SE']],
  ['pixel7', devices['Pixel 7']],
  ['pc-1366', { viewport: { width: 1366, height: 768 } }],
];

async function run(browser, nombre, equipo, conExamen) {
  const ctx = await browser.newContext({ ...equipo, locale: 'es-ES', serviceWorkers: 'block', ...(equipo.isMobile ? {} : { deviceScaleFactor: 2 }) });
  await ctx.route('http://127.0.0.1:9/**', (route) => {
    const url = route.request().url(); const fn = url.match(/\/rpc\/([a-z0-9_]+)/)?.[1];
    if (url.includes('/auth/v1/user')) return route.fulfill({ json: user });
    if (url.includes('/auth/v1/token')) return route.fulfill({ json: session() });
    if (fn === 'get_concept_progress') return route.fulfill({ json: conExamen ? { ...progreso, examen } : progreso });
    if (fn === 'get_concept_calibration') return route.fulfill({ json: null });
    return route.fulfill({ json: [] });
  });
  const page = await ctx.newPage();
  const errores = []; page.on('pageerror', (e) => errores.push(e.message));
  await page.goto(BASE);
  await page.evaluate((ses) => {
    localStorage.setItem('mira_onboarding_v1', JSON.stringify({ outcome: 'started', at: new Date().toISOString() }));
    localStorage.setItem('sb-127-auth-token', JSON.stringify(ses));
  }, session());
  await page.reload();
  const tag = `${nombre} ${conExamen ? 'con examen' : 'sin examen'}:`;
  await page.locator('#progreso-estados').waitFor({ timeout: 10000 });
  const caja = page.locator('#examen-cubierto');
  if (conExamen) {
    await caja.waitFor();
    const texto = await caja.innerText();
    check(`${tag} cifras en español`, texto.includes('3,4') && texto.includes('de 50 preguntas') && texto.includes('21,8'), JSON.stringify(texto));
    const b = await caja.boundingBox();
    const ancho = page.viewportSize().width;
    check(`${tag} cabe en la pantalla`, b.x >= 0 && b.x + b.width <= ancho + 0.5, `(x=${Math.round(b.x)} ancho=${Math.round(b.width)} de ${ancho})`);
    console.log(`     ${tag} el indicador empieza en y=${Math.round(b.y)} px (alto de pantalla ${page.viewportSize().height})`);
    if (SHOTS) {
      await caja.scrollIntoViewIfNeeded();
      await page.locator('#badajoz-2026').screenshot({ path: `${SHOTS}/${nombre}-examen-cubierto.png` });
    }
  } else {
    check(`${tag} sin indicador y con los 5 estados`, (await caja.count()) === 0 && (await page.locator('#progreso-estados [data-estado]').count()) === 5);
  }
  const scrollX = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  check(`${tag} sin desplazamiento horizontal`, !scrollX);
  check(`${tag} sin errores de página`, errores.length === 0, errores.join(' | '));
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch();
  for (const [n, e] of equipos) {
    await run(browser, n, e, true);
    await run(browser, n, e, false);
  }
  await browser.close();
  const ok = res.every(Boolean);
  console.log(ok ? `\nTODO OK (${res.length})` : `\nFALLOS: ${res.filter((r) => !r).length}`);
  process.exit(ok ? 0 : 1);
})();
