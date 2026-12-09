// Prueba de la especie de cada baja del muro del memorial: el muro (deriveMemorial) y la ficha (memorialEjemplar) leen la
// especie de resolveEspecie, que toma la fila del ejemplar y, si no hay, la pista curada de memorial.ts. La tabla de abajo
// fija qué especie sale para cada nombre visible y de dónde viene; un nombre nuevo en BAJAS_VISIBLE_NAMES, o una pista que
// cambia, la hacen fallar hasta que alguien escriba aquí la especie y su fuente.
// Se ejecuta con: npm run test:memorial-especie
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BAJAS_VISIBLE_NAMES, resolveEspecie } from '../src/components/ajolotes/memorial.ts';

const SITE = join(dirname(fileURLToPath(import.meta.url)), '..');
const bundle = JSON.parse(readFileSync(join(SITE, 'src/data/ajolotes/bundle.json'), 'utf8'));

// null: ni el registro ni una pista curada dicen la especie; el muro la deja en blanco. No se adivina.
const ESPERADO = {
  Loncho: ['A. andersoni', 'palabra del fundador, 8-dic-2026; el registro la deja en blanco y la inferencia por recinto decía mexicanum'],
  Leucistica: ['A. mexicanum', 'inferencia del reporte operativo: especie en blanco en el registro, recinto AM'],
  Panchita: ['A. andersoni', 'pista curada'],
  Goldy: ['A. mexicanum', 'pista curada'],
  'Andersoni 1': ['A. andersoni', 'registro («A. andersonii»), pista curada'],
  'Larva 2': ['A. mexicanum', 'pista curada'],
  Guajolote: [null, 'sin especie en el registro ni pista curada'],
  Jaffy: [null, 'sin especie en el registro ni pista curada'],
  Moka: [null, 'sin especie en el registro ni pista curada'],
  Golden: [null, 'sin especie en el registro ni pista curada'],
};

let fallas = 0;
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) fallas++; };

// el corpus no está vacío: sin bajas ni nombres, todo lo demás pasaría sin mirar nada
ok(Array.isArray(bundle.bajas) && bundle.bajas.length > 0, `bundle.json trae ${bundle.bajas?.length ?? 0} bajas`);
ok(BAJAS_VISIBLE_NAMES.size > 0, `BAJAS_VISIBLE_NAMES trae ${BAJAS_VISIBLE_NAMES.size} nombres`);

const visibles = [...BAJAS_VISIBLE_NAMES].sort(); const tabla = Object.keys(ESPERADO).sort();
ok(JSON.stringify(visibles) === JSON.stringify(tabla), `la tabla cubre exactamente los nombres visibles (${tabla.length} de ${visibles.length})`);

for (const nombre of BAJAS_VISIBLE_NAMES) {
  if (!(nombre in ESPERADO)) continue;
  const [especie, fuente] = ESPERADO[nombre];
  const baja = bundle.bajas.find((b) => b.nombre === nombre) ?? { nombre };
  const sale = resolveEspecie(bundle, baja);
  ok(sale === especie, `${nombre}: ${String(sale)}${sale === especie ? '' : `, se esperaba ${String(especie)}`} (${fuente})`);
}

if (fallas) { console.error(`\n${fallas} falla(s)`); process.exit(1); }
console.log('\nmemorial: la especie de cada baja visible coincide con su fuente');
