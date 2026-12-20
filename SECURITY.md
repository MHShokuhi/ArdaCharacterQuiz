# Security

ArdaCharacterQuiz is fully static. No server, no backend, no API keys, no user data collection, no remote calls at runtime except user-clicked external links. Nothing is stored server-side; shareable links are URL-hash encoded and computed locally.

## Reporting

Report security issues privately through GitHub's private security advisory (Security tab -> Report a vulnerability). Do not open a public issue for sensitive findings.

## Notes

- No secrets are required or committed.
- If you later add a backend (e.g. Cloudflare Pages Function), verify Cloudflare Turnstile server-side and rate-limit. See `docs/TURNSTILE.md`.
- `docs/VERIFICATION.md` lists what is and isn't checked.
