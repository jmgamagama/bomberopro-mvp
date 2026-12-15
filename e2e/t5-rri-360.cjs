// T5 abierto con el texto de 2012 del RRI (feat/t5-rri, 02/11/2026) a 360 px, con axe: el alumno ve las 28 fichas
// del T5 y el aviso de revisión de la modificación de 2022 en la lista de recuerdo, en la ficha y en el material.
// Uso: BASE_URL=http://localhost:4320 NODE_PATH=/workspace/pwa-e2e/node_modules OUT=/tmp node e2e/t5-rri-360.cjs
const { chromium } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');
const BASE = process.env.BASE_URL || 'http://localhost:4320';
const OUT = process.env.OUT || '/tmp';
const AVISO = 'Texto de 2012 (BOP nº 149, 6/8/2012). El Consejo de Administración del CPEI aprobó el 21/06/2022 una modificación puntual (BOP nº 145, 1/8/2022) cuyo texto no se ha publicado: pendiente de revisión';
const log = (...a) => console.log(...a);
const res = []; const check = (n, ok, d = '') => { res.push(ok); log(`${ok ? 'OK  ' : 'FAIL'} ${n} ${d}`); };
async function axe(page, name) {
  await page.waitForTimeout(300);
  const a = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  const g = a.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
  check(`axe ${name}`, g.length === 0, JSON.stringify(g.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).slice(0, 3)}`)));
}
async function aviso(page, donde) {
  const nota = page.getByRole('note', { name: 'Aviso de revisión del tema 5' }).first();
  await nota.waitFor({ timeout: 10000 }).catch(() => {});
  const txt = (await nota.innerText().catch(() => '')).replace(/\s+/g, ' ').trim();
  check(`${donde}: aviso visible con el texto exacto`, (await nota.isVisible().catch(() => false)) && txt === AVISO, txt.slice(0, 60));
  const box = await nota.boundingBox().catch(() => null);
  check(`${donde}: el aviso cabe en 360 px`, !!box && box.x >= 0 && box.x + box.width <= 360, box ? `${Math.round(box.x)}+${Math.round(box.width)}` : '');
  check(`${donde}: sin scroll horizontal`, (await page.evaluate(() => document.documentElement.scrollWidth)) <= 360);
  return nota;
}
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'es-ES', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  await page.goto(BASE);
  await page.evaluate(() => localStorage.setItem('mira_onboarding_v1', JSON.stringify({ outcome: 'started', at: new Date().toISOString() })));
  await page.reload();
  await page.getByRole('heading', { level: 1 }).first().waitFor({ timeout: 15000 });
  // 1) Lista de recuerdo: pestaña T5 con 28 fichas y aviso.
  await page.getByRole('navigation', { name: 'Navegación móvil' }).getByRole('button', { name: 'Más' }).click();
  await page.locator('#mas-recuerdo').click();
  const tablist = page.getByRole('tablist', { name: 'Temas de recuerdo' });
  await tablist.waitFor();
  const tabs = await tablist.getByRole('tab').evaluateAll((els) => els.map((t) => Array.from(t.querySelectorAll('[aria-hidden="true"]')).map((e) => e.textContent).join('')));
  check('lista: T5 con 28 fichas visibles', tabs.includes('T528'), tabs.slice(0, 6).join(' '));
  const total = await page.getByText(/\d+ fichas de repaso/).first().innerText().catch(() => '');
  check('lista: total de fichas 3324', /3324 fichas de repaso/.test(total), total);
  const tab = tablist.getByRole('tab').filter({ has: page.locator('[aria-hidden="true"]', { hasText: /^T5$/ }) }).first();
  await tab.scrollIntoViewIfNeeded();
  await tab.click();
  const nota = await aviso(page, 'lista T5');
  await nota.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${OUT}/01-T5-lista-aviso.png` });
  await axe(page, 'lista T5');
  // 2) Ficha: al mostrar la respuesta sigue el aviso y la fuente cita el BOP.
  await page.getByRole('button', { name: /mostrar respuesta/i }).first().click();
  await page.waitForTimeout(300);
  const fuente = await page.locator('#recall-deck-panel').innerText();
  check('ficha: cita BOP nº 149, 06/08/2012, anuncio 5370/2012', /BOP Badajoz nº 149, de 06\/08\/2012, anuncio 5370\/2012/.test(fuente));
  await aviso(page, 'ficha T5');
  await page.screenshot({ path: `${OUT}/02-T5-ficha.png`, fullPage: true });
  await axe(page, 'ficha T5');
  // 3) Material: desde Tu progreso, se elige el tema 5 en el selector.
  await page.getByRole('navigation', { name: 'Navegación móvil' }).getByRole('button', { name: 'Inicio' }).click();
  await page.getByRole('button', { name: 'Ver tu progreso por tema' }).click();
  await page.getByRole('heading', { name: 'Tu progreso' }).waitFor();
  await page.locator('[data-material-tema]').first().click();
  await page.locator('#material-contexto').waitFor();
  await page.locator('#material-contexto select').first().selectOption('5');
  const notaM = await aviso(page, 'material T5');
  await notaM.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${OUT}/03-T5-material-aviso.png` });
  await axe(page, 'material T5');
  await browser.close();
  const ok = res.every(Boolean);
  log(ok ? `TODO OK (${res.length})` : `FALLOS: ${res.filter((x) => !x).length} de ${res.length}`);
  process.exit(ok ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
