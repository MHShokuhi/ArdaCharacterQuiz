# Optional Cloudflare Turnstile

**The core app needs no protection.** It is fully static, makes no remote API calls, stores nothing server-side, and uses no metered resource. GitHub Pages / Cloudflare Pages serve `dist/` with no compute. Turnstile is not required.

Turnstile (Cloudflare's free, privacy-friendly CAPTCHA alternative) is relevant **only if you later add a backend**, for example a Cloudflare Pages Function that saves results, or a rate-limited sharing endpoint. To keep limited resources safe in that case:

1. Create a Turnstile site + secret in the Cloudflare dashboard.
2. Render the widget client-side (site key).
3. Verify the token **server-side** (secret key) before doing work. Never trust client-side-only checks.

## Minimal Cloudflare Pages Function (example, OFF by default)

```ts
// functions/share.ts  (NOT used by the static build; add only if you add a backend)
export async function onRequestPost({ request, env }: { request: Request; env: { TURNSTILE_SECRET: string } }) {
  const { turnstileToken, result } = await request.json();

  // verify Turnstile
  const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      secret: env.TURNSTILE_SECRET,
      response: turnstileToken,
      remoteip: request.headers.get('CF-Connecting-IP'),
    }),
  });
  const verdict = await verify.json();
  if (!verdict.success) return new Response('Turnstile failed', { status: 403 });

  // ...rate-limit (Cloudflare KV / Durable Objects / Workers Rate Limiting) and store `result`...
  return new Response('ok');
}
```

- Free Turnstile tier; no user data is required.
- Keep the static app as the default; this Function is an optional add-on and is not part of `npm run build`.
- This add-on would introduce compute; the promise in `README.md` ("no compute") refers to the shipped static app.

Reference: Cloudflare Turnstile docs.
