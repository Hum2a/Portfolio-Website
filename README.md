<p align="center">
  <a href="https://humza.website">
    <img src=".github/social-preview.png" alt="Homepage of humza.website — Humza Butt, Cloud Engineer at 501 Fun, with a typewriter code editor" width="100%">
  </a>
</p>

<h1 align="center">Humza Butt</h1>

<p align="center">
  <strong>Cloud Engineer at 501 Fun</strong> · Full Stack Software Engineer
</p>

<p align="center">
  Personal portfolio for work shipped across the web, mobile, desktop, extensions, npm, and games — including enterprise platform work for Shell, the BBC, the NHS, and the Home Office.
</p>

<p align="center">
  <a href="https://humza.website"><strong>humza.website</strong></a>
  ·
  <a href="https://humza-butt.space">humza-butt.space</a>
</p>

<p align="center">
  <a href="https://github.com/Hum2a/Portfolio-Website/actions/workflows/ci.yml"><img src="https://github.com/Hum2a/Portfolio-Website/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/Hum2a/Portfolio-Website/actions/workflows/deploy.yml"><img src="https://github.com/Hum2a/Portfolio-Website/actions/workflows/deploy.yml/badge.svg" alt="Deploy"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License: MIT"></a>
  <a href="https://humza.website"><img src="https://img.shields.io/badge/live-humza.website-0a0e27" alt="Live at humza.website"></a>
  <br>
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" alt="Vite 6">
  <img src="https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
  <img src="https://img.shields.io/badge/Cloudflare%20Workers-F38020?logo=cloudflare&logoColor=white" alt="Cloudflare Workers">
  <img src="https://img.shields.io/badge/node-22-339933?logo=node.js&logoColor=white" alt="Node.js 22">
</p>

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Screenshots](#screenshots)
- [Project data & sync](#project-data--sync)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Licensed assets](#licensed-assets)
- [Adding a project](#adding-a-project)
- [Deployment](#deployment)
- [Content Security Policy](#content-security-policy)
- [Contact](#contact)
- [Licence](#licence)

## Features

- **JSON catalogue** in [`src/config/projects.json`](src/config/projects.json) — one shared case-study page, no per-project route file. ~50 visible entries spanning websites, games, libraries, extensions, and more.
- **Work grid** with search, surface filters (`website`, `mobile`, `desktop`, `extension`, `library`, `game`), and tech tags.
- **Homepage** featured stack (`featured` + `priority`), career section from [`src/config/linkedin.json`](src/config/linkedin.json), and GitHub activity.
- **Motion** — code-editor typewriter, calling-card peel on project cards, comic-wipe navigation, coming-soon tape for unreleased work.
- **Hidden easter egg** — a Phantom Thieves restyle waits for curious visitors. Try the classic Konami sequence, type a certain thief’s alias when you are not in a form field, or look for a near-invisible mask beside the footer copyright. Press **Esc** (or the on-screen exit) to return to reality. Heavy UI loads only after the trigger; the default site look is unchanged until then.
- **Contact form** and first-party analytics in Firebase. `/traffic` is an in-app dashboard gated to the `humza` role.
- **Build pipeline** writes image variants, Open Graph images, a sitemap, and prerendered HTML shells.
- **Cloudflare Worker** in front of the assets: canonical host redirects, `noindex` on staging, and `POST /api/traffic-notify`.

## Tech stack

| Layer | Choices |
| --- | --- |
| UI | React 19, TypeScript, React Router 7, Vite 6 |
| Style | Tailwind CSS 4, CSS variables in `src/styles/themes/` |
| Motion | Framer Motion, plus the animation modules under `src/components/animations/` |
| Data | Firebase Auth and Firestore. Career and projects are committed JSON. |
| Edge | Cloudflare Workers, [Hono](worker/index.ts), Wrangler. Assets served from `build/`. |
| Quality | ESLint, Playwright, Lighthouse, and axe scripts under `scripts/verify/` |
| CI | GitHub Actions on Node 22 — [`.github/workflows/ci.yml`](.github/workflows/ci.yml), [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), [`.github/workflows/sync-projects.yml`](.github/workflows/sync-projects.yml) |

## Screenshots

Desktop homepage, mobile homepage, and the Work grid. The archive slip on each card is the calling-card peel; it lifts when the card is opened.

<p align="center">
  <img src=".github/images/readme-desktop.png" alt="Desktop homepage with navigation, introduction, and code editor" width="100%">
</p>

<table>
  <tr>
    <td width="32%" valign="top">
      <img src=".github/images/readme-mobile.png" alt="Mobile homepage with the same introduction stacked above the code editor" width="100%">
    </td>
    <td width="68%" valign="top">
      <img src=".github/images/readme-projects.png" alt="Projects page with surface filters and the first row of cards" width="100%">
    </td>
  </tr>
</table>

## Project data & sync

Project copy lives in [`src/config/projects.json`](src/config/projects.json). The page reads that file. Three ways to change it:

1. **By hand.** Edit the JSON, then `npm run dev` and open the project route. Field notes are in [docs/adding-projects.md](docs/adding-projects.md). `status` is `live`, `deploying`, or `published`. `highlights` is a short list of what changed. `npm` is the published package name.
2. **With the script.** `npm run sync:projects` reads each entry’s GitHub repo (description, topics, homepage, latest release, last push, recent merged pull requests), `portfolio.json` or the `portfolio` field in that repo’s `package.json`, and npm (latest version and, when the registry answers, weekly downloads). It writes `sync.observed` and fills empty fields. Text you already wrote stays unless that entry lists the field in `sync.unlock`. Add `--screenshots` to recapture live URLs with Playwright, then `npm run images` for WebP and AVIF. `--dry-run` prints the plan. `--only=imposter,pngtosvg` limits the run.
3. **From Actions.** [`.github/workflows/sync-projects.yml`](.github/workflows/sync-projects.yml) runs every Monday at 09:00 UTC, and whenever you start it with **Run workflow**. It syncs, optimises images, and opens or updates a pull request on `chore/portfolio-sync`. It does not merge and it does not deploy.

`GITHUB_TOKEN` is enough for public repositories. Optional secret `PORTFOLIO_SYNC_TOKEN` is a personal access token the script uses instead, for a higher rate limit or a private repo. The pull request itself is still opened with `GITHUB_TOKEN`.

Other repos can keep their own `portfolio.json`. The schema is [`schemas/portfolio-entry.schema.json`](schemas/portfolio-entry.schema.json), the starter is [`templates/portfolio.json`](templates/portfolio.json), and [`templates/AGENTS-portfolio.md`](templates/AGENTS-portfolio.md) is the snippet to paste into that repo’s `AGENTS.md`.

## Project structure

<details>
<summary>Repository map</summary>

```
.
├── index.html                  # document shell and CSP meta tag
├── vite.config.ts              # Vite, Tailwind, embed-frame-src plugin
├── wrangler.jsonc              # Worker names, domains, staging env
├── worker/                     # Hono: redirects, noindex, /api/traffic-notify
├── public/                     # logos, case-study images, CV, sitemap
├── scripts/                    # images, OG, sitemap, shells, CSP, P5 pull, verify
├── src/
│   ├── config/projects.json    # every portfolio entry
│   ├── config/linkedin.json    # career copy
│   ├── data/projects.ts        # types and selectors
│   ├── easter/                 # hidden Phantom Thieves mode (lazy-loaded)
│   ├── routes/AppRoutes.tsx    # routes, including one per project
│   ├── pages/                  # home, work, case study, contact, traffic
│   ├── components/             # layout, case study, animations
│   ├── services/               # Firebase, analytics, GitHub
│   └── styles/                 # theme tokens
├── docs/                       # architecture, catalogue, deployment
└── .github/workflows/          # ci.yml, deploy.yml, sync-projects.yml
```

</details>

Deeper notes: [docs/architecture.md](docs/architecture.md).

## Getting started

Node.js 22 and npm. CI uses Node 22.

```bash
git clone https://github.com/Hum2a/Portfolio-Website.git
cd Portfolio-Website
npm ci
cp .env.example .env
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). `npm start` is the same dev server.

Firebase keys are optional for clicking around the site. Contact submissions, analytics, and `/traffic` need the `VITE_FIREBASE_*` values from [`.env.example`](.env.example). `VITE_*` is what the client reads. Older `REACT_APP_*` names are mapped in [`src/utils/env.ts`](src/utils/env.ts).

`predev` / `prebuild` run `npm run assets:p5`. Without `P5_ASSETS_KEY` that step exits cleanly and the hidden egg stays text-only — see [Licensed assets](#licensed-assets).

Firestore rules, when you are changing them:

```bash
npx firebase deploy --only firestore:rules
```

The rules in [`firestore.rules`](firestore.rules) currently allow open read and write for this portfolio’s analytics and contact data. The dashboard UI is still behind login. Deploying rules is separate from `npm run deploy`.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` / `npm start` | Vite dev server on port 3000 (`predev` pulls optional P5 art) |
| `npm run build` | Images, OG, sitemap, Vite build, HTML shells, CSP check (`prebuild` pulls optional P5 art) |
| `npm run preview` | Preview `build/` on port 4173 |
| `npm run preview:cf` | Build, then `wrangler dev` |
| `npm run deploy` | Build and `wrangler deploy --keep-vars` (production) |
| `npm run deploy:staging` | Build and `wrangler deploy --env staging --keep-vars` |
| `npm run lint` | ESLint on `src/`. Warnings exist; this is what CI runs |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Schema check for `projects.json`, sync merge tests, P5 asset helper tests |
| `npm run sync:projects` | Refresh GitHub, npm, and `portfolio.json` metadata |
| `npm run assets:p5` | Pull curated licensed art into gitignored `public/p5/` (needs `P5_ASSETS_KEY`) |
| `npm run secrets:sync` | Upsert `.env` keys to Worker secrets. Never deletes others |
| `npm run og` / `images` / `sitemap` / `shells` | Individual build steps |
| `npm run shots` | Capture live-project heroes into `public/images/` |
| `npm run cards` | Generate abstract project-card images |

<details>
<summary>Verify and extra lint scripts</summary>

| Script | What it does |
| --- | --- |
| `npm run verify:lh` | Lighthouse |
| `npm run verify:axe` | axe accessibility |
| `npm run verify:contrast` | Contrast checks |
| `npm run verify:prefs` | Preference media (reduced motion and similar) |
| `npm run verify:throttle` | Throttled pass |
| `npm run verify:anim` | Animation checks |
| `npm run verify:urls` | URL checks |
| `npm run verify:bundle` | Bundle budget (`VERIFY_BUNDLE=1` writes a visualiser under `tmp/verify/`) |
| `npm run verify:notify` | Traffic-notify route |
| `npm run lint:ci` | ESLint with `--max-warnings 0` |
| `npm run lint:strict` | Same warning gate, without `CI=true` |
| `npm run secrets:sync:deploy` | Sync secrets, then deploy |
| `npm run secrets:sync:staging` | Worker-only secrets on the staging Worker |
| `npm run sync:branches` | Local helper to sync branches with `master` |

</details>

## Licensed assets

A small curated set of **Persona 5** stills can be pulled at build time for the hidden easter egg. They are **not** in git.

| Rule | Detail |
| --- | --- |
| Package | [`@hum2a/persona5-assets`](https://www.npmjs.com/package/@hum2a/persona5-assets) (manifest + pull API only — no images in the tarball) |
| Script | `npm run assets:p5` (`predev` / `prebuild`) |
| Secret | `P5_ASSETS_KEY` in local `.env` or Actions secrets. Optional `P5_ASSETS_URL` / `P5_ASSETS_DIR`. **Never** `VITE_*`, never print, never commit. |
| Output | Gitignored `public/p5/` (WebP). Typed index: `src/easter/p5AssetIndex.generated.ts` |
| Missing key | Exit 0 — site builds; egg stays text-only |
| CI / Deploy | Workflows pass `secrets.P5_ASSETS_KEY` into the build step |

Do not commit asset images, models, or zips from this package. Project cards in the catalogue use **abstract generated images only** — no character stills on the Work grid.

## Adding a project

Merge one object into `src/config/projects.json` and drop a logo plus section images into `public/`. Routes are created from `route`. The full field list, the coming-soon flag, and the external-repo brief are in [docs/adding-projects.md](docs/adding-projects.md).

The prompt to paste into another codebase is [`.cursor/portfolio-entry-brief-agent-prompt.md`](.cursor/portfolio-entry-brief-agent-prompt.md). It asks that repo for a Markdown brief whose last JSON block matches the schema. Keep `embeddable` false unless you have confirmed the live origin allows an iframe.

Short version of the object:

```json
{
  "id": "slug-here",
  "name": "Display Name",
  "description": "One-line card description.",
  "logo": "FileName.svg",
  "gradient": "linear-gradient(135deg, #111 0%, #333 100%)",
  "route": "/slug-here",
  "tags": ["TypeScript", "React"],
  "visible": true,
  "featured": false,
  "priority": 2,
  "categories": ["website"],
  "dateAdded": "2026-09-12",
  "dateUpdated": "2026-09-12",
  "embeddable": false,
  "liveUrl": "https://example.com",
  "caseStudy": { "claim": "…", "role": "…", "timeline": "…", "metrics": [], "problem": "…", "sections": [], "decisions": [], "outcome": "…" }
}
```

`categories` must be from `website` | `mobile` | `desktop` | `extension` | `library` | `game`. `logo` is a filename under `public/logos/`. Section images are paths such as `/images/SlugHere/hero.png`.

## Deployment

Pushing to `master` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which builds and deploys the production Worker `humza-butt-portfolio` (`wrangler deploy --keep-vars`).

Public hosts: [humza.website](https://humza.website) and [humza-butt.space](https://humza-butt.space) (same Worker). Staging is manual: **Actions → Deploy → Run workflow**, environment `staging` → [portfolio-staging.humza-butt.space](https://portfolio-staging.humza-butt.space). Deploys share one concurrency group and do not cancel each other.

Local equivalents:

```bash
npm run deploy           # production
npm run deploy:staging   # staging
```

### Actions secrets

**Settings → Secrets and variables → Actions.** Do not commit tokens or licence keys.

| Secret | Required | Value |
| --- | --- | --- |
| `CLOUDFLARE_API_TOKEN` | Yes | Cloudflare API token from the **Edit Cloudflare Workers** template. Scope it to account `e6d408ebc85e159e6e22ee963641d342` and to the zones `humza-butt.space` and `humza.website`, because `wrangler.jsonc` attaches custom domains on those zones. |
| `CLOUDFLARE_ACCOUNT_ID` | No | `e6d408ebc85e159e6e22ee963641d342`. If this secret is unset, the workflow uses that account id. The API token still has to be stored as a secret. |
| `P5_ASSETS_KEY` | No | Build-time licence key for `@hum2a/persona5-assets`. CI and Deploy pass it into the build so a curated art set can land in gitignored `public/p5/`. Without it the site still builds; the hidden egg falls back to text-only. Never print or commit. |
| `PORTFOLIO_SYNC_TOKEN` | No | Optional PAT for `sync:projects` (rate limit / private repos). |

Hosts, Worker secrets (`RESEND_API_KEY`, `NOTIFY_SECRET`), and the legacy Render redirect are documented in [docs/deployment.md](docs/deployment.md).

## Content Security Policy

The policy is the CSP meta tag in [`index.html`](index.html). At dev and build time, [`scripts/embed-frame-src.mjs`](scripts/embed-frame-src.mjs) appends the origin of every project with `embeddable: true` and an `https` `liveUrl` onto `frame-src` only. Wildcards are rejected. Other directives stay as written.

- CI runs `node scripts/embed-frame-src.mjs --self-test`.
- `npm run build` ends with `node scripts/embed-frame-src.mjs --check`, which fails if any HTML shell under `build/` does not carry that exact `frame-src`.

`embeddable: false` is the default. The case study then shows a screenshot and an outbound link instead of an iframe. Detail: [docs/deployment.md#content-security-policy](docs/deployment.md#content-security-policy).

## Contact

- Email: [Humzabutt1711@hotmail.com](mailto:Humzabutt1711@hotmail.com)
- LinkedIn: [humza-butt-201057208](https://www.linkedin.com/in/humza-butt-201057208/)
- GitHub: [@Hum2a](https://github.com/Hum2a)
- Site form: [humza.website/contact](https://humza.website/contact)
- CV: [Humza-Butt-CV.pdf](https://humza.website/Humza-Butt-CV.pdf)

Security reports use the same email. See [SECURITY.md](SECURITY.md) and <https://humza.website/.well-known/security.txt>.

## Licence

[MIT](LICENSE) © 2024–2026 Humza Butt

Persona 5 artwork (when pulled at build via `P5_ASSETS_KEY`) remains under its own licence terms and is excluded from this repository. The MIT licence covers this site’s source code only.
