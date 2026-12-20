# Deploy

Static output in `dist/`. No server, no compute, no runtime environment variables, no API keys. One build-time variable, `VITE_SITE_URL`, sets the published origin (canonical, Open Graph, robots, sitemap). It is optional for local builds (falls back to `https://quiz.example.com`). Publishing workflows read it from the `VITE_SITE_URL` repository secret and fail the build when it is unset or a placeholder; only the CI workflow falls back to `https://quiz.example.com`. Production uses the real origin configured there. Free plans work.

## Build

```bash
npm ci
npm run check   # typecheck + validate dataset + test + lint + format check + build
# or just:
npm run build
```

`vite.config.ts` uses `base: './'`, so `dist/` works at a domain root or under a project subpath.

## GitHub Pages (free)

1. Push to GitHub. Repo settings > Pages > Source: **GitHub Actions**.
2. `.github/workflows/pages.yml` builds and deploys on `main`.
3. Custom domain: `quiz-dev.example.com`. Original project URL: `https://<user>.github.io/<repo>/`. `base: './'` handles either root custom domains or project subpaths.
4. The workflow reads `VITE_SITE_URL` from the repository secret and fails without it (publishing workflows have no fallback). That value makes this mirror's generated canonical, Open Graph, robots, sitemap, and JSON-LD point to the production origin.

Required permissions are already in the workflow (`pages: write`, `id-token: write`).

## Cloudflare Pages (free)

No Cloudflare compute used.

1. Connect repo. Build command `npm run check`, or minimum `npm run build`. Output directory `dist`. Root directory `/`. Production branch `main`.
2. Set the build-time variable `VITE_SITE_URL` to the real origin (for example `https://quiz.example.com`); it sets canonical/OG/robots/sitemap. `NODE_VERSION=26`. No runtime environment variables.
3. Custom domain `quiz.example.com`. `docs/CLOUDFLARE.md` has DNS, GitHub Pages mirror `quiz-dev.example.com`, verification, and troubleshooting.
4. Optional Cloudflare Turnstile only if you add a backend later: `docs/TURNSTILE.md`.

## Releases

`npm version <patch|minor|major>` then `git push --follow-tags`. `.github/workflows/release.yml` runs full checks, packages `dist` as `.tar.gz` + `.zip`, creates a GitHub Release with generated notes. Manual `workflow_dispatch` also works.

## CI

`.github/workflows/ci.yml`: typecheck, `validate:data`, test, Playwright e2e, build, lint, format check; uploads `dist` artifact. `docs/VERIFICATION.md`.

## Build path

`npm run build` -> `npm run og` (OG image + robots/sitemap) + `tsc --noEmit` + `vite build`. Output `dist/`. Any static host works (GitHub Pages, Cloudflare Pages, Netlify, S3+CDN, `npx serve dist`).
