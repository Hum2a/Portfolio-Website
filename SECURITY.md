# Security policy

## Reporting a vulnerability

Email **Humzabutt1711@hotmail.com**. The same address is published at <https://humza.website/.well-known/security.txt> and <https://humza-butt.space/.well-known/security.txt> (`Expires: 2027-04-19T23:59:59.000Z`).

Please include the page or endpoint, what an attacker can do, and whether you have a proof that stays off the public internet. Do not open a public GitHub issue for a vulnerability, and do not include live tokens, Firestore exports, or visitor records in the report.

## What is in scope

- This repository
- The production site on `humza-butt.space` and `humza.website`
- The staging hostname `portfolio-staging.humza-butt.space`
- The Worker route `POST /api/traffic-notify`

Third-party products linked from case studies (their own repos and domains) are out of scope for this project.

## Secrets

| Name | Where it belongs |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | GitHub Actions secret. Required for [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). |
| `CLOUDFLARE_ACCOUNT_ID` | Optional Actions secret. If unset, the workflow uses the account id already written in that file. |
| `P5_ASSETS_KEY` | Optional Actions / local `.env` secret for build-time `@hum2a/persona5-assets` pulls. Never print, never commit, never expose as `VITE_*`. Output under `public/p5/` stays gitignored. |
| `PORTFOLIO_SYNC_TOKEN` | Optional Actions secret for `sync:projects` (higher rate limit / private repos). |
| `RESEND_API_KEY`, `NOTIFY_SECRET` | Cloudflare Worker secrets. Never commit them. `NOTIFY_SECRET` must be a random shared token, not the Resend API key. See [`.env.example`](.env.example). |
| `VITE_*` | Baked into the browser bundle at build time. Do not put a server-only secret behind a `VITE_` name. |

`npm run secrets:sync` uploads non-empty `.env` keys to the Worker. It does not delete secrets that are absent from the file.

## Data

`firestore.rules` currently allows open read and write on the Firestore database used for portfolio analytics and contact submissions. The comment in that file states the data is not sensitive. The `/traffic` dashboard is still gated in the app by `ProtectedRoute` (`requiredRole="humza"`). Treat a rule change as a security change and deploy it separately with `firebase deploy --only firestore:rules`.

Staging and `*.workers.dev` responses set `X-Robots-Tag: noindex, nofollow` in [`worker/index.ts`](worker/index.ts).
