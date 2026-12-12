import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import { spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Every build checks itself before it counts as built, on the directory this build wrote (npm run build, build:sitio and --outDir alike;
// build:sitio calls `astro build` directly, so npm's prebuild never runs there): the dates (scripts/check-fechas.mjs), then the home's claims
// (scripts/check-hero-estado.mjs: it claims only what the build can back, and no page ships without the atlas data files). A failure fails the build.
const correr = (script, args = []) => spawnSync(process.execPath, ['--experimental-strip-types', '--no-warnings', fileURLToPath(new URL(script, import.meta.url)), ...args], { stdio: 'inherit' });
const comprobarPortada = {
  name: 'comprobar-portada',
  hooks: {
    'astro:build:done': ({ dir }) => {
      // a build that fails a check leaves nothing behind that could be deployed
      const falla = (motivo) => { rmSync(fileURLToPath(dir), { recursive: true, force: true }); throw new Error(motivo); };
      if (correr('./scripts/check-fechas.mjs').status !== 0) falla('check-fechas: a published date breaks its rules (see above); the output was removed');
      if (correr('./scripts/check-hero-estado.mjs', ['--dist', fileURLToPath(dir)]).status !== 0) falla('check-hero-estado: the home claims something this build cannot back (see above); the output was removed');
    },
  },
};

export default defineConfig({
  site: 'https://axolodao.org',
  output: 'static',
  // Astro 7 strips whitespace between elements with JSX rules by default ('jsx'); true keeps the HTML-aware compression of Astro 5 and 6,
  // which leaves one space between inline elements, so no text runs together
  compressHTML: true,
  integrations: [
    preact({ compat: false }),
    sitemap({
      // the password preview of the omics notebook (src/pages/omicas.astro) is noindex and stays out of the sitemap
      filter: (page) => !/^\/(en\/|pt\/)?omicas\/?$/.test(new URL(page).pathname),
      i18n: {
        defaultLocale: 'es',
        locales: { es: 'es-MX', en: 'en-US', pt: 'pt-BR' },
      },
    }),
    comprobarPortada,
  ],
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en', 'pt'],
    routing: {
      prefixDefaultLocale: false,
      redirectToDefaultLocale: false,
    },
    fallback: { en: 'es', pt: 'es' },
  },
  vite: {
    build: {
      assetsInlineLimit: 0,
      // CSS is still minified by esbuild, as under Astro 5. Vite 8's default minifier, Lightning CSS, rewrites the CSS for the newest browsers:
      // where a backdrop-filter is followed by its -webkit- twin it keeps only the twin (Chrome then draws no blur), it turns
      // min-width queries into range syntax (Safari before 16.4 ignores them) and it drops the -webkit- test from @supports.
      cssMinify: 'esbuild',
      // Astro builds for 'esnext', so esbuild would keep the range syntax (`width >= 640px`) that Astro 7's compiler writes into component
      // styles, and Chromium before 104 and Safari before 16.4 ignore those queries. Chrome 103 is the last Chromium without range syntax:
      // esbuild writes the queries back as min-width and max-width, which Safari before 16.4 reads too, and changes nothing else.
      // Adding 'safari16.3' and 'ios16.3' would also add -webkit-backdrop-filter to the blur rules that lack it, so Safari and iOS before 18
      // would draw a blur they don't draw today: a design choice, left out here.
      cssTarget: ['chrome103'],
    },
    // Tailwind 3 through PostCSS: the same two plugins, in the same order, that @astrojs/tailwind added (its last release stops at Astro 5).
    // No base styles are injected (it ran with applyBaseStyles: false) and no postcss config file is read (there is none).
    css: { postcss: { plugins: [tailwindcss(), autoprefixer()] } },
  },
});
