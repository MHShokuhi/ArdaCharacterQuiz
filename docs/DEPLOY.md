# Deploy

Hostnames such as `quiz.example.com` below are upstream placeholders. Replace them with your own.

Static output in `dist/`. No server, no compute, no runtime environment variables, no API keys. One build-time variable, `VITE_SITE_URL`, sets the published origin (canonical, Open Graph, robots, sitemap). It is optional for local builds (upstream fallback `https://quiz.example.com`). Native Cloudflare Pages builds read it from the Cloudflare project environment. The GitHub Pages mirror and release workflows read it from the GitHub repository secret and fail the build when it is unset or a placeholder; only the CI workflow falls back to `https://quiz.example.com`. Free plans work. `docs/SELF-HOSTING.md` is the clone-and-go checklist.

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
3. Optional custom domain: `quiz-dev.yourdomain.com`. Original project URL: `https://<user>.github.io/<repo>/`. `base: './'` handles either root custom domains or project subpaths.
4. The workflow reads `VITE_SITE_URL` from the repository secret and fails without it (publishing workflows have no fallback). That value makes this mirror's generated canonical, Open Graph, robots, sitemap, and JSON-LD point to the production origin. This secret does not reach Cloudflare Pages builds.

Required permissions are already in the workflow (`pages: write`, `id-token: write`).

## Cloudflare Pages (free)

No Cloudflare compute used.

1. Connect repo. Build command `npm run check`, or minimum `npm run build`. Output directory `dist`. Root directory `/`. Production branch `main`.
2. In the Cloudflare project environment (Production and Preview), set `VITE_SITE_URL` to your real origin (for example `https://my-arda-quiz.pages.dev` or `https://quiz.yourdomain.com`), `NODE_VERSION=26`, and `REQUIRE_SITE_URL=1`. It sets canonical/OG/robots/sitemap. No runtime environment variables.
3. Cloudflare dashboard: **Settings > Build > Branch control > Preview branch: None**, so Cloudflare builds only `main`, not every PR branch.
4. Optional custom domain, for example `quiz.yourdomain.com`. `docs/CLOUDFLARE.md` has DNS, the optional GitHub Pages mirror, verification, and troubleshooting.
5. Optional Cloudflare Turnstile only if you add a backend later: `docs/TURNSTILE.md`.

## Releases

`npm version <patch|minor|major>` then `git push --follow-tags`. `.github/workflows/release.yml` runs full checks, packages `dist` as `.tar.gz` + `.zip`, creates a GitHub Release with generated notes. Manual `workflow_dispatch` also works.

## CI

`.github/workflows/ci.yml`: typecheck, `validate:data`, test, Playwright e2e, build, lint, format check; uploads `dist` artifact. `docs/VERIFICATION.md`.

## Build path

`npm run build` -> `npm run og` (OG image + robots/sitemap) + `tsc --noEmit` + `vite build`. Output `dist/`. Any static host works (GitHub Pages, Cloudflare Pages, Netlify, S3+CDN, `npx serve dist`).
