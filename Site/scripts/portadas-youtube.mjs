// The posters of the Shorts the site plays (the atlas reel in each language and the species series) are the covers set on YouTube, served from the site
// so nothing is asked of YouTube before a visitor presses play. Run after changing a cover on YouTube:
//
//   npm run portadas:youtube              writes every poster from its current YouTube cover
//   npm run portadas:youtube -- --comprobar   writes nothing; exits 1 if any poster differs from its cover
//
// The cover of a Short is oardefault.jpg (720×1280). Some Shorts have none; then the cover is the sharp 9:16 strip in the middle of maxresdefault.jpg
// (1280×720, the cover between two blurred copies of itself). Until 8-dic the posters were frames from inside each video, not the covers.
// The podcast card's cover is not here: it is the series cover cut by hand from one episode's (see src/components/PodcastCard.astro).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const SITE = join(dirname(fileURLToPath(import.meta.url)), '..');
const comprobar = process.argv.includes('--comprobar');

const piezas = [];
const reel = readFileSync(join(SITE, 'src/lib/reelAtlas.ts'), 'utf8');
for (const m of reel.matchAll(/^\s*(es|en|pt): \{ youtube: '([A-Za-z0-9_-]{11})'/gm)) piezas.push({ id: m[2], salida: `/videos/atlas/reel-atlas-${m[1]}.jpg` });
if (piezas.length !== 3) throw new Error(`src/lib/reelAtlas.ts: expected the reel in 3 languages, read ${piezas.length}`);
const redes = JSON.parse(readFileSync(join(SITE, 'src/data/redes-especies.json'), 'utf8'));
for (const p of redes.piezas) {
  if (p.soloEnlace || !p.youtube) continue;
  if (!p.poster) throw new Error(`redes-especies.json: ${p.id} plays on the site without a poster`);
  piezas.push({ id: p.youtube, salida: p.poster });
}

const bajar = async (url) => {
  const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
  // a missing thumbnail comes back as a grey placeholder image with status 404: the status decides, never the body
  return r.status === 200 ? Buffer.from(await r.arrayBuffer()) : null;
};

const portada = async (id) => {
  const oar = await bajar(`https://i.ytimg.com/vi/${id}/oardefault.jpg`);
  if (oar) {
    const { width, height } = await sharp(oar).metadata();
    if (width * 16 !== height * 9) throw new Error(`${id}: oardefault is ${width}×${height}, not 9:16`);
    return { fuente: 'oardefault', img: sharp(oar).resize(540, 960) };
  }
  const max = await bajar(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`);
  if (!max) throw new Error(`${id}: YouTube has neither oardefault nor maxresdefault`);
  const { width, height } = await sharp(max).metadata();
  if (width !== 1280 || height !== 720) throw new Error(`${id}: maxresdefault is ${width}×${height}, not 1280×720`);
  return { fuente: 'middle of maxresdefault', img: sharp(max).extract({ left: 438, top: 0, width: 405, height: 720 }) };
};

// a 36×64 grey thumbnail: re-encoding moves it by about 1, a different picture by 20 or more
const huella = (img) => sharp(img).greyscale().resize(36, 64, { fit: 'fill' }).raw().toBuffer();
const distancia = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length;

let distintas = 0;
for (const { id, salida } of piezas) {
  const { fuente, img } = await portada(id);
  const jpg = await img.jpeg({ quality: 84, progressive: true, mozjpeg: true }).toBuffer();
  const archivo = join(SITE, 'public', salida);
  const d = existsSync(archivo) ? distancia(await huella(jpg), await huella(readFileSync(archivo))) : Infinity;
  const igual = d <= 6;
  if (!igual) distintas++;
  if (!comprobar && !igual) writeFileSync(archivo, jpg);
  console.log(`${igual ? '=' : comprobar ? '≠' : '↻'} ${id} → public${salida} (${fuente}; distance to the poster on disk ${d === Infinity ? 'none' : d.toFixed(1)})`);
}
console.log(comprobar ? `${distintas} of ${piezas.length} posters differ from their YouTube cover` : `${distintas} of ${piezas.length} posters rewritten`);
if (comprobar && distintas) process.exit(1);
