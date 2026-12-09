// The home's podcast section is the AxoloDAO podcast alone: the Pulso rail, whose cards linked to Instagram posts that are not public, was
// retired on 13-nov-2026, and the AxoloNews heading left on 8-dic-2026. Reads the built home in the three languages: the podcast card with its
// playlist and no Instagram link in its section, and every Instagram link on the page going to a piece the site lists as published: the
// atlas reel (src/lib/reelAtlas.ts) or a piece of the species series (src/data/redes-especies.json).
//   npm run build, then: node scripts/test-home-sin-pulso.mjs [--dist <folder>]
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const i = process.argv.indexOf('--dist');
const dist = i > 0 ? resolve(process.argv[i + 1]) : join(SITE, 'dist');
let fallas = 0;
const ok = (c, m) => { console.log(`  ${c ? '✓' : '✗'} ${m}`); if (!c) fallas++; };
const IG = /instagram\.com\/(?:p|reel|reels|tv)\/[\w-]+/g;
const publicados = new Set([
  ...[...readFileSync(join(SITE, 'src/lib/reelAtlas.ts'), 'utf8').matchAll(IG)].map((m) => m[0]),
  ...JSON.parse(readFileSync(join(SITE, 'src/data/redes-especies.json'), 'utf8')).piezas.filter((p) => p.instagram).flatMap((p) => [...p.instagram.matchAll(IG)].map((m) => m[0])),
]);
// the corpus first: an empty list of published pieces would let any link through
ok(publicados.size >= 6, `the published Instagram pieces are read (${publicados.size})`);

for (const pre of ['', 'en/', 'pt/']) {
  const f = join(dist, pre, 'index.html');
  if (!existsSync(f)) { ok(false, `/${pre}: the built home exists (${f}: run \`npm run build\` first)`); continue; }
  const html = readFileSync(f, 'utf8');
  // the corpus first: a home without its news section would pass the sweep below
  const seccion = html.match(/<section id="news"[\s\S]*?<\/section>/)?.[0] ?? '';
  ok(seccion.length > 0, `/${pre}: the home has its podcast section`);
  // what a visitor reads: the section's text without its tags, scripts and styles
  const texto = seccion.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ');
  ok(/AxoloDAO Podcast/.test(texto) && !/AxoloNews/.test(texto), `/${pre}: the podcast section is headed AxoloDAO Podcast, with no AxoloNews`);
  ok(!IG.test(seccion), `/${pre}: no Instagram link in the podcast section`); IG.lastIndex = 0;
  ok(/youtube\.com\/playlist\?list=/.test(seccion) && /podcast-embed/.test(seccion), `/${pre}: the podcast section keeps the podcast card and its playlist`);
  const posts = [...html.matchAll(IG)].map((m) => m[0]);
  const ajenos = posts.filter((x) => !publicados.has(x));
  ok(posts.length > 0 && ajenos.length === 0, `/${pre}: every Instagram link (${posts.length}) goes to a published piece${ajenos.length ? ` (not listed: ${ajenos.join(', ')})` : ''}`);
}

console.log(fallas ? `\n${fallas} check(s) failed` : '\nall checks passed');
process.exit(fallas ? 1 : 0);
