// A generic salamander in DORSAL (top) view, outline only, drawn for this atlas (own vector, generated from a width profile and a centreline by
// scripts/generar-silueta.py, 8-dic-2026: no photograph and no image of any animal was traced; its JSON output is pasted below).
// It has to read as a salamander at a glance: a broad head with eyes and nostrils, a neck, short limbs splayed in a walking pose (four fingers
// in front, five toes behind) and a long tail with a slight bow. The head-width line sits outside the head, left of the snout.
// The main drawing carries four measurement lines (total, snout-vent, tail, head width) and says «sin dato» for a missing one; the mini drawings are the same outline scaled, so species can be compared at the same scale.
// The shape is a schematic: it does not change with the species. Anchors: snout x=20, vent x=370, tail tip x=580, axis y=110, head 81–139 at its widest (x=78).
export interface Cota { id: 'total' | 'svl' | 'tail' | 'head'; label: string; value: string | null }

const CUERPO = 'M20.0 110.0C20.2 108.5 20.5 103.5 21.0 101.3C21.5 99.1 22.2 98.2 23.0 96.8C23.8 95.4 24.8 94.2 26.0 93.1C27.2 91.9 28.5 90.8 30.0 89.8C31.5 88.8 33.2 87.9 35.0 87.1C36.8 86.3 38.8 85.5 41.0 84.9C43.2 84.2 45.5 83.6 48.0 83.1C50.5 82.6 53.0 82.2 56.0 81.9C59.0 81.6 62.3 81.3 66.0 81.2C69.7 81.0 74.0 80.4 78.0 81.0C82.0 81.6 85.7 83.2 90.0 84.5C94.3 85.9 99.0 88.5 104.0 89.0C109.0 89.5 112.3 88.5 120.0 87.7C127.7 86.8 138.3 84.9 150.0 84.0C161.7 83.1 175.0 82.8 190.0 82.4C205.0 82.0 223.3 81.5 240.0 81.5C256.7 81.5 275.0 82.0 290.0 82.4C305.0 82.8 320.0 83.0 330.0 84.0C340.0 85.0 343.0 87.0 350.0 88.6C357.0 90.3 363.7 92.1 372.0 94.0C380.3 95.9 388.7 98.0 400.0 100.2C411.3 102.3 426.7 105.3 440.0 107.1C453.3 108.9 466.7 110.1 480.0 110.9C493.3 111.8 508.3 111.9 520.0 111.9C531.7 112.0 541.7 111.6 550.0 111.3C558.3 111.1 565.0 110.8 570.0 110.5C575.0 110.3 580.0 109.9 580.0 110.0C580.0 110.1 575.0 110.6 570.0 111.3C565.0 112.0 558.3 112.9 550.0 114.2C541.7 115.4 531.7 117.1 520.0 118.7C508.3 120.3 493.3 122.4 480.0 123.8C466.7 125.1 453.3 126.1 440.0 126.6C426.7 127.1 411.3 127.0 400.0 126.9C388.7 126.8 380.3 125.3 372.0 126.0C363.7 126.7 357.0 129.7 350.0 131.4C343.0 133.0 340.0 135.0 330.0 136.0C320.0 137.0 305.0 137.2 290.0 137.6C275.0 138.0 256.7 138.5 240.0 138.5C223.3 138.5 205.0 138.0 190.0 137.6C175.0 137.2 161.7 136.9 150.0 136.0C138.3 135.1 127.7 133.2 120.0 132.3C112.3 131.5 109.0 130.5 104.0 131.0C99.0 131.5 94.3 134.1 90.0 135.5C85.7 136.8 82.0 138.4 78.0 139.0C74.0 139.6 69.7 139.0 66.0 138.8C62.3 138.7 59.0 138.4 56.0 138.1C53.0 137.8 50.5 137.4 48.0 136.9C45.5 136.4 43.2 135.8 41.0 135.1C38.8 134.5 36.8 133.7 35.0 132.9C33.2 132.1 31.5 131.2 30.0 130.2C28.5 129.2 27.2 128.1 26.0 126.9C24.8 125.8 23.8 124.6 23.0 123.2C22.2 121.8 21.5 120.9 21.0 118.7C20.5 116.5 20.2 111.5 20.0 110.0Z';
/** each limb in two segments (upper wider than lower), drawn as a tube: a wide stroke in the line colour under a narrower one in the panel colour */
const TUBOS: [string, number][] = [["M150.0 92.0L148.0 66.0", 12.5], ["M148.0 66.0L132.0 54.0", 9.5], ["M146.0 128.0L158.0 152.0", 12.5], ["M158.0 152.0L170.0 164.0", 9.5], ["M334.0 92.0L350.0 70.0", 12.5], ["M350.0 70.0L370.0 64.0", 9.5], ["M338.0 128.0L328.0 152.0", 12.5], ["M328.0 152.0L312.0 166.0", 9.5]];
const PALMAS: [number, number][] = [[132, 54], [170, 164], [370, 64], [312, 166]];
const DEDOS = ["M126.5 54.6L120.2 55.3M126.9 51.9L119.1 48.6M128.6 49.7L123.2 43.1M131.0 48.6L129.9 42.3", "M175.5 164.2L181.9 164.4M174.7 166.8L182.0 171.1M172.8 168.7L177.1 176.0M170.2 169.5L170.4 175.9", "M372.3 59.0L375.2 52.9M374.2 60.4L381.0 54.5M375.3 62.4L383.9 59.8M375.5 64.7L384.4 65.9M374.7 66.9L380.5 70.4", "M311.9 171.5L311.9 178.2M309.7 171.0L305.9 179.2M307.9 169.6L301.1 175.5M306.7 167.6L298.1 170.3M306.5 165.3L299.8 164.5"];
const OJOS: [number, number][] = [[54, 90.5], [54, 129.5]];
const NARINAS: [number, number][] = [[27, 103.5], [27, 116.5]];
/** user units per screen pixel in a mini drawing at scale 1 (viewBox 580×148 in 230×59 px, «meet»): its tube outlines are sized from it */
const MINI_PX = Math.min(230 / 580, 59 / 148);

interface Props { cotas?: Cota[]; noData?: string; color?: string; schematic?: string; mini?: boolean; escala?: number; /** the species on screen: drawn thicker, in its own colour */ destacada?: boolean }

export function Silhouette(p: Props) {
  const color = p.color ?? '#f4e8c8';
  // the limbs are drawn first (outline tubes, palms and digits, then their panel-coloured fill), then the body over them, so a limb comes out from behind the flank;
  // sw is the line width in the drawing's own units, so a tube's outline matches the body's
  const dibujo = (sw: number) => (
    <>
      <g class="at-tubo">{TUBOS.map(([d, a]) => <path d={d} stroke-width={a + 2 * sw} />)}</g>
      <g fill={color} stroke="none">{PALMAS.map(([x, y]) => <circle cx={x} cy={y} r={5.5 + sw} />)}</g>
      <g>{DEDOS.map((d) => <path d={d} />)}</g>
      <g class="at-tubo" stroke="var(--sil-bg, #0a2d3a)">{TUBOS.map(([d, a]) => <path d={d} stroke-width={a} />)}</g>
      <g fill="var(--sil-bg, #0a2d3a)" stroke="none">{PALMAS.map(([x, y]) => <circle cx={x} cy={y} r={5.5} />)}</g>
      <path d={CUERPO} fill="var(--sil-bg, #0a2d3a)" />
      <g fill={color} stroke="none">{OJOS.map(([x, y]) => <circle cx={x} cy={y} r={4.2} />)}{NARINAS.map(([x, y]) => <circle cx={x} cy={y} r={1.5} />)}</g>
    </>
  );
  if (p.mini) {
    // the same outline at the scale of its length, anchored at the left like the bars of a chart, so the rows of a comparison read against each other; its line stays 1.6 px (2.6 px for the species on show)
    const e = p.escala ?? 1;
    return <svg class="at-mini" viewBox="10 36 580 148" width="230" height="59" aria-hidden="true" preserveAspectRatio="xMinYMid meet"><g fill="none" stroke={color} style={{ strokeWidth: p.destacada ? '2.6px' : '1.6px' }} stroke-linejoin="round" stroke-linecap="round" transform={`translate(20 110) scale(${e}) translate(-20 -110)`}>{dibujo((p.destacada ? 2.6 : 1.6) / (MINI_PX * e))}</g></svg>;
  }
  const c = Object.fromEntries((p.cotas ?? []).map((k) => [k.id, k]));
  const linea = (x1: number, y1: number, x2: number, y2: number, k: Cota, rotar = false, cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 - 8) => {
    const hay = k.value !== null;
    const texto = `${k.label}: ${hay ? k.value : p.noData}`;
    // the head-width line stands left of the snout, tied to the head's widest point by two light extension lines; its label goes in two lines above it
    return (
      <g class="at-cota" data-cota={k.id} data-nodata={hay ? undefined : '1'}>
        <title>{texto}</title>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke-dasharray={hay ? undefined : '5 4'} />
        {rotar ? <><line x1={x1 - 5} y1={y1} x2={x1 + 5} y2={y1} /><line x1={x2 - 5} y1={y2} x2={x2 + 5} y2={y2} /></> : <><line x1={x1} y1={y1 - 6} x2={x1} y2={y1 + 6} /><line x1={x2} y1={y2 - 6} x2={x2} y2={y2 + 6} /></>}
        {rotar
          ? <><line class="at-cota-ext" x1={x1 - 4} y1={y1} x2={78} y2={y1} /><line class="at-cota-ext" x1={x1 - 4} y1={y2} x2={78} y2={y2} /><text text-anchor="start"><tspan x={x1 - 10} y={y1 - 29}>{k.label}</tspan><tspan x={x1 - 10} y={y1 - 11}>{hay ? k.value : p.noData}</tspan></text></>
          : <text x={cx} y={cy} text-anchor="middle">{texto}</text>}
      </g>
    );
  };
  return (
    <figure class="at-sil" data-silhouette>
      <svg viewBox="-10 -6 620 262" role="img" aria-label={(p.cotas ?? []).map((k) => `${k.label}: ${k.value ?? p.noData}`).join(', ')}>
        <g fill="none" stroke={color} stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">{dibujo(2.2)}</g>
        <g class="at-cotas">
          {linea(20, 22, 580, 22, c.total, false, 300, 10)}
          {linea(20, 206, 370, 206, c.svl, false, 195, 232)}
          {linea(370, 206, 580, 206, c.tail, false, 475, 232)}
          {linea(6, 81, 6, 139, c.head, true)}
        </g>
      </svg>
      {p.schematic && <figcaption>{p.schematic}</figcaption>}
    </figure>
  );
}
