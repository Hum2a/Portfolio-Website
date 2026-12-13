# Deployment

Production and staging are Cloudflare Workers. The Vite build in `build/` is bound as assets. The Worker source is [`worker/index.ts`](../worker/index.ts). Config is [`wrangler.jsonc`](../wrangler.jsonc).

| | Production | Staging |
| --- | --- | --- |
| npm script | `npm run deploy` | `npm run deploy:staging` |
| Wrangler | `wrangler deploy --keep-vars` | `wrangler deploy --env staging --keep-vars` |
| Worker name | `humza-butt-portfolio` | `humza-butt-portfolio-staging` |
| Hosts | `humza-butt.space`, `www.humza-butt.space`, `humza.website`, `www.humza.website` | `portfolio-staging.humza-butt.space` |

`--keep-vars` preserves plain-text variables set in the Cloudflare dashboard. Secrets are preserved either way.

Both scripts run `npm run build` first. See [Architecture](architecture.md#build) for what that includes.

## GitHub Actions

[`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml):

- **Push to `master`** deploys production.
- **Run workflow** (`workflow_dispatch`) chooses `production` or `staging`.
- Concurrency group `portfolio-cloudflare-deploy` with `cancel-in-progress: false`. A second deploy waits.

[`.github/workflows/ci.yml`](../.github/workflows/ci.yml) runs on every push and pull request: Node 22, `npm ci`, the embed `frame-src` self-test, `npm run lint`, `npm run build` (with optional `P5_ASSETS_KEY` for the easter-egg art pull). CI does not deploy.

### Secrets

Add these under **Settings → Secrets and variables → Actions**. Do not commit the token.

| Secret | Required | Value |
| --- | --- | --- |
| `CLOUDFLARE_API_TOKEN` | Yes | API token from the **Edit Cloudflare Workers** template. Scope it to account `e6d408ebc85e159e6e22ee963641d342` and to the zones `humza-butt.space` and `humza.website`, because `wrangler.jsonc` attaches custom domains on those zones. |
| `CLOUDFLARE_ACCOUNT_ID` | No | `e6d408ebc85e159e6e22ee963641d342`. If this secret is unset, the workflow uses that account id. The API token still has to be stored as a secret. |
| `P5_ASSETS_KEY` | No | Build-time licence key for `@hum2a/persona5-assets` (Phantom Thieves easter egg). Never commit or print. Missing key → text-only egg. |

The workflow passes the same Wrangler flags as the npm scripts (`deploy --keep-vars`, or `deploy --env staging --keep-vars`).

## Worker secrets (not GitHub Actions)

Traffic notification email uses Worker secrets (`NOTIFY_SECRET`, `RESEND_API_KEY`, and related keys). Sync them from a local `.env` with:

```bash
npm run secrets:sync              # upsert, never deletes other secrets
npm run secrets:sync:deploy       # sync, then deploy
npm run secrets:sync:staging      # worker-only keys, staging env
npm run secrets:sync -- --dry-run
```

`VITE_*` values are compiled into the client bundle. Changing them requires a rebuild (`npm run deploy`), not only a secret upload. Uploading `VITE_*` to the Worker is a dashboard mirror. See [`.env.example`](../.env.example).

`NOTIFY_SECRET` must be a random shared token. It must not be the Resend API key. `VITE_TRAFFIC_NOTIFY_SECRET` is the same token, because the dashboard’s “send test” button runs in the browser.

## Local Worker preview

```bash
npm run preview:cf
```

That builds, then runs `wrangler dev`. Static preview of the Vite build without the Worker is `npm run preview` (port 4173).

## Content Security Policy

The CSP is a `<meta http-equiv="Content-Security-Policy">` tag in [`index.html`](../index.html). Do not add `*` or a bare `https:` source.

Projects with `"embeddable": true` and an `https` `liveUrl` need that origin on `frame-src`, or the live-site iframe is blocked. [`scripts/embed-frame-src.mjs`](../scripts/embed-frame-src.mjs) and the Vite plugin in [`vite.config.ts`](../vite.config.ts) append those origins at dev and build time. Every other CSP directive is left unchanged.

Rules enforced by the script:

- `embeddable` must be exactly `true` (anything else is not framed).
- `liveUrl` must be `https`, with a concrete host, and no username or password.
- Wildcard sources are rejected.
- `node scripts/embed-frame-src.mjs --self-test` checks the transformer. CI runs this.
- `node scripts/embed-frame-src.mjs --check` reads every `index.html` under `build/` and fails if `frame-src` is not exactly the source policy plus those origins. `npm run build` runs this last.

`ProjectSiteEmbed` does not ship a failing iframe. `embeddable: false` (the default) shows the first case-study image and a link to `liveUrl`.

Set `embeddable: true` only after the production origin allows this site to frame it (`frame-ancestors` / `X-Frame-Options`). Many apps do not.

## Firestore rules

Analytics and contact data use Firebase, separate from the Worker deploy:

```bash
npx firebase deploy --only firestore:rules
```

That uses [`firebase.json`](../firebase.json) and [`firestore.rules`](../firestore.rules). It is not part of `npm run deploy` or `deploy.yml`.
