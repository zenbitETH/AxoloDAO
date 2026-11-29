// The map's controls and the species-panel button against the detail drawer, in a real browser, on a species page in es and pt:
// at 1440 and 390, with the card as it opens, reduced and closed, every control is either on top at its centre (a click reaches it)
// or hidden (visibility: hidden, which also takes it out of the tab order), never covered and still focusable; the zoom buttons never
// overlap the legend, not even for one frame while the card closes at 1440; a «Zoom out» MapLibre disables is disabled only because the map is at its minimum zoom (one «Zoom in» enables it,
// and it then zooms back out); and the page asks its own origin for no file the build lacks (a 404).
//   node scripts/proto/test-controles-cajon.mjs http://127.0.0.1:4466
const { chromium } = await import('playwright-core');
const base = process.argv[2];
let fallos = 0;
const ok = (c, m) => { console.log(`${c ? 'ok  ' : 'FAIL'} ${m}`); if (!c) fallos++; };
const nav = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
// 404s that are not the page's fault: Vercel serves its insights script only on Vercel; `npm run build:sitio` copies the pilot's three
// files from the data repository (gitignored here), so a plain build lacks them. Anything else missing is a failure.
const AJENOS = [/^\/_vercel\/insights\/script\.js$/, /^\/atlas\/real\/xolotlcalli-(ficha|clips|cadena)\.json$/];

// each control: on top at its centre, or hidden; a covered control names what covers it; the zoom group's overlap with the legend
const controles = (p) => p.evaluate(() => {
  const vistos = (sel) => [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length);
  const lista = [['zoom in', vistos('.maplibregl-ctrl-zoom-in')[0]], ['zoom out', vistos('.maplibregl-ctrl-zoom-out')[0]], ['panel de especies', vistos('.at-openpanel')[0]]];
  const caja = (e) => e?.getBoundingClientRect();
  const zoom = caja(vistos('.maplibregl-ctrl-top-right .maplibregl-ctrl-group')[0]), ley = vistos('.at-legend-wrap').map(caja).find((r) => r.width && r.height);
  const choca = !!(zoom && ley && getComputedStyle(document.querySelector('.maplibregl-ctrl-top-right')).visibility !== 'hidden'
    && zoom.left < ley.right && ley.left < zoom.right && zoom.top < ley.bottom && ley.top < zoom.bottom);
  return { choca, lista: lista.filter(([, e]) => e).map(([nombre, e]) => {
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    const oculto = cs.visibility === 'hidden' || cs.display === 'none' || !!e.closest('[inert]');
    const arriba = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    const libre = !!arriba && (arriba === e || e.contains(arriba));
    const tapa = libre || !arriba ? null : (arriba.closest('[id]')?.id || arriba.className?.toString?.() || arriba.tagName).toString().slice(0, 40);
    return { nombre, oculto, libre, tapa, desactivado: !!e.disabled };
  }) };
});

for (const ruta of ['/atlas/mexicanum/', '/pt/atlas/mexicanum/']) for (const w of [1440, 390]) {
  const ctx = await nav.newContext({ viewport: { width: w, height: 900 } });
  const p = await ctx.newPage();
  const faltan = [];
  p.on('response', (r) => { const u = new URL(r.url()); if (r.status() === 404 && r.url().startsWith(base) && !AJENOS.some((x) => x.test(u.pathname))) faltan.push(u.pathname); });
  await p.goto(base + ruta, { waitUntil: 'networkidle' });
  await p.waitForTimeout(600);
  const estados = [['al abrir', null], ['reducida', '#at-detalle button[data-expand]:visible'], ['cerrada', '#at-detalle button[data-close="detalle"]:visible']];
  let ultimo = null;
  for (const [estado, boton] of estados) {
    if (boton) { const b = p.locator(boton).first(); if (!(await b.count())) { ok(false, `${ruta} ${w}: no hay botón para «${estado}»`); continue; }
      if (estado === 'cerrada' && w === 1440) {
        // while the card closes, legend and zoom both slide right: on every frame the legend stays left of the zoom (no overlap mid-flight)
        const r = await p.evaluate((sel) => new Promise((listo) => {
          const vis = (s) => [...document.querySelectorAll(s)].find((e) => e.getClientRects().length);
          const leg = vis('.at-legend-wrap'), zoom = vis('.maplibregl-ctrl-top-right .maplibregl-ctrl-group'), huecos = [], t0 = performance.now();
          const paso = () => { if (leg && zoom) huecos.push(Math.round(zoom.getBoundingClientRect().left - leg.getBoundingClientRect().right)); if (performance.now() - t0 < 800) requestAnimationFrame(paso); else listo({ cuadros: huecos.length, minimo: huecos.length ? Math.min(...huecos) : null }); };
          vis(sel.replace(':visible', '')).click(); requestAnimationFrame(paso);
        }), boton);
        ok(r.cuadros > 0 && r.minimo >= 0, `${ruta} ${w} al cerrar: la leyenda no pasa sobre el zoom en ningún cuadro (${r.cuadros} cuadros, hueco mínimo ${r.minimo}px)`);
        await p.waitForTimeout(200);
      } else { await b.click(); await p.waitForTimeout(500); }
    }
    const m = await controles(p); ultimo = m;
    for (const c of m.lista) ok(c.oculto || c.libre, `${ruta} ${w} ${estado}: «${c.nombre}» ${c.oculto ? 'oculto' : c.libre ? 'responde' : `tapado por ${c.tapa}`}`);
    ok(!m.choca, `${ruta} ${w} ${estado}: el zoom no se encima con la leyenda`);
  }
  // closed: a disabled «Zoom out» must be the minimum zoom, so one «Zoom in» enables it and it zooms back out (and disables again)
  const zo = ultimo?.lista.find((c) => c.nombre === 'zoom out');
  if (zo?.desactivado) {
    await p.locator('.maplibregl-ctrl-zoom-in').first().click(); await p.waitForTimeout(700);
    const habil = await p.locator('.maplibregl-ctrl-zoom-out').first().isEnabled();
    ok(habil, `${ruta} ${w} cerrada: «Zoom out» desactivado sólo en el zoom mínimo (tras «Zoom in» se activa)`);
    if (habil) { await p.locator('.maplibregl-ctrl-zoom-out').first().click(); await p.waitForTimeout(700); ok(!(await p.locator('.maplibregl-ctrl-zoom-out').first().isEnabled()), `${ruta} ${w} cerrada: «Zoom out» aleja de vuelta al mínimo`); }
  }
  ok(faltan.length === 0, `${ruta} ${w}: ningún archivo propio da 404${faltan.length ? ` (${[...new Set(faltan)].join(', ')})` : ''}`);
  await ctx.close();
}
await nav.close();
console.log(fallos ? `${fallos} FAIL` : 'all checks passed');
process.exit(fallos ? 1 : 0);
