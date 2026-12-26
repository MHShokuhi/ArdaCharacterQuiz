# ArdaCharacterQuiz

**Multi-axis Tolkien Legendarium personality engine.** Bilingual Farsi/English; switch languages anytime.

"Which Character Are You?" rebuilt as vector matching instead of a BuzzFeed-style branching quiz. It solves the usual Tolkien-quiz failure mode that everyone comes out as Aragorn, Gandalf, or Legolas. The app maps you onto **twelve psychological and thematic axes**, then matches your vector against **155 canon characters** drawn from seven books: _The Lord of the Rings_, _The Hobbit_, _The Silmarillion_, _Unfinished Tales_, _Beren and Luthien_, _The Children of Húrin_ and _The Fall of Gondolin_.

**Fully static. No backend. No compute. No API keys. No database.** Everything runs in the browser. Deploy to Cloudflare Pages or GitHub Pages on a free plan. No fan-fiction sources; no per-character quotes or citation lists are tracked. Each character links to its Arda.ir entry, or the encyclopedia index when Arda.ir has no dedicated entry.

## خلاصه (فارسی)

یک برنامه‌ی وب فارسی. «کدام شخصیت رشته‌افسانه تالکین هستید؟» به‌صورت تطبیق برداری چندمحوره، نه آزمون شاخه‌دار سطحی. دوازده محور روانی و موضوعی، ۱۵۵ شخصیت از کتاب‌های جی. آر. آر. تالکین.

## Features

- **Vector matching, not branching.** Each answer is independent; nothing you choose hides later questions. You become a point in `[-2, 2]^12`.
- **Twelve axes**, each bipolar: Ambition vs. Contentment; Oath-bound Fidelity vs. Adaptability; Craft/Creation vs. Preservation; Solitude vs. Fellowship; Hope (Estel) vs. Doom/Fatalism; Lore/Curiosity vs. Action; Mercy vs. Vengeance; Loyalty vs. Independence; Courage vs. Prudence; Humility vs. Pride; Guile vs. Candour; Nature vs. Stone and Forge. See `src/data/axes.json`.
- **Matching engine.** Default metric is hybrid: 0.8 * Pearson correlation (normalised to 0..1) + 0.2 * Euclidean similarity against a de-attenuated (1.5x) user vector + 0.25 * extremity prior (character norm over sqrt(dims) * 4, so at most 0.5), normalised by the 1.25 weight sum. The extremity prior offsets the penalty that magnitude terms place on extreme archetypes (heroes and villains scored with many +-2 traits), which would otherwise be nearly unreachable. Similarity ranking is independent of fame; the primary is the best-known character within 0.02 of the raw top match, so familiarity can never cost more than two percentage points (except when an all-neutral profile uses the curated everyman pool). Selection is deterministic. `cosine`, `euclidean`, `centered-cosine`, and `pearson` are also available. See `src/core/matching.ts`.
- **Primary match.** Bounded familiarity tie-break over all 155 matchable characters; **shadow / flawed twin** (curated `shadowTwin`, with an algorithmic inversion fallback).
- **Iconic companion.** Alongside your best match, the result shows the best-known character among your ten closest matches, so a familiar face is never buried by deep-lore near-ties.
- **Dynamic explanation.** Bilingual (Farsi/English) breakdown of which axes you share, reading your actual scores.
- **Shareable result cards.** HTML5 `<canvas>` PNG generation, Persian OR English (one language per card, user picks), Open Graph `1200x630`, Instagram story `1080x1920`, heraldic shield from house colors + crest, up to top 3 matching traits. Share to Telegram / X. Shareable no-server link encodes your answers.
- **Bilingual Farsi/English.** Default Farsi (`lang="fa"`, `dir="rtl"`), English toggle, self-hosted Vazirmatn (SIL OFL), full i18n parity tests; switch between the two languages. Simplified heraldic shields are original; Tolkien heraldry varies by source.
- **Zero compute.** No serverless functions, no edge workers, no API. Optional Cloudflare Turnstile guidance for any backend you later add: `docs/TURNSTILE.md`.

## Quick start

```bash
cd ArdaCharacterQuiz
npm ci
npm run dev          # local dev server
npm run check        # typecheck + validate dataset + test + lint + format check + build
npm run build        # -> dist/  (static)
npm run preview      # preview built site
```

No runtime dependencies. Node 26 for building; repo `engines` accepts Node `^22.13.0 || ^24 || >=26`. The shipped site is plain HTML/CSS/JS. `.node-version` pins Node `26`.

`VITE_SITE_URL` sets the canonical/Open Graph origin. It is optional locally; without it, builds use the upstream fallback `https://quiz.example.com`. Native Cloudflare Pages builds do not read GitHub secrets, so set it in the Cloudflare project environment. The GitHub Pages mirror and release workflows read it from the repository secret. Set `REQUIRE_SITE_URL=1` to make a placeholder origin fail the build.

## Self-hosting

The hostnames in these docs (`quiz.example.com`, `quiz-dev.example.com`) are upstream placeholders. Replace them with your own. `docs/SELF-HOSTING.md` covers local setup, Cloudflare Pages on `<project>.pages.dev`, custom subdomains, the optional GitHub Pages mirror, and verification.

## Build output

`npm run build` emits `dist/`. Point any static host at `dist/`. Relative `base: './'`. `docs/DEPLOY.md` covers GitHub Pages and Cloudflare Pages; both run free with no compute. `docs/SELF-HOSTING.md` is the clone-and-deploy checklist.

## Data

- `src/data/axes.json` - twelve axes, Farsi + English; `src/data/axes.ts` exports them.
- `src/data/characters.json` - 155 matchable characters (157 entries; two non-matchable: Saeros, Eärendur). Schema in `src/core/types.ts`. Editorial scoring on `[-2, 2]`, integer. `docs/DATA.md` documents methodology, the **no fan-fiction** policy, canon contradictions, and Farsi-name provenance.
- `src/data/questions.ts` - 48 five-point questions, no branching, Farsi + English.
- `scripts/validate-data.ts` - CI-run dataset validator (`npm run validate:data`).

**On honesty:** trait scores are an editorial reading of canon, not a measurement of the character. Where Tolkien's own sources conflict (for example, Glorfindel in _The Silmarillion_ vs. _The Lord of the Rings_; Mim/Mîm; Finduilas; "Wandering Tam"), docs/DATA.md records the conflict. `docs/DATA.md` lists what was checked.

## Testing

`npm test` (Vitest). Coverage of the matching math, shadow and companion selection, First-Age primaries, determinism, edge cases, dataset integrity, share-link round-trip, i18n parity, explanation output, and canvas card text fitting.

`npm run test:e2e` (Playwright, Chromium) drives the real UI: intro -> quiz -> result -> restart, review jump-to-question, incomplete share-link resume, the finish guard, clipboard fallback, language toggle/persistence, and PNG card download. Install the browser once with `npx playwright install chromium`. `docs/VERIFICATION.md` is the evidence path.

## GitHub Actions

- `.github/workflows/ci.yml` - typecheck, validate dataset, test, Playwright e2e, build, lint, format check; uploads `dist`.
- `.github/workflows/pages.yml` - build + deploy the optional GitHub Pages mirror; generated canonical points to `VITE_SITE_URL`.
- `.github/workflows/release.yml` - on `v*.*.*` tag, run full checks, package `dist` (`.tar.gz` + `.zip`), publish a GitHub Release.

Set GitHub Pages source to **GitHub Actions**. The upstream docs use `quiz.example.com` as a placeholder; your Cloudflare Pages hostname is whatever you configure. `docs/SELF-HOSTING.md`, `docs/DEPLOY.md`, `docs/CLOUDFLARE.md`, and `docs/SEO.md` cover deployment; release instructions are in `docs/DEPLOY.md`.

## Optional Cloudflare Turnstile

Not required: there is no server to protect. `docs/TURNSTILE.md` shows how to add Turnstile + a tiny Cloudflare Pages Function **if you later** add a rate-limited sharing or saving endpoint. Core quiz stays static.

## Contributing

`CONTRIBUTING.md`. Data corrections (especially canon and Farsi names) are welcome. No fan-fiction.

## License

MITNC-1.0 ([`LICENSE`](LICENSE)). Tolkien texts remain the property of their rights-holders; no copyrighted Tolkien prose is used. Bundled Vazirmatn font: SIL OFL 1.1. See `LICENSE`.
