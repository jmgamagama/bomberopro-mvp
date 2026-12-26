// Ficha nueva con pregunta previa + atajos de teclado y confianza que envía (hilo «Mejorar la memorización
// del alumno», 26/12/2026). Navegador real (Chromium) con el cliente REAL compilado y Supabase SIMULADO.
// No acredita staging ni producción.
//
// Comprueba en iPhone SE, Pixel 7 y PC 1366x768:
//  - la ficha nueva oculta la respuesta hasta «Ver respuesta» y no guarda nada antes de «Entendido»;
//  - en PC toda la sesión se hace con teclado (Intro, B, 1, Intro, espacio, 3) y la ayuda de teclado se ve;
//  - en móvil se hace con toques, la ayuda de teclado NO se ve y no hay desbordamiento horizontal;
//  - la confianza envía la respuesta en un solo toque (sin «Confirmar respuesta»).
//
// Uso:
//   VITE_SUPABASE_URL=http://127.0.0.1:9 VITE_SUPABASE_ANON_KEY=e2e npx vite build --configLoader runner
//   npx vite preview --port 4317 &
//   BASE_URL=http://localhost:4317 SHOTS=/ruta/capturas node e2e/memorizacion-ficha-teclado.cjs
const { chromium, devices } = require('playwright');
const BASE = process.env.BASE_URL || 'http://localhost:4317';
const SHOTS = process.env.SHOTS || '';
const res = []; const check = (n, ok, d = '') => { res.push(ok); console.log(`${ok ? 'OK  ' : 'FAIL'} ${n} ${d}`); };
const USER = { id: '00000000-0000-4000-8000-00000000000a', email: 'alumno@example.test', aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {} };
const session = () => ({ access_token: 'e2e', refresh_token: 'r', token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: USER });
const base = { prioridad: 1, recuerdo_estimado: null, dias_vencido: null, explanation: null, fuente: 'Constitución Española', pagina: null, apartado: null };
// Contenido ficticio (no es temario).
const items = [
  { ...base, pos: 1, concept_id: 'F1', formato: 'ficha', motivo: 'NUEVO', question_id: null, question: null, options: null,
    concept_pregunta: '¿Cuántos días tiene el plazo ficticio de ejemplo?', concept_respuesta: 'Quince días hábiles desde la notificación (dato ficticio).' },
  { ...base, pos: 2, concept_id: 'F1', formato: 'test', motivo: 'NUEVO_RECUPERACION', question_id: 901, concept_pregunta: null, concept_respuesta: null,
    question: 'El plazo ficticio de ejemplo es de:', options: ['Diez días hábiles', 'Quince días hábiles', 'Un mes'] },
  { ...base, pos: 3, concept_id: 'F2', formato: 'recuerdo', motivo: 'REPASO_VENCIDO', question_id: null, question: null, options: null,
    concept_pregunta: '¿Qué órgano ficticio aprueba el plan de ejemplo?', concept_respuesta: 'El pleno ficticio.' },
];
const EQUIPOS = [
  ['iphone-se', devices['iPhone SE'], 'Navegación móvil'],
  ['pixel7', devices['Pixel 7'], 'Navegación móvil'],
  ['pc-1366', { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2 }, null],
];

async function run(browser, nombre, equipo, nav) {
  const ctx = await browser.newContext({ ...equipo, locale: 'es-ES', serviceWorkers: 'block' });
  const eventos = [];
  await ctx.route('http://127.0.0.1:9/**', (route) => {
    const url = route.request().url(); const fn = url.match(/\/rpc\/([a-z0-9_]+)/)?.[1];
    if (url.includes('/auth/v1/user')) return route.fulfill({ json: USER });
    if (url.includes('/auth/v1/token')) return route.fulfill({ json: session() });
    if (fn === 'get_concept_session_v2') return route.fulfill({ json: items });
    if (fn === 'record_concept_event') { eventos.push(route.request().postDataJSON()); return route.fulfill({ json: { status: 'saved' } }); }
    if (fn === 'submit_concept_answer') {
      const b = route.request().postDataJSON(); eventos.push(b);
      return route.fulfill({ json: { status: 'saved', correct: b.p_selected_option === 'Quince días hábiles', correct_answer: 'Quince días hábiles', explanation: 'Explicación ficticia.', concept_respuesta: 'Quince días hábiles desde la notificación (dato ficticio).' } });
    }
    if (fn === 'get_concept_progress') return route.fulfill({ json: { total: 40, por_aprender: 30, aprendiendo: 6, debil: 1, dominado: 2, consolidado: 1, vencidos: 1, dominio_ponderado: null } });
    return route.fulfill({ json: [] });
  });
  const page = await ctx.newPage();
  const errores = []; page.on('pageerror', (e) => errores.push(e.message));
  await page.goto(BASE);
  await page.evaluate((s) => { localStorage.setItem('mira_onboarding_v1', JSON.stringify({ outcome: 'started', at: new Date().toISOString() })); localStorage.setItem('sb-127-auth-token', JSON.stringify(s)); }, session());
  await page.reload();
  const scope = nav ? page.getByRole('navigation', { name: nav }) : page;
  await scope.getByRole('button', { name: 'Estudiar' }).first().click();
  await page.getByRole('button', { name: 'Empezar' }).click();
  await page.getByRole('heading', { name: /plazo ficticio/ }).waitFor();
  const pc = !equipo.isMobile;
  const ancho = page.viewportSize().width;
  const sinDesborde = async () => (await page.evaluate(() => document.documentElement.scrollWidth)) <= ancho;

  // 1) Ficha con pregunta previa.
  check(`${nombre}: la respuesta está oculta al principio`, !(await page.getByText('Quince días hábiles desde').isVisible()));
  check(`${nombre}: se explica la pregunta previa`, await page.getByTestId('pregunta-previa').isVisible());
  const ayuda = page.getByTestId('ayuda-teclado');
  check(`${nombre}: ayuda de teclado ${pc ? 'visible en PC' : 'oculta en móvil'}`, (await ayuda.isVisible()) === pc);
  check(`${nombre}: sin desbordamiento (ficha)`, await sinDesborde());
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${nombre}-1-pregunta-previa.png` });
  if (pc) await page.keyboard.press('Enter'); else await page.getByRole('button', { name: 'Ver respuesta' }).click();
  await page.getByText('Quince días hábiles desde').waitFor();
  check(`${nombre}: nada guardado antes de «Entendido»`, eventos.length === 0);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${nombre}-2-ficha-respuesta.png` });
  if (pc) await page.keyboard.press('Enter'); else await page.getByRole('button', { name: 'Entendido' }).click();

  // 2) Test: opción + confianza = enviado.
  await page.getByRole('heading', { name: 'El plazo ficticio de ejemplo es de:' }).waitFor();
  check(`${nombre}: ficha guardada al pulsar «Entendido»`, eventos.length === 1 && eventos[0].p_kind === 'ficha');
  // Las opciones se barajan: la tecla es la letra que muestra la opción correcta.
  const textos = await page.getByRole('radio').allInnerTexts();
  const letra = 'abc'[textos.findIndex((x) => x.includes('Quince días hábiles'))];
  if (pc) { await page.keyboard.press(letra); } else { await page.getByRole('radio', { name: /Quince días hábiles/ }).click(); }
  await page.getByRole('button', { name: 'Lo sé' }).waitFor();
  check(`${nombre}: no hay botón «Confirmar respuesta»`, (await page.getByRole('button', { name: 'Confirmar respuesta' }).count()) === 0);
  const alto = (await page.getByRole('button', { name: 'Creo que sí' }).boundingBox()).height;
  check(`${nombre}: botones de confianza de ≥ 44 px`, alto >= 44, `(${Math.round(alto)} px)`);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${nombre}-3-test-confianza.png` });
  if (pc) await page.keyboard.press('1'); else await page.getByRole('button', { name: 'Lo sé' }).click();
  await page.getByText('Correcto', { exact: true }).waitFor();
  const t = eventos.find((e) => e.p_question_id === 901);
  check(`${nombre}: test enviado con opción y confianza en un paso`, t && t.p_selected_option === 'Quince días hábiles' && t.p_confidence === 'alta');
  check(`${nombre}: sin desbordamiento (corrección)`, await sinDesborde());
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${nombre}-4-correccion.png` });
  if (pc) await page.keyboard.press('Enter'); else await page.getByRole('button', { name: 'Siguiente' }).click();

  // 3) Tarjeta de recuerdo.
  await page.getByRole('heading', { name: /órgano ficticio/ }).waitFor();
  if (pc) await page.keyboard.press(' '); else await page.getByRole('button', { name: 'Mostrar respuesta' }).click();
  await page.getByText('El pleno ficticio.').waitFor();
  if (pc) await page.keyboard.press('3'); else await page.getByRole('button', { name: 'Lo sabía', exact: true }).click();
  await page.getByRole('heading', { name: /sesión terminada/i }).waitFor({ timeout: 10000 });
  const r = eventos.at(-1);
  check(`${nombre}: recuerdo guardado como «Lo sabía»`, r.p_kind === 'recuerdo' && r.p_self_grade === 'si');
  check(`${nombre}: sin errores de página`, errores.length === 0, errores.join(' | '));
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch();
  try { for (const [n, e, nav] of EQUIPOS) await run(browser, n, e, nav); } finally { await browser.close(); }
  const ok = res.every(Boolean);
  console.log(ok ? `TODO OK (${res.length})` : `FALLOS: ${res.filter((x) => !x).length} de ${res.length}`);
  process.exit(ok ? 0 : 1);
})();
