# Architecture

## Goal

A static, zero-compute, multi-axis Tolkien personality matcher. No server, no runtime dependencies, no remote calls. The entire product is `dist/`.

## Layers

```
src/core/      pure, tested logic. No DOM, no I/O.
  types.ts     schema
  matching.ts  user-vector construction, metrics, ranking, shadow/companion selection, MatchOutput
  explain.ts   bilingual dynamic explanations
  share.ts     base64url shareable answer links (no server)
  prose.ts     shared prose rule (banned dash)
  site.ts      site-URL normalisation + placeholder-host detection
src/data/      content. No logic.
  axes.ts      axis exports (imports axes.json)
  axes.json    axis definitions (source of truth)
  characters.json 157 entries; 155 matchable canon characters + 2 non-matchable (Saeros, Eärendur)
  characters.ts  typed re-export of the character dataset
  questions.ts 48 non-branching 5-point questions (4 per axis, balanced 2+ / 2-)
src/canvas/    HTML5 canvas shareable card (PNG; OG + story; RTL; heraldry)
src/security/  escaped HTML templating (Trusted Types aware)
src/i18n/      fa + en; parity-tested
src/fonts/     self-hosted Vazirmatn (SIL OFL)
src/img/       favicon + footer logo
src/main.ts    static SPA wiring (no framework)
src/styles.css RTL professional styling
scripts/validate-data.ts  CI dataset validator
scripts/odds.ts  Monte Carlo odds simulation; prints the table used in docs/FAIRNESS.md
scripts/mulberry32.ts  deterministic PRNG for the odds simulation and fairness test
scripts/gen-og.mjs  generates the Open Graph image (public/og-image.png) at build
scripts/gen-seo.mjs  generates robots.txt + sitemap.xml from VITE_SITE_URL at build (falls back locally)
tests/         Vitest (+ tests/e2e/ Playwright)
```

## Zero compute

Matching runs client-side in `src/core/matching.ts`. `match()` is pure. No network at runtime except user-clicked external links. No Cloudflare Worker, no API, no database. Shareable links are URL-hash encoded. Canvas card renders in-browser. See `docs/TURNSTILE.md` for optional protection _if_ a backend is added.

## Matching pipeline

```
answers -> buildUserVector (per-axis weighted average, clamp [-2,2], fallback neutral, track answered)
        -> rankCharacters (pool = matchable; metric; per-axis population stats; weights; tie-break slug)
        -> primary (most familiar character within 0.02 raw similarity of the best match;
           deterministic, with no familiarity-based ranking outside that margin)
        -> findShadowTwin (curated shadowTwin || inversion argmax)
        -> contributions + topReasons -> explainMatch / explainShadow (bilingual)
```

## Build

`npm run build`: `npm run og` (OG image + robots/sitemap), `tsc --noEmit`, `vite build`. `base:'./'`, relative. No SSR. `dist/`.

## Accessibility

RTL `dir`, semantic form/fieldset/legend (native radio group), progressbar, `aria-label`, focus-visible, reduced-motion, `lang`, skip-link, `<noscript>`, `dir`-aware CSS logical properties. Canvas has text fallback + downloaded PNG; screen-reader text in DOM.

## Internationalization

Farsi default, English toggle, persisted. Bilingual data. `Strings` type enforces parity (tested). Numbers rendered in Farsi digits in Farsi mode (`toFaDigits`) and Western in English; Farsi punctuation; no emdash in prose.
