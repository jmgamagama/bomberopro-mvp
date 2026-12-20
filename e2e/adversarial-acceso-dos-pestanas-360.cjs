// QA adversarial (grok, 12/11/2026, encargo JM en #298 comentario 6827391111):
// Carrera de acceso entre DOS PESTAÑAS INDEPENDIENTES del mismo origen (mismo contexto
// Playwright = mismo almacenamiento y BroadcastChannel reales; dos Page, no dos clientes
// en un único proceso de prueba). Supabase Auth falso por rutas interceptadas.
// Cuentas ficticias. 360x740.
//
// Uso:
//   VITE_SUPABASE_URL=http://127.0.0.1:9 VITE_SUPABASE_ANON_KEY=e2e npx vite build
//   npx vite preview --port 4318 --host 127.0.0.1
//   BASE_URL=http://127.0.0.1:4318 NODE_PATH=/workspace/pwa-e2e/node_modules \
//     node e2e/adversarial-acceso-dos-pestanas-360.cjs
const { chromium } = require('playwright');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:4318';
const AUTH = 'http://127.0.0.1:9';

const A = { id: '00000000-0000-4000-8000-00000000000a', email: 'a@example.test', aud: 'authenticated', role: 'authenticated', app_metadata: { provider: 'email' }, user_metadata: {} };
const B = { id: '00000000-0000-4000-8000-00000000000b', email: 'b@example.test', aud: 'authenticated', role: 'authenticated', app_metadata: { provider: 'email' }, user_metadata: {} };
const USERS = { [A.email]: A, [B.email]: B };

function jwtFor(user) {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  return `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: user.id, email: user.email, aud: 'authenticated', role: 'authenticated', exp: now + 3600, iat: now })}.e2e`;
}
function sessionOf(user) {
  return {
    access_token: jwtFor(user),
    refresh_token: `ref-${user.id}`,
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    user,
  };
}
function userFromToken(token = '') {
  if (token.includes(A.id) || token.endsWith(A.id) || token.includes('00000000000a')) return A;
  if (token.includes(B.id) || token.endsWith(B.id) || token.includes('00000000000b')) return B;
  try {
    const payload = token.split('.')[1];
    if (payload) {
      const p = JSON.parse(Buffer.from(payload, 'base64url').toString());
      if (p.email && USERS[p.email]) return USERS[p.email];
      if (p.sub === A.id) return A;
      if (p.sub === B.id) return B;
    }
  } catch { /* token sintético no JWT */ }
  return null;
}

const results = [];
const check = (nombre, ok, detalle = '') => {
  results.push({ nombre, ok: !!ok, detalle });
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${nombre}${detalle ? ' — ' + detalle : ''}`);
};

const opts = {
  viewport: { width: 360, height: 740 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: 'es-ES',
  serviceWorkers: 'block',
};

function installAuthRoutes(context, { hangEmails }) {
  const parked = new Map(); // email -> { route, unlock }
  const log = [];
  const hang = new Set(hangEmails);
  const released = new Set();

  const fulfillSession = (route, user) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(sessionOf(user)) });

  const handler = async (route) => {
    const req = route.request();
    const url = req.url();
    const method = req.method();
    log.push({ method, url: url.slice(0, 180), at: Date.now() });

    if (url.includes('/token') && url.includes('grant_type=password') && method === 'POST') {
      let email = '';
      try { email = String(JSON.parse(req.postData() || '{}').email || '').toLowerCase(); } catch { email = ''; }
      const user = USERS[email];
      if (!user) {
        return route.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ error: 'invalid_grant', error_description: 'Unknown test user' }) });
      }
      if (hang.has(email) && !released.has(email)) {
        await new Promise((unlock) => { parked.set(email, { route, unlock }); });
        return;
      }
      return fulfillSession(route, user);
    }

    if (url.includes('grant_type=refresh_token') && method === 'POST') {
      let refresh = '';
      try { refresh = String(JSON.parse(req.postData() || '{}').refresh_token || ''); } catch { refresh = ''; }
      const user = userFromToken(refresh) || (refresh.includes(A.id) ? A : refresh.includes(B.id) ? B : null);
      if (!user) return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'invalid_grant' }) });
      return fulfillSession(route, user);
    }

    if (url.includes('/auth/v1/user') && method === 'GET') {
      const hdr = req.headers()['authorization'] || '';
      const user = userFromToken(hdr);
      if (!user) return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ message: 'invalid token' }) });
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(user) });
    }

    if (url.includes('/auth/v1/settings')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ external: {}, disable_signup: false }) });
    }

    // Resto (PostgREST, RPC): no influye en la sesión; respuesta vacía segura.
    if (method === 'GET' || method === 'HEAD') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
    }
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: null }) });
  };

  const ready = context.route(`${AUTH}/**`, handler);

  async function release(email) {
    email = email.toLowerCase();
    released.add(email);
    const item = parked.get(email);
    if (!item) return false;
    parked.delete(email);
    const user = USERS[email];
    await fulfillSession(item.route, user);
    item.unlock();
    return true;
  }

  return { ready, release, parked, log, released };
}

async function prepararPagina(page) {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('mira_onboarding_v1', JSON.stringify({ outcome: 'skipped', at: new Date().toISOString() }));
      localStorage.setItem('bomberopro:prefer-login:v1', '1');
    } catch { /* nada */ }
    window.__e2eStorageEvents = [];
    window.__e2eBc = [];
    window.addEventListener('storage', (e) => {
      window.__e2eStorageEvents.push({
        key: e.key,
        at: Date.now(),
        newValue: e.newValue,
        oldValue: e.oldValue,
      });
    });
    const Orig = window.BroadcastChannel;
    if (typeof Orig === 'function') {
      window.BroadcastChannel = function (name) {
        const ch = new Orig(name);
        const post = ch.postMessage.bind(ch);
        ch.postMessage = (msg) => {
          try { window.__e2eBc.push({ dir: 'out', name, at: Date.now(), msg }); } catch { /* nada */ }
          return post(msg);
        };
        ch.addEventListener('message', (ev) => {
          try { window.__e2eBc.push({ dir: 'in', name, at: Date.now(), msg: ev.data }); } catch { /* nada */ }
        });
        return ch;
      };
      window.BroadcastChannel.prototype = Orig.prototype;
      window.BroadcastChannel.prototype.constructor = window.BroadcastChannel;
    }
  });
}

async function abrirLogin(page) {
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.getByLabel(/correo/i).first().waitFor({ timeout: 20000 });
}

async function enviarLogin(page, email, password = 'secreto123') {
  await page.getByLabel(/correo/i).first().fill(email);
  await page.getByLabel('Contraseña', { exact: false }).first().fill(password);
  await page.getByRole('button', { name: /^Entrar$/ }).click();
}

async function sesionPersistida(page) {
  return page.evaluate(() => {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k) keys.push(k);
    }
    const tokenKeys = keys.filter((k) => k.startsWith('sb-') && k.endsWith('-auth-token'));
    let user = null;
    let raw = null;
    for (const k of tokenKeys) {
      raw = localStorage.getItem(k);
      try {
        const p = JSON.parse(raw || 'null');
        user = p?.user ?? p?.currentSession?.user ?? null;
      } catch { /* ignore */ }
    }
    return {
      tokenKeys,
      id: user?.id ?? null,
      email: user?.email ?? null,
      epoch: localStorage.getItem('bomberopro:auth-attempt-epoch:v1'),
      refresh: (() => {
        try {
          const p = JSON.parse(raw || 'null');
          return p?.refresh_token ?? p?.currentSession?.refresh_token ?? null;
        } catch { return null; }
      })(),
    };
  });
}

async function eventosCruzados(page) {
  return page.evaluate(() => ({
    storage: (window.__e2eStorageEvents || []).map((e) => ({
      key: e.key,
      at: e.at,
      hasA: String(e.newValue || '').includes('a@example.test') || String(e.newValue || '').includes('00000000000a'),
      hasB: String(e.newValue || '').includes('b@example.test') || String(e.newValue || '').includes('00000000000b'),
    })),
    bc: (window.__e2eBc || []).length,
  }));
}

async function uiCuenta(page) {
  const salir = await page.getByRole('button', { name: /cerrar sesión|^Salir$/ }).count();
  const correo = await page.getByLabel(/correo/i).count();
  const entrar = await page.getByRole('button', { name: /^Entrar$/ }).count();
  const titulo = await page.title();
  return {
    salir: salir > 0,
    loginVisible: correo > 0 || entrar > 0,
    titulo,
  };
}

async function esperarSesion(page, email, timeout = 15000) {
  const start = Date.now();
  let last = null;
  while (Date.now() - start < timeout) {
    last = await sesionPersistida(page);
    if (last.email === email) return last;
    await page.waitForTimeout(150);
  }
  return last;
}

async function recargarYLeer(page) {
  await page.reload({ waitUntil: 'domcontentloaded' });
  // Tras recarga el init script vuelve a marcar onboarding/prefer-login, no borra la sesión.
  await page.waitForTimeout(800);
  const ses = await sesionPersistida(page);
  const ui = await uiCuenta(page);
  return { ses, ui };
}

function resumen(label, ses, ui, ev) {
  return `${label}: persistida=${ses?.email || 'ninguna'} (id=${ses?.id || '—'}, epoch=${ses?.epoch || '—'}); ui salir=${!!ui?.salir} login=${!!ui?.loginVisible}; storageEvents=${ev?.storage?.length ?? '—'} bc=${ev?.bc ?? '—'}`;
}

async function varianteBase(browser) {
  const name = 'base: pestaña1 A colgada → pestaña2 B entra → llega A';
  const ctx = await browser.newContext(opts);
  const auth = installAuthRoutes(ctx, { hangEmails: [A.email] });
  await auth.ready;
  const tab1 = await ctx.newPage();
  const tab2 = await ctx.newPage();
  await prepararPagina(tab1);
  await prepararPagina(tab2);
  try {
    await abrirLogin(tab1);
    await enviarLogin(tab1, A.email);
    await tab1.waitForTimeout(400);
    check(`${name}: la petición de A queda pendiente (aún no hay sesión de A)`,
      !(await sesionPersistida(tab1)).email,
      JSON.stringify(await sesionPersistida(tab1)));

    await abrirLogin(tab2);
    await enviarLogin(tab2, B.email);
    const sesB = await esperarSesion(tab2, B.email);
    const ui2 = await uiCuenta(tab2);
    check(`${name}: pestaña 2 entra como B (sesión persistida + UI)`,
      sesB?.email === B.email && ui2.salir && !ui2.loginVisible,
      resumen('tab2', sesB, ui2));

    // La pestaña 1 debe enterarse por almacenamiento / BroadcastChannel (evento storage).
    const ses1antes = await esperarSesion(tab1, B.email, 8000);
    const ev1antes = await eventosCruzados(tab1);
    const ui1antes = await uiCuenta(tab1);
    check(`${name}: pestaña 1 recibe la sesión de B (storage/BroadcastChannel) antes de que llegue A`,
      ses1antes?.email === B.email,
      resumen('tab1-antes', ses1antes, ui1antes, ev1antes) + `; storageKeys=${(ev1antes.storage || []).map((s) => s.key).join(',')}`);

    const soltada = await auth.release(A.email);
    check(`${name}: se entrega el cuerpo tardío de A`, soltada, `pendientes=${[...auth.parked.keys()].join(',') || '0'}`);
    await tab1.waitForTimeout(1200);
    await tab2.waitForTimeout(400);

    const ses1 = await sesionPersistida(tab1);
    const ses2 = await sesionPersistida(tab2);
    const ui1 = await uiCuenta(tab1);
    const ui2b = await uiCuenta(tab2);
    const ev1 = await eventosCruzados(tab1);
    const ev2 = await eventosCruzados(tab2);
    const noA = ses1.email !== A.email && ses2.email !== A.email && ses1.email === B.email && ses2.email === B.email;
    check(`${name}: tras A tardía, ambas pestañas conservan B (persistida)`,
      noA,
      `${resumen('tab1', ses1, ui1, ev1)} | ${resumen('tab2', ses2, ui2b, ev2)}`);
    check(`${name}: la UI de la pestaña 2 sigue en B (Salir, sin formulario)`,
      ui2b.salir && !ui2b.loginVisible,
      resumen('tab2-ui', ses2, ui2b));

    const r1 = await recargarYLeer(tab1);
    const r2 = await recargarYLeer(tab2);
    check(`${name}: tras recargar pestaña 1, la sesión persistida y la cuenta visible son B`,
      r1.ses.email === B.email && r1.ui.salir && !r1.ui.loginVisible,
      resumen('tab1-reload', r1.ses, r1.ui));
    check(`${name}: tras recargar pestaña 2, la sesión persistida y la cuenta visible son B`,
      r2.ses.email === B.email && r2.ui.salir && !r2.ui.loginVisible,
      resumen('tab2-reload', r2.ses, r2.ui));
    return noA;
  } finally {
    await ctx.close();
  }
}

async function varianteInversa(browser) {
  const name = 'inversa: pestaña1 B colgada → pestaña2 A entra → llega B';
  const ctx = await browser.newContext(opts);
  const auth = installAuthRoutes(ctx, { hangEmails: [B.email] });
  await auth.ready;
  const tab1 = await ctx.newPage();
  const tab2 = await ctx.newPage();
  await prepararPagina(tab1);
  await prepararPagina(tab2);
  try {
    await abrirLogin(tab1);
    await enviarLogin(tab1, B.email);
    await tab1.waitForTimeout(400);
    await abrirLogin(tab2);
    await enviarLogin(tab2, A.email);
    const sesA = await esperarSesion(tab2, A.email);
    check(`${name}: pestaña 2 entra como A`, sesA?.email === A.email, resumen('tab2', sesA, await uiCuenta(tab2)));
    const ses1antes = await esperarSesion(tab1, A.email, 8000);
    check(`${name}: pestaña 1 se entera de A antes de que llegue B`,
      ses1antes?.email === A.email, resumen('tab1-antes', ses1antes, await uiCuenta(tab1), await eventosCruzados(tab1)));
    const soltada = await auth.release(B.email);
    check(`${name}: se entrega el cuerpo tardío de B`, soltada);
    await tab1.waitForTimeout(1200);
    const ses1 = await sesionPersistida(tab1);
    const ses2 = await sesionPersistida(tab2);
    const ok = ses1.email === A.email && ses2.email === A.email;
    check(`${name}: tras B tardía, ambas pestañas conservan A (persistida)`,
      ok, `${resumen('tab1', ses1, await uiCuenta(tab1), await eventosCruzados(tab1))} | ${resumen('tab2', ses2, await uiCuenta(tab2))}`);
    const r1 = await recargarYLeer(tab1);
    const r2 = await recargarYLeer(tab2);
    check(`${name}: tras recargar, ambas siguen en A`,
      r1.ses.email === A.email && r2.ses.email === A.email && r1.ui.salir && r2.ui.salir,
      `${resumen('tab1-reload', r1.ses, r1.ui)} | ${resumen('tab2-reload', r2.ses, r2.ui)}`);
    return ok;
  } finally {
    await ctx.close();
  }
}

async function varianteRecargaAntes(browser) {
  const name = 'recarga: pestaña1 A colgada → pestaña2 B entra → recarga pestaña1 antes de A';
  const ctx = await browser.newContext(opts);
  const auth = installAuthRoutes(ctx, { hangEmails: [A.email] });
  await auth.ready;
  const tab1 = await ctx.newPage();
  const tab2 = await ctx.newPage();
  await prepararPagina(tab1);
  await prepararPagina(tab2);
  try {
    await abrirLogin(tab1);
    await enviarLogin(tab1, A.email);
    await tab1.waitForTimeout(400);
    await abrirLogin(tab2);
    await enviarLogin(tab2, B.email);
    const sesB = await esperarSesion(tab2, B.email);
    check(`${name}: pestaña 2 entra como B`, sesB?.email === B.email, resumen('tab2', sesB, await uiCuenta(tab2)));

    const recargada = await recargarYLeer(tab1);
    check(`${name}: al recargar pestaña 1 (A aún pendiente) carga la sesión persistida de B`,
      recargada.ses.email === B.email && recargada.ui.salir && !recargada.ui.loginVisible,
      resumen('tab1-reload-antes-A', recargada.ses, recargada.ui));

    // La navegación suele abortar el fetch de A; si aún estuviera aparcado, lo soltamos.
    const soltada = await auth.release(A.email);
    await tab1.waitForTimeout(1000);
    await tab2.waitForTimeout(400);
    const ses1 = await sesionPersistida(tab1);
    const ses2 = await sesionPersistida(tab2);
    const ok = ses1.email === B.email && ses2.email === B.email;
    check(`${name}: si A llega (o quedó abortada), ambas pestañas siguen en B`,
      ok, `A-entregada=${soltada}; ${resumen('tab1', ses1, await uiCuenta(tab1))} | ${resumen('tab2', ses2, await uiCuenta(tab2))}`);
    const r2 = await recargarYLeer(tab2);
    check(`${name}: recargar pestaña 2 conserva B`,
      r2.ses.email === B.email && r2.ui.salir, resumen('tab2-reload', r2.ses, r2.ui));
    return ok;
  } finally {
    await ctx.close();
  }
}

async function varianteStorage(browser) {
  const name = 'storage: evento storage/BroadcastChannel de B en pestaña 1, luego A tardía';
  const ctx = await browser.newContext(opts);
  const auth = installAuthRoutes(ctx, { hangEmails: [A.email] });
  await auth.ready;
  const tab1 = await ctx.newPage();
  const tab2 = await ctx.newPage();
  await prepararPagina(tab1);
  await prepararPagina(tab2);
  try {
    await abrirLogin(tab1);
    await enviarLogin(tab1, A.email);
    await tab1.waitForTimeout(400);
    await abrirLogin(tab2);
    await enviarLogin(tab2, B.email);
    await esperarSesion(tab2, B.email);

    // Esperar el evento storage en la pestaña 1 (solo se dispara en la otra pestaña).
    const ev = await tab1.waitForFunction(() => {
      const evs = window.__e2eStorageEvents || [];
      return evs.some((e) =>
        (e.key && e.key.startsWith('sb-') && e.key.endsWith('-auth-token') && String(e.newValue || '').includes('b@example.test'))
        || (e.key === 'bomberopro:auth-attempt-epoch:v1')
        || (window.__e2eBc || []).some((m) => m.dir === 'in'));
    }, null, { timeout: 8000 }).then(async () => await eventosCruzados(tab1)).catch(async () => await eventosCruzados(tab1));

    const hayStorageB = (ev.storage || []).some((s) => s.hasB || (s.key && s.key.startsWith('sb-')));
    const hayEpoch = (ev.storage || []).some((s) => s.key === 'bomberopro:auth-attempt-epoch:v1');
    const hayBc = (ev.bc || 0) > 0;
    check(`${name}: pestaña 1 recibe evento storage y/o BroadcastChannel al entrar B en pestaña 2`,
      hayStorageB || hayEpoch || hayBc,
      `storageB=${hayStorageB} epoch=${hayEpoch} bc=${ev.bc} keys=${(ev.storage || []).map((s) => s.key + (s.hasB ? ':B' : '')).join(',')}`);

    const ses1antes = await sesionPersistida(tab1);
    check(`${name}: tras el evento, la sesión persistida en pestaña 1 es B`,
      ses1antes.email === B.email, resumen('tab1-tras-storage', ses1antes, await uiCuenta(tab1), ev));

    await auth.release(A.email);
    await tab1.waitForTimeout(1200);
    const ses1 = await sesionPersistida(tab1);
    const ses2 = await sesionPersistida(tab2);
    const evDespues = await eventosCruzados(tab1);
    const escribioA = (evDespues.storage || []).some((s) => s.hasA && !s.hasB);
    const ok = ses1.email === B.email && ses2.email === B.email && !escribioA;
    check(`${name}: A tardía no pisa B ni escribe A en storage visto por pestaña 1`,
      ok, `${resumen('tab1', ses1, await uiCuenta(tab1), evDespues)} | ${resumen('tab2', ses2, await uiCuenta(tab2))}; escribioA=${escribioA}`);
    const r1 = await recargarYLeer(tab1);
    const r2 = await recargarYLeer(tab2);
    check(`${name}: tras recargar, ambas siguen en B`,
      r1.ses.email === B.email && r2.ses.email === B.email && r1.ui.salir && r2.ui.salir,
      `${resumen('tab1-reload', r1.ses, r1.ui)} | ${resumen('tab2-reload', r2.ses, r2.ui)}`);
    return ok;
  } finally {
    await ctx.close();
  }
}

// #339. La segunda pestaña comparte el almacenamiento, nunca el consentimiento.
async function traspasoInvitado(browser, caso) {
  const ctx = await browser.newContext(opts);
  try {
    await ctx.route('**/*', route =>
      new URL(route.request().url()).origin === new URL(BASE).origin
        ? route.continue() : route.abort());
    const auth = installAuthRoutes(ctx, { hangEmails: [] });
    await auth.ready;
    const origen = await ctx.newPage();
    const otra = await ctx.newPage();
    await Promise.all([prepararPagina(origen), prepararPagina(otra)]);
    await origen.addInitScript(() => {
      localStorage.setItem('mira_demo_attempts_v2', '[{"id":339}]');
    });
    await abrirLogin(origen);
    await abrirLogin(otra);
    const pedir = origen.locator('#btn-login-pasar-progreso');
    const aviso = origen.locator('#login-progreso-se-pasa');
    if (caso === 'cuota') {
      await origen.evaluate(id => {
        const set = Storage.prototype.setItem;
        window.restaurarEscritura = () => { Storage.prototype.setItem = set; };
        let primera = true;
        Storage.prototype.setItem = function (key, value) {
          if (key === 'bomberopro:guest-signup-intent:v1' && primera) {
            primera = false;
            throw new DOMException('lleno', 'QuotaExceededError');
          }
          if (key === 'mira_attempts_v1:' + id) throw new DOMException('lleno', 'QuotaExceededError');
          return set.call(this, key, value);
        };
      }, B.id);
      await pedir.click();
      await origen.getByText(/No se pudo solicitar la copia/).waitFor();
      check('cuota: no promete una copia sin solicitud', !(await aviso.isVisible()));
    }
    await pedir.click();
    await aviso.waitFor();
    await otra.locator('#btn-login-pasar-progreso').waitFor();
    const correo = origen.getByLabel(/correo electrónico/i);
    if (caso === 'revocar') {
      await correo.fill(B.email);
      await otra.locator('#btn-login-seguir-invitado').click();
      await pedir.waitFor();
      check('revocar: conserva el formulario original', await correo.inputValue() === B.email);
    } else if (caso !== 'cuota') {
      // Una dirección ajena al mapa de usuarios sintéticos fuerza un 400.
      const fallo = origen.waitForResponse(r => r.url().startsWith(AUTH + '/auth/v1/token') &&
        r.request().method() === 'POST' && r.status() === 400);
      await enviarLogin(origen, 'fallo@example.test');
      await fallo;
      await origen.getByRole('alert').first().waitFor();
      await aviso.waitFor();
      await correo.fill(B.email);
      await pedir.waitFor();
      if (caso === 'renovar') {
        await pedir.click();
        await aviso.waitFor();
      }
    }
    await enviarLogin(origen, B.email);
    await correo.waitFor({ state: 'detached' });
    if (caso === 'cuota') {
      const error = origen.getByText(/No se pudo completar la copia/);
      await error.waitFor();
      await origen.getByRole('alert').filter({ has: error }).getByRole('button', { name: 'Entendido' }).click();
      await error.waitFor({ state: 'detached' });
      check('cuota: avisa tras entrar y permite cerrar el aviso', !(await error.isVisible()));
    }
    const sesion = await sesionPersistida(origen);
    check(caso + ': acceso efectivo con B', sesion.id === B.id);
    const estado = await otra.evaluate(id => ({
      original: localStorage.getItem('mira_demo_attempts_v2'),
      copia: localStorage.getItem('mira_attempts_v1:' + id),
      marca: localStorage.getItem('bomberopro:guest-migrated-to:v1:' + id),
    }), B.id);
    check(caso + ': conserva original', estado.original === '[{"id":339}]');
    check(caso + ': copia solo con autorización renovada', caso === 'renovar'
      ? estado.copia === estado.original && !!estado.marca
      : !JSON.parse(estado.copia || '[]').some(x => x.id === 339) && estado.marca === null);
    if (caso === 'cuota') {
      // Repetir las instrucciones del aviso sin volver a sembrar el progreso.
      await origen.evaluate(() => window.restaurarEscritura());
      await origen.getByRole('button', { name: 'Salir (cerrar sesión)' }).click();
      await pedir.waitFor();
      check('reintento: sesión anterior cerrada', (await sesionPersistida(origen)).id === null);
      await correo.fill(B.email);
      await pedir.click();
      await aviso.waitFor();
      await enviarLogin(origen, B.email);
      await correo.waitFor({ state: 'detached' });
      check('reintento: entra de nuevo en B', (await sesionPersistida(origen)).id === B.id);
      // Página limpia, sin addInitScript ni simulación de cuota.
      const nueva = await ctx.newPage();
      await nueva.goto(BASE + '/');
      await nueva.getByRole('button', { name: 'Salir (cerrar sesión)' }).waitFor();
      const guardado = await nueva.evaluate(({ a, b }) => ({
        original: localStorage.getItem('mira_demo_attempts_v2'),
        copia: localStorage.getItem('mira_attempts_v1:' + b),
        ajena: localStorage.getItem('mira_attempts_v1:' + a),
        solicitud: localStorage.getItem('bomberopro:guest-signup-intent:v1'),
        marca: localStorage.getItem('bomberopro:guest-migrated-to:v1:' + b),
      }), { a: A.id, b: B.id });
      check('reintento: una sola respuesta en B y original intacto',
        guardado.original === estado.original && guardado.copia === estado.original);
      check('reintento: sin copia en A y petición consumida',
        guardado.ajena === null && guardado.solicitud === null && !!guardado.marca);
    }
  } finally {
    await ctx.close();
  }
}

// #339. Generar la posición desde la interfaz, sin inyectar fichas ni notas.
async function retomarComoAlumno(browser) {
  const ctx = await browser.newContext(opts);
  try {
    await ctx.route('**/*', route =>
      new URL(route.request().url()).origin === new URL(BASE).origin
        ? route.continue() : route.abort());
    await installAuthRoutes(ctx, { hangEmails: [] }).ready;
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      localStorage.setItem('mira_onboarding_v1', JSON.stringify({ outcome: 'skipped', at: new Date().toISOString() }));
    });
    await page.goto(BASE + '/');
    const abrir = async p => {
      await p.locator('#mobile-tab-mas').click();
      await p.locator('#mas-sesion_diaria').click();
      // El contador también se muestra a cero mientras se carga el mazo.
      await p.locator('#btn-start-daily-session:enabled').waitFor();
    };
    const responder = async (p, nota) => {
      await p.locator('#btn-reveal-recall').click();
      await p.locator('#btn-grade-' + nota).click();
    };
    await page.locator('#btn-exit-demo').waitFor();
    await abrir(page);
    await page.locator('#btn-start-daily-session').click();
    const pregunta = p => p.locator('#daily-session-root h2').innerText();
    const dudosa = await pregunta(page);
    const atrasada = await ctx.newPage();
    await atrasada.goto(BASE + '/');
    await abrir(atrasada);
    await atrasada.locator('#btn-start-daily-session').click();
    await atrasada.locator('#btn-reveal-recall').click();
    await responder(page, 1);
    await page.locator('#btn-reveal-recall').waitFor();
    const siguiente = await page.locator('#daily-session-root h2').innerText();
    const posicion = await page.evaluate(() => localStorage.getItem('dailyRecallPending_v1:demo'));
    const progreso = () => page.evaluate(() => JSON.stringify(
      ['dailyRecallPending_v1', 'mira_recall_srs_v1', 'mira_recall_registro_v1']
        .map(key => localStorage.getItem(key + ':demo'))));
    const guardado = await progreso();
    await atrasada.locator('#btn-grade-2').click();
    await atrasada.getByText(/El progreso ha cambiado/).waitFor();
    check('tanda: la pestaña atrasada no duplica la nota ni pisa la posición',
      guardado === await progreso() && !(await atrasada.locator('#btn-grade-2').count()));
    await atrasada.getByRole('button', { name: 'Volver a Inicio', exact: true }).click();
    await abrir(atrasada);
    await atrasada.locator('#btn-start-daily-session').click();
    check('tanda: al volver a abrir recupera la siguiente ficha de la pestaña activa',
      await pregunta(atrasada) === siguiente);
    await atrasada.close();
    const { total } = JSON.parse(posicion);
    if (!Number.isInteger(total) || total < 2 || total > 100) throw Error('Tamaño inesperado de tanda');
    await page.locator('#btn-exit-demo').click();
    await page.locator('#btn-login-pasar-progreso').click();
    await enviarLogin(page, B.email);
    await page.getByRole('button', { name: 'Salir (cerrar sesión)' }).waitFor();
    const alumno = await ctx.newPage();
    await alumno.goto(BASE + '/');
    await abrir(alumno);
    const iniciar = alumno.locator('#btn-start-daily-session');
    check('tanda: ofrece retomar en B', (await iniciar.innerText()).includes('Retomar'));
    await iniciar.click();
    await alumno.locator('#btn-reveal-recall').waitFor();
    check('tanda: misma segunda ficha', siguiente === await alumno.locator('#daily-session-root h2').innerText());
    for (let i = 1; i < total; i++) await responder(alumno, 2);
    const resumen = await alumno.locator('#daily-session-grades').innerText();
    check('tanda: conserva la dudosa inicial y suma las demás una vez',
      resumen.trim() === 'La sabías: ' + (total - 1) + ' · Dudosas: 1 · No la sabías: 0', String(total));
    await alumno.reload();
    await alumno.getByRole('button', { name: 'Salir (cerrar sesión)' }).waitFor();
    const pendientes = await alumno.evaluate(ids => ids.map(id =>
      localStorage.getItem('dailyRecallPending_v1:' + id)), ['demo', A.id, B.id]);
    check('tanda: cierre persistente en B, A aislada e invitado intacto',
      pendientes[0] === posicion && pendientes[1] === null && pendientes[2] === null);

    // Avanzar el calendario del navegador, sin modificar la cola ni sembrar notas.
    // Identificar la ficha por su clave en el historial y por su enunciado en pantalla.
    await page.close();
    const historial = id => alumno.evaluate(owner => {
      const { d } = JSON.parse(localStorage.getItem('mira_recall_srs_v1:' + owner));
      return Object.entries(d).flatMap(([deck, cards]) =>
        Object.entries(cards).map(([card, v]) => ({
          key: JSON.stringify([deck, card]), interval: v[0], due: v[2], grade: v[6], day: v[7],
        })));
    }, id);
    const [primera] = await historial('demo');
    const inicio = await historial(B.id);
    check('repaso: la dudosa vence al día siguiente en B', inicio.length === total &&
      inicio.some(c => c.key === primera.key && c.grade === 1 && c.due === primera.day + 1));
    const avanzar = async dias => {
      const fecha = await alumno.evaluate(day => {
        const d = new Date(day * 86400000);
        return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12).getTime();
      }, primera.day + dias);
      await alumno.clock.setFixedTime(new Date(fecha));
      await abrir(alumno);
      await iniciar.click();
    };
    await avanzar(1);
    let veces = 0;
    for (let i = 0; i < total; i++) {
      await alumno.locator('#btn-reveal-recall').waitFor();
      const repetir = await pregunta(alumno) === dudosa;
      if (repetir) veces++;
      await responder(alumno, repetir ? 1 : 2);
    }
    await alumno.locator('#daily-session-grades').waitFor();
    const segundo = await historial(B.id);
    check('repaso: D+1 recupera las mismas fichas y la dudosa una vez', veces === 1 &&
      segundo.length === total && segundo.every(c => c.day === primera.day + 1 && inicio.some(x => x.key === c.key)));
    check('repaso: dos dudas vencen en D+3 y dos aciertos en D+4',
      segundo.every(c => c.key === primera.key
        ? c.grade === 1 && c.interval === 2 && c.due === primera.day + 3
        : c.grade === 2 && c.interval === 3 && c.due === primera.day + 4));
    await avanzar(3);
    await alumno.locator('#btn-reveal-recall').waitFor();
    check('repaso: D+3 muestra primero la dudosa antes de introducir nuevas', await pregunta(alumno) === dudosa);
    await responder(alumno, 2);
    await alumno.locator('#btn-reveal-recall').waitFor();
    const resuelta = (await historial(B.id)).find(c => c.key === primera.key);
    check('repaso: acierto diferido alarga el intervalo solo en B', resuelta?.grade === 2 &&
      resuelta.day === primera.day + 3 && resuelta.interval > 2 &&
      JSON.stringify(await historial('demo')) === JSON.stringify([primera]));
  } finally {
    await ctx.close();
  }
}

// #339. Del simulacro de muestra al repaso de un fallo, sin datos de cuenta.
async function bienvenidaSinTema(browser, width) {
  const ctx = await browser.newContext({
    ...opts, viewport: { width, height: 800 }, isMobile: width === 360, hasTouch: width === 360,
  });
  try {
    let denied = 0;
    await ctx.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin === new URL(BASE).origin) return route.continue();
      if (url.origin !== AUTH) return route.abort();
      if (url.pathname === '/rest/v1/concepts') {
        denied++;
        return route.fulfill({ status: 403, json: { message: 'fictional permission denied', code: '42501' } });
      }
      if (url.pathname === '/rest/v1/rpc/get_recall_deck_cards') {
        return route.fulfill({ status: 403, json: { message: 'not_authenticated', code: '42501' } });
      }
      return route.fulfill({ json: [] });
    });
    const p = await ctx.newPage();
    const errors = [];
    p.on('pageerror', err => errors.push(err.message));
    const label = 'bienvenida ' + width + ' px · ';
    await p.goto(BASE + '/');
    const intro = p.locator('#onboarding-valor[aria-busy="false"]');
    await intro.waitFor();
    check(label + 'titular neutro con catálogo denegado', denied > 0 && (await intro.innerText()).includes('Fichas por temas'));
    await p.locator('#onboarding-opcion-tema38').click();
    await p.locator('#btn-onboarding-empezar').click();
    await p.getByText(/El tema 38 no tiene fichas disponibles/).waitFor();
    check(label + 'avisa antes de estudiar otro tema',
      await p.locator('#daily-session-preferred option[value="tema38"]').isDisabled() &&
      !(await p.locator('#btn-reveal-recall').count()));
    await p.locator('#daily-session-preferred').selectOption('tema39');
    await p.locator('#btn-start-daily-session').click();
    await p.locator('#btn-reveal-recall').waitFor();
    check(label + 'preferencia guardada y fuente visible al comenzar',
      await p.evaluate(() => localStorage.getItem('mira_tema_preferido_v1:demo') === 'tema39') &&
      await p.locator('#daily-session-root p').filter({ hasText: /Fuente:\s*\S/ }).first().isVisible());
    await p.locator('#btn-reveal-recall').click();
    await p.locator('#btn-grade-2').click();
    await p.getByText(/Recuerdo · 2 \/ /).waitFor();
    check(label + 'segunda ficha sin errores ni desbordamiento', !errors.length &&
      await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  } finally {
    await ctx.close();
  }
}

async function posicionInterrumpida(browser, primera = false) {
  const ctx = await browser.newContext(opts);
  try {
    await ctx.route('**/*', route => new URL(route.request().url()).origin === new URL(BASE).origin
      ? route.continue() : route.abort());
    const p = await ctx.newPage();
    const inicio = Date.UTC(2026, 11, 20, 12);
    const tiempo = ms => p.clock.setFixedTime(new Date(inicio + ms));
    await tiempo(0);
    await p.addInitScript(() => {
      localStorage.setItem('mira_onboarding_v1', JSON.stringify({ outcome: 'skipped', at: new Date().toISOString() }));
    });
    const abrir = async () => {
      await p.locator('#mobile-tab-mas').click();
      await p.locator('#mas-sesion_diaria').click();
      const boton = p.locator('#btn-start-daily-session:enabled');
      await boton.waitFor();
      return boton;
    };
    const responder = async nota => {
      await p.locator('#btn-reveal-recall').click();
      await p.locator('#btn-grade-' + nota).click();
      await p.locator('#btn-reveal-recall').waitFor();
    };
    await p.goto(BASE + '/');
    await (await abrir()).click();
    if (!primera) await responder(1);
    await p.evaluate(() => {
      const original = Storage.prototype.setItem;
      window.restaurarPosicion = () => { Storage.prototype.setItem = original; };
      Storage.prototype.setItem = function (key, value) {
        if (key === 'dailyRecallPending_v1:demo') throw new DOMException('QA', 'QuotaExceededError');
        return original.call(this, key, value);
      };
    });
    await responder(2);
    await p.getByRole('button', { name: 'Reintentar guardar la posición' }).waitFor();
    const pregunta = () => p.locator('#daily-session-root h2').innerText();
    const siguiente = await pregunta();
    const historial = () => p.evaluate(() => localStorage.getItem('mira_recall_registro_v1:demo'));
    const notas = await historial();
    if (primera) {
      await p.evaluate(() => new Promise(ready => {
        window.restaurarPosicion();
        navigator.locks.request('mira:daily-recall', () => new Promise(resolve => {
          window.liberarPosicion = resolve;
          ready();
        }));
      }));
      const sesion = p.locator('#daily-session-root');
      const salir = sesion.getByRole('button', { name: 'Salir', exact: true });
      await salir.dblclick();
      check('posición: el segundo toque en Salir no cancela la espera',
        await salir.isDisabled() && await sesion.getByRole('status').isVisible());
      await p.evaluate(() => window.liberarPosicion());
      await sesion.waitFor({ state: 'detached' });
    }
    await p.reload();
    const boton = await abrir();
    check(primera ? 'posición: Salir recupera la primera posición pendiente y permite retomar' : 'posición: tras dos notas y fallo persistente ofrece retomar sin reintento manual',
      (await boton.innerText()).includes('Retomar') && JSON.parse(notas).e.length === (primera ? 1 : 2));
    await boton.click();
    await p.locator('#btn-reveal-recall').waitFor();
    check(primera ? 'posición: abre la segunda ficha sin duplicar la nota' : 'posición: abre la tercera ficha sin reescribir el historial',
      siguiente === await pregunta() && notas === await historial());
  } finally {
    await ctx.close();
  }
}

async function ritmoVisible(browser) {
  const ctx = await browser.newContext(opts);
  try {
    await ctx.route('**/*', route => new URL(route.request().url()).origin === new URL(BASE).origin
      ? route.continue() : route.abort());
    const p = await ctx.newPage();
    const inicio = Date.UTC(2026, 11, 20, 12);
    const tiempo = ms => p.clock.setFixedTime(new Date(inicio + ms));
    await tiempo(0);
    await p.addInitScript(() => {
      localStorage.setItem('mira_onboarding_v1', JSON.stringify({ outcome: 'skipped', at: new Date().toISOString() }));
    });
    const visibilidad = state => p.evaluate(value => {
      Object.defineProperty(document, 'visibilityState', { configurable: true, value });
      document.dispatchEvent(new Event('visibilitychange'));
    }, state);
    await p.goto(BASE + '/');
    await p.locator('#mobile-tab-mas').click();
    await p.locator('#mas-sesion_diaria').click();
    await p.locator('#btn-start-daily-session:enabled').click();
    await p.locator('#btn-reveal-recall').waitFor();
    await tiempo(2000);
    await p.locator('#btn-reveal-recall').click();
    await visibilidad('hidden');
    await tiempo(62000);
    await visibilidad('visible');
    await tiempo(64000);
    await p.locator('#btn-grade-1').click();
    await p.locator('#btn-reveal-recall').waitFor();
    await tiempo(71000);
    await p.locator('#btn-reveal-recall').click();
    await p.locator('#btn-grade-2').click();
    await p.locator('#btn-reveal-recall').waitFor();
    await p.reload();
    const medidas = await p.evaluate(() =>
      JSON.parse(localStorage.getItem('mira_recall_registro_v1:demo')).e.map(entry => entry[6]));
    check('ritmo: pausa simulada de 60 s excluida y segunda ficha independiente tras recarga',
      JSON.stringify(medidas) === '[4000,7000]', JSON.stringify(medidas));

    // Terminar la tanda reanudada con un fallo selectivo al borrar la posición.
    await p.locator('#mobile-tab-mas').click();
    await p.locator('#mas-sesion_diaria').click();
    const retomar = p.locator('#btn-start-daily-session:enabled');
    await retomar.waitFor();
    check('cierre: recupera la tanda tras las dos notas', (await retomar.innerText()).includes('Retomar'));
    await retomar.click();
    const total = await p.evaluate(() => {
      const key = 'dailyRecallPending_v1:demo';
      const original = Storage.prototype.removeItem;
      Storage.prototype.removeItem = function (k) {
        if (k === key) throw new DOMException('QA', 'SecurityError');
        return original.call(this, k);
      };
      window.restaurarBorrado = () => { Storage.prototype.removeItem = original; };
      return JSON.parse(localStorage.getItem(key)).total;
    });
    if (!Number.isInteger(total) || total < 3 || total > 90) throw Error('Tamaño de tanda inesperado');
    for (let i = 2; i < total; i++) {
      await p.locator('#btn-reveal-recall').click();
      await p.locator('#btn-grade-2').click();
    }
    const aviso = p.getByRole('alert').filter({ hasText: 'última ficha' });
    await aviso.waitFor();
    const registro = () => p.evaluate(() => localStorage.getItem('mira_recall_registro_v1:demo'));
    const notas = await registro();
    check('cierre: avisa con todas las notas guardadas y una posición pendiente',
      JSON.parse(notas).e.length === total && await p.evaluate(() =>
        JSON.parse(localStorage.getItem('dailyRecallPending_v1:demo')).keys.length === 1));
    // Antes del reintento, otra apertura debe ignorar el punto de reanudación obsoleto.
    const nueva = await ctx.newPage();
    await nueva.clock.setFixedTime(new Date(inicio + 71000));
    await nueva.goto(BASE + '/');
    await nueva.locator('#mobile-tab-mas').click();
    await nueva.locator('#mas-sesion_diaria').click();
    const inicioNuevo = nueva.locator('#btn-start-daily-session:enabled');
    await inicioNuevo.waitFor();
    check('cierre: otra pestaña ofrece empezar en vez de retomar la última ficha ya valorada',
      (await inicioNuevo.innerText()).includes('Empezar') && notas === await registro());
    await nueva.close();
    await p.evaluate(() => window.restaurarBorrado());
    await p.getByRole('button', { name: 'Reintentar cierre' }).click();
    await aviso.waitFor({ state: 'detached' });
    await p.reload();
    check('cierre: tras reintento y recarga no queda posición ni se repite la nota',
      notas === await registro() && await p.evaluate(() => localStorage.getItem('dailyRecallPending_v1:demo') === null));
  } finally {
    await ctx.close();
  }
}

async function notasSimultaneas(browser) {
  const ctx = await browser.newContext(opts);
  try {
    await ctx.route('**/*', route => new URL(route.request().url()).origin === new URL(BASE).origin
      ? route.continue() : route.abort());
    await ctx.addInitScript(() => {
      localStorage.setItem('mira_onboarding_v1', JSON.stringify({ outcome: 'skipped', at: new Date().toISOString() }));
    });
    const abrir = async () => {
      const p = await ctx.newPage();
      await p.goto(BASE + '/');
      await p.locator('#mobile-tab-mas').click();
      await p.locator('#mas-sesion_diaria').click();
      await p.locator('#btn-start-daily-session:enabled').click();
      await p.locator('#btn-reveal-recall').click();
      return p;
    };
    const a = await abrir();
    const b = await abrir();
    // Retener el turno hasta que ambos intentos estén en la cola real del navegador.
    const retenerTurno = p => p.evaluate(() => new Promise(ready => {
      navigator.locks.request('mira:daily-recall', () => new Promise(release => {
        window.liberarTurno = release;
        ready(true);
      }));
    }));
    await retenerTurno(a);
    await a.locator('#btn-grade-1').click();
    await a.locator('#btn-grade-1:disabled').waitFor({ timeout: 5000 });
    await b.locator('#btn-grade-2').click();
    await b.locator('#btn-grade-2:disabled').waitFor({ timeout: 5000 });
    check('simultáneas: dos solicitudes pendientes y ninguna nota adelantada', await a.evaluate(async () =>
      (await navigator.locks.query()).pending.filter(l => l.name === 'mira:daily-recall').length === 2 &&
      !localStorage.getItem('mira_recall_registro_v1:demo')));
    await a.evaluate(() => window.liberarTurno());
    await a.locator('#btn-reveal-recall').waitFor();
    await b.getByText(/El progreso ha cambiado/).waitFor();
    check('simultáneas: una sola dudosa y una posición avanzada', await a.evaluate(() => {
      const posicion = JSON.parse(localStorage.getItem('dailyRecallPending_v1:demo'));
      const log = JSON.parse(localStorage.getItem('mira_recall_registro_v1:demo'));
      return log.e.length === 1 && posicion.grades.join() === '0,1,0' &&
        posicion.keys.length === posicion.total - 1;
    }));
    await retenerTurno(b);
    await a.locator('#btn-reveal-recall').click();
    const ficha = await a.locator('#daily-session-root h2').innerText();
    await a.locator('#btn-grade-2').click();
    await a.getByText(/Guardando… Si sales/).waitFor();
    await a.getByText(/La respuesta sigue sin guardarse/).waitFor({ timeout: 10000 });
    check('espera: conserva la ficha y cancela el turno sin anotar',
      ficha === await a.locator('#daily-session-root h2').innerText() &&
      await a.evaluate(async () => !(await navigator.locks.query()).pending.some(l => l.name === 'mira:daily-recall') &&
        JSON.parse(localStorage.getItem('mira_recall_registro_v1:demo')).e.length === 1));
    await b.evaluate(() => window.liberarTurno());
    await a.getByRole('button', { name: 'Reintentar guardado' }).click();
    await a.locator('#btn-reveal-recall').waitFor();
    check('espera: reintentar guarda la nota elegida una sola vez', await a.evaluate(() => {
      const posicion = JSON.parse(localStorage.getItem('dailyRecallPending_v1:demo'));
      return JSON.parse(localStorage.getItem('mira_recall_registro_v1:demo')).e.length === 2 &&
        posicion.grades.join() === '0,1,1' && posicion.keys.length === posicion.total - 2;
    }));
  } finally {
    await ctx.close();
  }
}

async function delFalloAlRepaso(browser) {
  const ctx = await browser.newContext(opts);
  try {
    await ctx.route('**/*', route =>
      new URL(route.request().url()).origin === new URL(BASE).origin
        ? route.continue() : route.abort());
    await installAuthRoutes(ctx, { hangEmails: [] }).ready;
    const p = await ctx.newPage();
    await p.addInitScript(() => {
      localStorage.setItem('mira_onboarding_v1', JSON.stringify({ outcome: 'skipped', at: new Date().toISOString() }));
    });
    await p.goto(BASE + '/');
    await p.locator('#btn-exit-demo').waitFor();
    await p.getByRole('navigation', { name: 'Navegación móvil' }).getByRole('button', { name: 'Simulacro' }).click();
    await p.getByRole('button', { name: /comenzar simulacro/i }).click();
    const total = Number((await p.getByText(/^Pregunta 1 de \d+$/).innerText()).split(' ').pop());
    if (!Number.isInteger(total) || total < 1 || total > 55) throw Error('Tamaño de muestra inesperado');
    for (let i = 1; i <= total; i++) {
      await p.getByText('Pregunta ' + i + ' de ' + total, { exact: true }).waitFor();
      // Elegir un distractor público del art. 1.1 independientemente del barajado.
      const distractor = p.locator('[id^="mock-option-"]').filter({ hasText: /Estado social y liberal/i });
      await (await distractor.count() ? distractor : p.locator('#mock-option-0')).click();
      await p.getByRole('button', { name: /confianza media/i }).click();
      await p.getByRole('button', { name: i === total ? /finalizar examen/i : /^siguiente/i }).click();
    }
    await p.getByRole('heading', { name: 'Simulacro terminado' }).waitFor();
    const fallo = p.locator('#mock-fallos ol > li').filter({ hasText: /Estado social y liberal/i }).first();
    const fichas = fallo.locator('[data-fallo-fichas]');
    const marcar = fichas.getByRole('button', { name: 'Repasar estas fichas' });
    await marcar.waitFor();
    const fuente = await fichas.locator('a').first().getAttribute('href');
    check('simulacro: corrección con referencia al art. 1 CE',
      (await fallo.innerText()).includes('Correcta:') &&
      fuente === 'https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229#a1');
    const estado = () => p.evaluate(() => ({
      respuestas: JSON.parse(localStorage.getItem('mira_demo_attempts_v2') || '[]').length,
      prioridad: JSON.parse(localStorage.getItem('mira_plan_prioridad_v1:demo') || '{}'),
      srs: JSON.parse(localStorage.getItem('mira_recall_srs_v1:demo') || '{"d":{}}').d,
    }));
    await marcar.click();
    const antes = await estado();
    const claves = Object.keys(antes.prioridad);
    check('simulacro: guarda todas las respuestas y prioriza sin calificar fichas',
      antes.respuestas === total && claves.length > 0 && !Object.keys(antes.srs).length, String(total));
    const manana = await p.evaluate(() => {
      const d = new Date();
      return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 12).getTime();
    });
    await p.clock.setFixedTime(new Date(manana));
    await p.reload();
    await p.locator('#mobile-tab-mas').click();
    await p.locator('#mas-sesion_diaria').click();
    if (process.env.QA_PUBLIC_DECKS === '1') {
      await p.locator('#btn-start-daily-session:enabled').waitFor();
      const option = id => p.locator('#daily-session-preferred option[value="' + id + '"]');
      check('prioridad: T38 y T40 sin fichas quedan desactivados, T39 público disponible',
        await option('tema38').isDisabled() && await option('tema40').isDisabled() && await option('tema39').isEnabled());
    }
    await p.locator('#btn-start-daily-session').click();
    await p.locator('#btn-reveal-recall').click();
    await p.locator('#btn-grade-0').click();
    await p.locator('#btn-reveal-recall').waitFor();
    const despues = await estado();
    const notas = Object.entries(despues.srs).flatMap(([deck, cards]) =>
      Object.entries(cards).map(([id, v]) => ({ key: deck + '|' + id, v })));
    check('simulacro: primera ficha D+1 corresponde al fallo y queda para el día siguiente',
      notas.length === 1 && claves.includes(notas[0].key) && notas[0].v[6] === 0 &&
      notas[0].v[7] === antes.prioridad[notas[0].key] && notas[0].v[2] === notas[0].v[7] + 1);
    check('simulacro: consume solo esa prioridad y conserva las respuestas',
      despues.respuestas === total && claves.filter(k => !(k in despues.prioridad)).length === 1 &&
      !(notas[0]?.key in despues.prioridad));
  } finally {
    await ctx.close();
  }
}

(async () => {
  console.log(`BASE=${BASE} head=#298 ${new Date().toISOString()}`);
  const browser = await chromium.launch();
  try {
    await varianteBase(browser);
    await varianteInversa(browser);
    await varianteRecargaAntes(browser);
    await varianteStorage(browser);
    for (const caso of ['revocar', 'cambiar', 'renovar', 'cuota']) await traspasoInvitado(browser, caso);
    await retomarComoAlumno(browser);
    await notasSimultaneas(browser);
    await posicionInterrumpida(browser);
    await posicionInterrumpida(browser, true);
    await ritmoVisible(browser);
    await delFalloAlRepaso(browser);
    if (process.env.QA_PUBLIC_DECKS === '1') {
      for (const width of [360, 1366]) await bienvenidaSinTema(browser, width);
    }
  } finally {
    await browser.close();
  }
  const fail = results.filter((r) => !r.ok);
  console.log(fail.length ? `HAY FALLOS (${fail.length}/${results.length})` : `TODO OK (${results.length})`);
  for (const r of fail) console.log(`  - ${r.nombre}: ${r.detalle}`);
  process.exit(fail.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
