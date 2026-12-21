# Self-hosting your own copy

This repository is a static site. One build-time value, `VITE_SITE_URL`, decides the absolute URLs in canonical, Open Graph, Twitter, JSON-LD, `robots.txt`, `sitemap.xml`, and share text. Set it to the origin people actually open.

## What to change

| Value                     | Where it belongs                                                       | Notes                                                                              |
| ------------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `VITE_SITE_URL`           | Cloudflare Pages project environment variables, Production and Preview | Needed for native Cloudflare builds. GitHub secrets are not visible to Cloudflare. |
| `NODE_VERSION`            | Same Cloudflare screen                                                 | `26`. The repo `.node-version` also pins `26`.                                     |
| `REQUIRE_SITE_URL`        | Same Cloudflare screen                                                 | Recommended `1`. The build fails instead of shipping the upstream placeholder.     |
| `VITE_SITE_URL`           | GitHub repository secret                                               | Only for `.github/workflows/pages.yml` and `release.yml`.                          |
| `VITE_SITE_URL`           | Local `.env`                                                           | Optional. Copy `.env.example`.                                                     |
| Custom domain             | Cloudflare Pages and DNS                                               | Optional. A `pages.dev` hostname works first.                                      |
| Cloudflare project name   | Cloudflare Pages                                                       | Decides `<project>.pages.dev`. Pick your own.                                      |
| `name` in `wrangler.toml` | Repo                                                                   | Only if you deploy with Wrangler instead of the dashboard.                         |

`VITE_SITE_URL` must be absolute `http(s)`, with no credentials, query, or fragment. On Cloudflare Pages use an origin with no path, for example `https://my-arda-quiz.pages.dev` or `https://quiz.yourdomain.com`. A path is only correct when the app is served from a subpath, as on a GitHub Pages project site (`https://user.github.io/repo`).

## What not to change

- `arda.ir` links in `src/data/characters.json` and `src/main.ts` are content links to the character encyclopedia.
- `quiz.tolkit.ir` in tests is a sample domain.
- `quiz.example.com` and `quiz-dev.example.com` in the docs are upstream placeholders, not live sites.

## Local run

```bash
git clone <your-repo-url>
cd <repo-directory>
npm ci
npm run dev
```

No environment variable is needed to run the app. To exercise your own SEO output locally, create `.env` from `.env.example` and set `VITE_SITE_URL`. Without it, local builds use the upstream fallback `https://quiz.example.com`.

## Cloudflare Pages on pages.dev

1. Push your copy to GitHub.
2. Cloudflare dashboard: **Workers & Pages > Create > Pages > Connect to Git**. Select your repo.
3. **Production branch:** `main`.
4. **Project name:** your own, for example `my-arda-quiz`. The hostname becomes `https://my-arda-quiz.pages.dev`.
5. **Root directory:** `/`.
6. **Build command:** `npm run check`. Minimum: `npm run build`.
7. **Build output directory:** `dist`.
8. **Environment variables** for Production and Preview:
   - `VITE_SITE_URL=https://my-arda-quiz.pages.dev`
   - `NODE_VERSION=26`
   - `REQUIRE_SITE_URL=1`
9. Deploy and open the `pages.dev` URL.

The GitHub secret plays no part in this flow. If `VITE_SITE_URL` is missing, `scripts/gen-seo.mjs` exits during a CI build. If it is still the upstream placeholder, `REQUIRE_SITE_URL=1` makes `vite.config.ts` throw.

## Custom subdomain

You can attach a domain after the first deploy.

1. Cloudflare Pages project: **Custom domains > Set up a custom domain**, for example `quiz.yourdomain.com`.
2. If the DNS zone is on the same Cloudflare account, Cloudflare creates the CNAME. Otherwise add:

   ```text
   Type: CNAME
   Name: quiz
   Target: <project>.pages.dev
   Proxy status: Proxied
   TTL: Auto
   ```

3. Wait for the certificate. If the zone has CAA records, they must allow Cloudflare's certificate authority.
4. Change `VITE_SITE_URL` to `https://quiz.yourdomain.com` in Production and Preview, then redeploy.
5. Confirm the canonical URL and `og:image` use the new host.

Preview deployments use the same `VITE_SITE_URL` by default, so previews canonicalize to production. That is intentional. A separate Preview value is possible, but previews would then advertise their own disposable hostname.

## Optional GitHub Pages mirror

`.github/workflows/pages.yml` is a second deployment, not the canonical site. It builds with the same `VITE_SITE_URL` and deploys to GitHub Pages.

1. Repository **Settings > Secrets and variables > Actions**: add `VITE_SITE_URL`.
2. Repository **Settings > Pages**: source **GitHub Actions**.
3. Optional custom domain, for example `quiz-dev.yourdomain.com`:

   ```text
   Type: CNAME
   Name: quiz-dev
   Target: <user>.github.io
   Proxy status: DNS only initially
   TTL: Auto
   ```

4. Enable **Enforce HTTPS** after the certificate is ready. If you proxy through Cloudflare, set SSL/TLS to **Full (strict)**.

If you only want Cloudflare Pages, disable or delete `pages.yml`. Otherwise it runs on every push to `main`, and fails if the secret or Pages source is missing.

## Verify

- View source: `canonical`, `og:url`, `og:image`, `twitter:image`, and JSON-LD use your origin.
- `https://your-origin/robots.txt` has `Sitemap: https://your-origin/sitemap.xml`.
- `https://your-origin/sitemap.xml` has your URL.
- `https://your-origin/og-image.png` returns an image.
- A shared result link uses your origin in the share text.
- A result hash link (`#a=...`) reopens after a refresh.
- In `dist/`, the upstream placeholder is gone:

  ```bash
  grep -R "quiz.example.com" dist
  ```

  On PowerShell: `Get-ChildItem dist -Recurse -File | Select-String "quiz.example.com"`.

## Troubleshooting

- **`VITE_SITE_URL must be an absolute http(s) URL`**: value is empty, relative, or has a query, fragment, or credentials.
- **Build passes, but canonical still points to the old domain**: the variable is set in the wrong scope (Preview instead of Production), or no redeploy happened after the change.
- **Cloudflare ignored the value you changed in GitHub**: expected. Set it in the Cloudflare project environment.
- **Custom domain works, share text or SEO does not**: `VITE_SITE_URL` still points at `pages.dev`. Change it and rebuild.
- **`og-image.png` returns 404**: `VITE_SITE_URL` includes a path that the deployment does not serve. Use the origin on Cloudflare Pages.
- **GitHub Pages workflow fails**: missing repository secret or Pages source not set to GitHub Actions. The Cloudflare deployment is unaffected.
- **Certificate stays pending**: CAA records on the domain may block Cloudflare's issuer.
- **Node version not found on Cloudflare**: set a supported version. `package.json` accepts `^22.13.0 || ^24 || >=26`.
- **`format:check` fails after you edit docs**: run `npm run format`.
