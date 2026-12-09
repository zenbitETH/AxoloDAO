// The atlas reel («32 especies»), one published post per language (comms registro-2026-11: es 9-nov, en 13 and 16-nov, pt 26-nov and 7-dic).
// Read by the home page (components/home/ReelAtlas.astro) and by the species drawer's «En redes» tab, where every species appears in it.
export const REEL_ATLAS = {
  es: { youtube: 'H5dLlyO4WSA', instagram: 'https://www.instagram.com/reel/DfiPGZXNpFU/' },
  en: { youtube: '5HSv_biDRgw', instagram: 'https://www.instagram.com/reel/DfsOjlPtR_k/' },
  pt: { youtube: 'cHoH-27tFZE', instagram: 'https://www.instagram.com/reel/DgOA1R3tGwF/' },
} as const;

/** The cover of the reel in each language, served from the site (no request to YouTube before the visitor presses play). */
export const posterReelAtlas = (locale: keyof typeof REEL_ATLAS) => `/videos/atlas/reel-atlas-${locale}.jpg`;
