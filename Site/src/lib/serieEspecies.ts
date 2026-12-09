// The species series on the home: one entry per species with its own published pieces (redes-especies.json, `propia`), in episode order
// (e01, e02, …), each with its YouTube short, Instagram reel and Instagram carousel when they exist. A new species reaches the home by
// adding its pieces to redes-especies.json, the same file the species drawer's «En redes» tab reads.
import REDES from '@/data/redes-especies.json';

interface Pieza { id: string; especies: string[]; propia: boolean; fecha: string; youtube?: string; poster?: string; instagram?: string; tipo?: 'reel' | 'carrusel'; titulo?: string }

export interface EntradaSerie {
  especie: string;
  episodio: number;
  short: { youtube: string; poster: string; titulo: string; fecha: string } | null;
  reel: { instagram: string; fecha: string } | null;
  carrusel: { instagram: string; fecha: string } | null;
}

const piezas = (REDES as { piezas: Pieza[] }).piezas.filter((p) => p.propia);
const porEspecie = new Map<string, EntradaSerie>();
for (const p of piezas) {
  // a piece of the series names one species and carries its episode in its id («e03-short»); anything else is a data error, caught at build
  if (p.especies.length !== 1) throw new Error(`[serie] la pieza ${p.id} es propia pero nombra ${p.especies.length} especies`);
  const m = /^e(\d+)-/.exec(p.id);
  if (!m) throw new Error(`[serie] la pieza ${p.id} no lleva su episodio en el id (eNN-…)`);
  const especie = p.especies[0];
  const e = porEspecie.get(especie) ?? { especie, episodio: Number(m[1]), short: null, reel: null, carrusel: null };
  if (e.episodio !== Number(m[1])) throw new Error(`[serie] ${especie} tiene piezas de dos episodios (${e.episodio} y ${m[1]})`);
  if (p.youtube) {
    if (!p.poster || !p.titulo) throw new Error(`[serie] el short ${p.id} no trae portada o título`);
    e.short = { youtube: p.youtube, poster: p.poster, titulo: p.titulo, fecha: p.fecha };
  }
  if (p.instagram && p.tipo === 'reel') e.reel = { instagram: p.instagram, fecha: p.fecha };
  if (p.instagram && p.tipo === 'carrusel') e.carrusel = { instagram: p.instagram, fecha: p.fecha };
  porEspecie.set(especie, e);
}

export const SERIE: EntradaSerie[] = [...porEspecie.values()].sort((a, b) => a.episodio - b.episodio);
