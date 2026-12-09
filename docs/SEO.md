# SEO and social previews

Everything is in `index.html` + `public/`.

## Meta

- `<title>`, `meta description`, `robots index,follow`, `theme-color`, `color-scheme`, `lang="fa"`, `dir="rtl"`, `viewport`, `canonical`.
- **Open Graph:** `og:title`, `og:description`, `og:type=website`, `og:site_name`, `og:url`, `og:locale=fa_IR` + `en_US`, **`og:image` + `secure_url` + `type=image/png` + `width=1200` + `height=630` + `alt`**.
- **Twitter/X:** `twitter:card=summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image`, `twitter:image:alt`.
- **JSON-LD** `schema.org/WebApplication` (`inLanguage fa,en`, `isAccessibleForFree`, `offers price 0`, `license MIT`).
- `manifest.webmanifest`, `robots.txt`, `sitemap.xml`, favicon.
- `og-image.png` 1200x630 generated (`scripts/gen-og.mjs`, zero-dependency PNG writer).

## Site URL

`%VITE_SITE_URL%` in `index.html`, and `VITE_SITE_URL` for generated `robots.txt`/`sitemap.xml`. Set it in `.env` (`.env.example` template) or the CI environment. Local builds fall back to `https://quiz.example.com`; publishing workflows read the `VITE_SITE_URL` repository secret and fall back to `https://quiz.example.com`. In CI, `scripts/gen-seo.mjs` rejects an unset `VITE_SITE_URL` or explicitly supplied `https://YOUR-DOMAIN.example`; current repo workflows insert the `https://quiz.example.com` fallback when no secret is set. That repository fallback is not proof of the real production origin; set the secret to the actual origin. `og:image` must be an **absolute** URL.

## Per-result social previews

Dynamic per-result OG images for social crawlers need a backend or build-time generation; the app stays zero-compute. Per-result **PNG share cards** are generated in-browser via canvas (`src/canvas/card.ts`) for Telegram/X/Instagram, and no-server `#a=` links reopen your result. `docs/TURNSTILE.md` if you add a server.
