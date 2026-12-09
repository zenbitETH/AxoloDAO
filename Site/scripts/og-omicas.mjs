// The share card of axolodao.org/omicas: `npm run og:omicas` (a real Chrome; set CHROME_PATH if it is elsewhere).
// The page has no layout (the notebook replaces it once the password is right), so it writes its own og: and twitter: tags; they point at
// public/og/omicas.jpg, 1200×630, which this script draws. The card is committed: the site's build does not need Chrome.
// Its line is the notebook's own («Desde cero» goes «de los átomos y el azar» to what the courses take for granted); the helix is the hero's
// B-DNA (public/og/omicas-adn.svg, a copy of the drawing scripts/generar-adn.py makes), in the three brand accents.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SALIDA = join(SITE, 'public/og/omicas.jpg');
const datos = (f, tipo) => `data:${tipo};base64,${readFileSync(join(SITE, f)).toString('base64')}`;
const logo = datos('public/logos/AxoloDAO.svg', 'image/svg+xml');
const adn = datos('public/og/omicas-adn.svg', 'image/svg+xml');

const helice = (x, y, ancho, giro, color, opacidad) =>
  `<div style="position:absolute;left:${x}px;top:${y}px;width:${ancho}px;height:${Math.round(ancho * 0.323)}px;transform:rotate(${giro}deg);background:${color};opacity:${opacidad};-webkit-mask:url(${adn}) center/contain no-repeat;mask:url(${adn}) center/contain no-repeat"></div>`;

const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&family=Montserrat:wght@600;700&display=block">
<style>
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; overflow: hidden; position: relative; color: #F6EFE0; font-family: Montserrat, sans-serif;
    background: radial-gradient(60% 80% at 12% 20%, rgba(0,156,156,.28), transparent 70%), radial-gradient(50% 70% at 95% 95%, rgba(232,93,117,.22), transparent 70%), #071F29; }
  .texto { position: absolute; left: 72px; top: 64px; width: 640px; }
  .logo { width: 250px; height: 62px; background: #F6EFE0; -webkit-mask: url(${logo}) left center/contain no-repeat; mask: url(${logo}) left center/contain no-repeat; }
  h1 { margin-top: 70px; font: 800 92px/0.98 'Baloo 2', sans-serif; letter-spacing: -0.01em; }
  p { margin-top: 26px; font-weight: 600; font-size: 33px; line-height: 1.3; color: #b9cdd3; }
  .chip { position: absolute; left: 72px; bottom: 64px; padding: 12px 24px; border: 2px solid #7FE0E0; border-radius: 999px; color: #7FE0E0; font-weight: 700; font-size: 24px; }
</style></head>
<body>
  ${helice(700, 70, 560, -28, '#009C9C', 0.95)}
  ${helice(760, 250, 500, -28, '#E85D75', 0.9)}
  ${helice(700, 420, 540, -28, '#D4925F', 0.85)}
  <div class="texto">
    <div class="logo" role="img" aria-label="AxoloDAO"></div>
    <h1>Libreta de ómicas</h1>
    <p>De los átomos y el azar al análisis de datos en R.</p>
  </div>
  <div class="chip">Vista previa con contraseña</div>
</body></html>`;

const chrome = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean).find((c) => existsSync(c));
if (!chrome) { console.error('no Chrome or Chromium found: set CHROME_PATH'); process.exit(1); }
const { chromium } = await import('playwright-core');
const navegador = await chromium.launch({ executablePath: chrome });
const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 } });
await pagina.setContent(html, { waitUntil: 'networkidle' });
await pagina.evaluate(() => document.fonts.ready);
// the fonts must be the brand's, not a fallback: a card drawn in system fonts is not written
const fuentes = await pagina.evaluate(() => ['800 92px "Baloo 2"', '600 33px Montserrat'].map((f) => document.fonts.check(f)));
if (fuentes.includes(false)) { console.error(`the brand fonts did not load (${fuentes}): no card written`); process.exit(1); }
await pagina.screenshot({ path: SALIDA, type: 'jpeg', quality: 88 });
await navegador.close();
console.log(`og:omicas → ${SALIDA}`);
