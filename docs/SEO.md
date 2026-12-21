# SEO and social previews

Everything is in `index.html` + `public/`.

## Meta

- `<title>`, `meta description`, `robots index,follow`, `theme-color`, `color-scheme`, `lang="fa"`, `dir="rtl"`, `viewport`, `canonical`.
- **Open Graph:** `og:title`, `og:description`, `og:type=website`, `og:site_name`, `og:url`, `og:locale=fa_IR` + `en_US`, **`og:image` + `secure_url` + `type=image/png` + `width=1200` + `height=630` + `alt`**.
- **Twitter/X:** `twitter:card=summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image`, `twitter:image:alt`.
- **JSON-LD** `schema.org/WebApplication` (`inLanguage fa,en`, `isAccessibleForFree`, `offers price 0`, `license MITNC-1.0`).
- `manifest.webmanifest`, `robots.txt`, `sitemap.xml`, favicon.
- `og-image.png` 1200x630 generated (`scripts/gen-og.mjs`, zero-dependency PNG writer).

## Site URL

`%VITE_SITE_URL%` in `index.html`, and `VITE_SITE_URL` for generated `robots.txt`/`sitemap.xml`. Set it in `.env` for local builds, in the Cloudflare Pages project environment for native Pages builds, or in the GitHub repository secret for the Pages mirror and release workflows. Local builds fall back to the upstream default `https://quiz.example.com`; that fallback is not your origin. Publishing workflows fail the build when it is unset or a placeholder, while only the CI workflow falls back to `https://quiz.example.com`. In CI, `scripts/gen-seo.mjs` rejects an unset `VITE_SITE_URL` or explicitly supplied `https://YOUR-DOMAIN.example`; `REQUIRE_SITE_URL=1` also rejects reserved example hosts in `vite.config.ts`. `docs/SELF-HOSTING.md` has the full checklist. `og:image` must be an **absolute** URL.

## Per-result social previews

Dynamic per-result OG images for social crawlers need a backend or build-time generation; the app stays zero-compute. Per-result **PNG share cards** are generated in-browser via canvas (`src/canvas/card.ts`) for Telegram/X/Instagram, and no-server `#a=` links reopen your result. `docs/TURNSTILE.md` if you add a server.
