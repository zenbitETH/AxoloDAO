import { useEffect, useRef } from 'preact/hooks';

// The DNA shapes live in the side gutters, outside the hero's text columns (review, 22-oct: they covered the subtitle, the problem/solution
// blocks and the sections below); the logo alone floats in the centre, behind the title, at low opacity. They only show on screens wide enough to have gutters, and the whole stage fades once the first
// section after the hero (#atlas) reaches the upper half of the screen.
// Six B-DNA helices, three in each gutter, each side with the three AxoloDAO accents (8-dic: the founder dropped the curled strands,
// dnaShape.svg, and asked for the omics notebook's helix on both sides, in all the brand colours)
const DNA_STRANDS = [
  { top: '17%', left: '1.5%', size: 150, rot: -14, dur: 26, delay: 0,   depth: 0.35, hue: 'teal' },
  { top: '43%', left: '3%',   size: 125, rot: 18,  dur: 32, delay: -11, depth: 0.6,  hue: 'ocre' },
  { top: '68%', left: '1%',   size: 150, rot: -6,  dur: 22, delay: -5,  depth: 0.45, hue: 'rosa' },
  { top: '19%', left: '87%',  size: 160, rot: 10,  dur: 28, delay: -6,  depth: 0.55, hue: 'rosa' },
  { top: '45%', left: '90%',  size: 120, rot: -18, dur: 30, delay: -14, depth: 0.75, hue: 'teal' },
  { top: '67%', left: '88%',  size: 150, rot: -22, dur: 24, delay: -3,  depth: 0.65, hue: 'ocre' },
] as const;

// B-DNA, two turns, side view (dnaInfinity.svg, 786x254, drawn by scripts/generar-adn.py)
const ADN_ASPECT = 0.323;
const ADN_URL = '/logos/dnaInfinity.svg';

const HUE_COLOR: Record<'teal' | 'rosa' | 'ocre', string> = {
  teal: '#009C9C',
  rosa: '#E85D75',
  ocre: '#D4925F',
};

export default function HeroParallax() {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    // the stage belongs to the hero: hidden from the moment #atlas reaches the upper part of the screen and for the rest of the page below it
    // (until 8-dic it came back once #atlas scrolled past, behind every later section); this is not motion, so it runs with reduced motion too
    const species = document.getElementById('atlas') ?? document.getElementById('species');
    let io: IntersectionObserver | null = null;
    if (species) {
      io = new IntersectionObserver(
        ([entry]) => {
          const debajo = !entry.isIntersecting && entry.boundingClientRect.top > 0;
          stage.style.setProperty('--stage-opacity', debajo ? '1' : '0');
        },
        // only once #atlas reaches the upper part of the screen: on a 1080-high screen it already shows below the hero at load
        { threshold: 0, rootMargin: '0px 0px -55% 0px' },
      );
      io.observe(species);
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return () => io?.disconnect();

    let raf = 0;
    let latest = 0;

    const update = () => {
      raf = 0;
      stage.style.setProperty('--scrollY', `${latest}`);
    };

    const onScroll = () => {
      latest = window.scrollY;
      if (!raf) raf = requestAnimationFrame(update);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
      io?.disconnect();
    };
  }, []);

  return (
    <div
      ref={stageRef}
      class="hero-parallax pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      style={{ opacity: 'var(--stage-opacity, 1)' }}
      aria-hidden="true"
    >
      <div class="absolute left-1/2 top-[18%] h-[32rem] w-[32rem] -translate-x-1/2 rounded-full bg-teal/25 blur-3xl" />
      <div class="absolute right-[-6rem] top-[40%] h-72 w-72 rounded-full bg-rosa/20 blur-3xl" />
      <div class="absolute bottom-[-4rem] left-[-4rem] h-80 w-80 rounded-full bg-ocre/15 blur-3xl" />

      {/* the logo floats in the centre, behind the hero title (23-oct), faint enough for the title to keep its contrast */}
      <img
        src="/logos/axolodaoicon.svg"
        alt=""
        class="hero-parallax-icon absolute left-1/2 top-[calc(30%+4rem)] h-[20rem] w-[20rem] sm:h-[30rem] sm:w-[30rem]"
      />

      {DNA_STRANDS.map((s, i) => (
        <div
          key={i}
          class="hero-parallax-strand absolute hidden xl:block"
          style={{
            top: s.top,
            left: s.left,
            width: `${s.size}px`,
            height: `${s.size * ADN_ASPECT}px`,
            color: HUE_COLOR[s.hue],
            ['--depth' as any]: s.depth,
            ['--rot0' as any]: `${s.rot}deg`,
            ['--spin-dur' as any]: `${s.dur}s`,
            ['--spin-delay' as any]: `${s.delay}s`,
            ['--mask-url' as any]: `url('${ADN_URL}')`,
          }}
        >
          <div class="hero-parallax-spin hero-parallax-dna" />
        </div>
      ))}
    </div>
  );
}
