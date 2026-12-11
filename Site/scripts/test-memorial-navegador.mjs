// Recorrido con clics del muro de bajas en /xolotlcalli/ajolotes/, a 1440 y a 390 px: abre el muro con el botón «Bajas»
// de la portada, abre la ficha memorial de cada nombre de ESPECIE y lee la especie que pinta la ficha (el <em> con color
// de especie), la cierra con «Cerrar» y vuelve a los ejemplares con el botón de regreso del muro. Imprime la tabla página, control, destino,
// resultado. Cada viewport usa un contexto nuevo.
//   node scripts/test-memorial-navegador.mjs [base]      base por omisión http://127.0.0.1:4329 (un `astro dev` local)
// Contra el sitio publicado antes del cambio, falla en la especie corregida; así se vio rojo.
import { existsSync } from 'node:fs';

const BASE = (process.argv[2] ?? 'http://127.0.0.1:4329').replace(/\/$/, '');
const RUTA = '/xolotlcalli/ajolotes/';
const VOLVER = '← Volver a ejemplares vivos';
const ESPECIE = { Loncho: 'A. andersoni', Panchita: 'A. andersoni', Goldy: 'A. mexicanum' };
const chrome = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium']
  .filter(Boolean).find((c) => existsSync(c));
if (!chrome) { console.error('✗ no hay Chrome: define CHROME_PATH'); process.exit(2); }
const { chromium } = await import('playwright-core');

const filas = []; let fallas = 0;
const fila = (ancho, control, destino, ok, nota) => { filas.push([ancho, control, destino, ok ? '✓' : '✗', nota]); if (!ok) fallas++; };
const navegador = await chromium.launch({ executablePath: chrome });
try {
  for (const ancho of [1440, 390]) {
    const ctx = await navegador.newContext({ viewport: { width: ancho, height: ancho === 390 ? 844 : 900 } });
    const p = await ctx.newPage();
    await p.goto(BASE + RUTA, { waitUntil: 'domcontentloaded' });
    const bajas = p.locator('button[title="Bajas"]');
    // la isla hidrata despacio: se reintenta hasta que el clic abre el muro
    const abrirMuro = async () => {
      for (let i = 0; i < 20; i++) {
        await bajas.click();
        if (await p.locator('button[aria-label^="Ver ficha memorial: "]').first().isVisible().catch(() => false)) return true;
        await p.waitForTimeout(500);
      }
      return false;
    };
    const muro = await abrirMuro();
    const tarjetas = await p.locator('button[aria-label^="Ver ficha memorial: "]').count();
    fila(ancho, 'portada «Bajas»', 'muro de bajas', muro && tarjetas > 0, `${tarjetas} tarjetas`);
    for (const [nombre, especie] of Object.entries(ESPECIE)) {
      const tarjeta = p.locator(`button[aria-label="Ver ficha memorial: ${nombre}"]`);
      await tarjeta.scrollIntoViewIfNeeded(); await tarjeta.click();
      const ficha = p.locator('[role="dialog"]');
      await ficha.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
      const titulo = await ficha.getAttribute('aria-label').catch(() => null);
      const pinta = (await ficha.locator('em').allInnerTexts().catch(() => [])).map((t) => t.trim()).filter((t) => /^A\. /.test(t));
      fila(ancho, `tarjeta ${nombre}`, `ficha «${titulo}»`, titulo === nombre && pinta[0] === especie, `especie: ${pinta[0] ?? 'ninguna'}${pinta[0] === especie ? '' : `, se esperaba ${especie}`}`);
      await ficha.locator('button[aria-label="Cerrar"]').click();
      await ficha.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
      fila(ancho, `«Cerrar» en ${nombre}`, 'muro de bajas', !(await ficha.isVisible().catch(() => false)) && (await tarjeta.isVisible()), 'la ficha se cierra');
    }
    await p.getByRole('button', { name: VOLVER }).click();
    await p.locator('button[aria-label^="Ver ficha memorial: "]').first().waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
    const vuelve = (await p.locator('button[aria-label^="Ver ficha memorial: "]').count()) === 0 && (await bajas.isVisible());
    fila(ancho, `«${VOLVER}» del muro`, 'ejemplares', vuelve, 'el muro se cierra y vuelve la portada');
    await ctx.close();
  }
} finally { await navegador.close(); }

console.log(`página ${RUTA} en ${BASE}\n`);
console.log('| ancho | control | destino | resultado | nota |\n|---|---|---|---|---|');
for (const f of filas) console.log(`| ${f.join(' | ')} |`);
if (fallas) { console.error(`\n${fallas} falla(s)`); process.exit(1); }
