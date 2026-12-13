# Humza Butt

Cloud Engineer at 501 Fun · Full Stack Software Engineer. Personal portfolio for work shipped across the web, mobile, desktop, extensions, npm, and games — including enterprise platform work for Shell, the BBC, the NHS, and the Home Office.

**Live:** [humza-butt.space](https://humza-butt.space) · also [humza.website](https://humza.website)

[![CI](https://github.com/Hum2a/Portfolio-Website/actions/workflows/ci.yml/badge.svg)](https://github.com/Hum2a/Portfolio-Website/actions/workflows/ci.yml)
[![Deploy](https://github.com/Hum2a/Portfolio-Website/actions/workflows/deploy.yml/badge.svg)](https://github.com/Hum2a/Portfolio-Website/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Live](https://img.shields.io/badge/live-humza--butt.space-0a0e27)](https://humza-butt.space)

<p align="center">
  <img src=".github/social-preview.png" alt="Homepage of humza-butt.space: Humza Butt, Cloud Engineer at 501 Fun, with a typewriter code editor" width="100%">
</p>

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Screenshots](#screenshots)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Adding a project](#adding-a-project)
- [Deployment](#deployment)
- [Content Security Policy](#content-security-policy)
- [Contact](#contact)
- [License](#license)

## Features

- JSON catalogue in [`src/config/projects.json`](src/config/projects.json). One shared case-study page. No per-project route file.
- Work grid with search, surface filters (`website`, `mobile`, `desktop`, `extension`, `library`, `game`), and tech tags.
- Homepage featured stack (`featured` + `priority`), career section from [`src/config/linkedin.json`](src/config/linkedin.json), and GitHub activity.
- Motion: code-editor typewriter, calling-card peel on project cards, comic-wipe navigation, coming-soon tape for unreleased work. (One more thing may answer a curious mask, the Konami code, or the word *joker*.)
- Contact form and first-party analytics in Firebase. `/traffic` is an in-app dashboard gated to the `humza` role.
- Build writes image variants, Open Graph images, a sitemap, and prerendered HTML shells.
- Cloudflare Worker in front of the assets: canonical host redirects, `noindex` on staging, and `POST /api/traffic-notify`.

## Tech stack

| | |
| --- | --- |
| UI | React 19, TypeScript, React Router 7, Vite 6 |
| Style | Tailwind CSS 4, CSS variables in `src/styles/themes/` |
| Motion | Framer Motion, plus the animation modules under `src/components/animations/` |
| Data | Firebase Auth and Firestore. Career and projects are committed JSON. |
| Edge | Cloudflare Workers, [Hono](worker/index.ts), Wrangler. Assets served from `build/`. |
| Quality | ESLint, Playwright, Lighthouse, and axe scripts under `scripts/verify/` |
| CI | GitHub Actions on Node 22. [`.github/workflows/ci.yml`](.github/workflows/ci.yml), [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) |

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
├── scripts/                    # images, OG, sitemap, shells, CSP check, verify
├── src/
│   ├── config/projects.json    # every portfolio entry
│   ├── config/linkedin.json    # career copy
│   ├── data/projects.ts        # types and selectors
│   ├── routes/AppRoutes.tsx    # routes, including one per project
│   ├── pages/                  # home, work, case study, contact, traffic
│   ├── components/             # layout, case study, animations
│   ├── services/               # Firebase, analytics, GitHub
│   └── styles/                 # theme tokens
├── docs/                       # architecture, catalogue, deployment
└── .github/workflows/          # ci.yml, deploy.yml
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

Firestore rules, when you are changing them:

```bash
npx firebase deploy --only firestore:rules
```

The rules in [`firestore.rules`](firestore.rules) currently allow open read and write for this portfolio’s analytics and contact data. The dashboard UI is still behind login. Deploying rules is separate from `npm run deploy`.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` / `npm start` | Vite dev server on port 3000 |
| `npm run build` | Images, OG, sitemap, Vite build, HTML shells, CSP check |
| `npm run preview` | Preview `build/` on port 4173 |
| `npm run preview:cf` | Build, then `wrangler dev` |
| `npm run deploy` | Build and `wrangler deploy --keep-vars` (production) |
| `npm run deploy:staging` | Build and `wrangler deploy --env staging --keep-vars` |
| `npm run lint` | ESLint on `src/`. Warnings exist; this is what CI runs |
| `npm run secrets:sync` | Upsert `.env` keys to Worker secrets. Never deletes others |
| `npm run og` / `images` / `sitemap` / `shells` | Individual build steps |
| `npm run shots` | Capture live-project heroes into `public/images/` |
| `npm run sync:projects` | Refresh GitHub, npm, and `portfolio.json` metadata |
| `npm test` | Schema check for `projects.json`, plus the sync merge tests |
| `npm run typecheck` | `tsc --noEmit` |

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

## Updating the portfolio

Project copy lives in [`src/config/projects.json`](src/config/projects.json). The page reads that file. Three ways to change it:

1. **By hand.** Edit the JSON, then `npm run dev` and open the project route. Field notes are in [docs/adding-projects.md](docs/adding-projects.md). `status` is `live`, `deploying`, or `published`. `highlights` is a short list of what changed. `npm` is the published package name.
2. **With the script.** `npm run sync:projects` reads each entry’s GitHub repo (description, topics, homepage, latest release, last push, recent merged pull requests), `portfolio.json` or the `portfolio` field in that repo’s `package.json`, and npm (latest version and, when the registry answers, weekly downloads). It writes `sync.observed` and fills empty fields. Text you already wrote stays unless that entry lists the field in `sync.unlock`. Add `--screenshots` to recapture live URLs with Playwright, then `npm run images` for WebP and AVIF. `--dry-run` prints the plan. `--only=imposter,pngtosvg` limits the run.
3. **From Actions.** [`.github/workflows/sync-projects.yml`](.github/workflows/sync-projects.yml) runs every Monday at 09:00 UTC, and whenever you start it with **Run workflow**. It syncs, optimises images, and opens or updates a pull request on `chore/portfolio-sync`. It does not merge and it does not deploy.

`GITHUB_TOKEN` is enough for public repositories. Optional secret `PORTFOLIO_SYNC_TOKEN` is a personal access token the script uses instead, for a higher rate limit or a private repo. The pull request itself is still opened with `GITHUB_TOKEN`.

Other repos can keep their own `portfolio.json`. The schema is [`schemas/portfolio-entry.schema.json`](schemas/portfolio-entry.schema.json), the starter is [`templates/portfolio.json`](templates/portfolio.json), and [`templates/AGENTS-portfolio.md`](templates/AGENTS-portfolio.md) is the snippet to paste into that repo’s `AGENTS.md`.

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

Staging is manual: **Actions → Deploy → Run workflow**, environment `staging`. That deploys `humza-butt-portfolio-staging` to [portfolio-staging.humza-butt.space](https://portfolio-staging.humza-butt.space). Deploys share one concurrency group and do not cancel each other.

Local equivalents:

```bash
npm run deploy           # production
npm run deploy:staging   # staging
```

### Actions secrets

**Settings → Secrets and variables → Actions.** Do not commit the token.

| Secret | Required | Value |
| --- | --- | --- |
| `CLOUDFLARE_API_TOKEN` | Yes | Cloudflare API token from the **Edit Cloudflare Workers** template. Scope it to account `e6d408ebc85e159e6e22ee963641d342` and to the zones `humza-butt.space` and `humza.website`, because `wrangler.jsonc` attaches custom domains on those zones. |
| `CLOUDFLARE_ACCOUNT_ID` | No | `e6d408ebc85e159e6e22ee963641d342`. If this secret is unset, the workflow uses that account id. The API token still has to be stored as a secret. |
| `P5_ASSETS_KEY` | No | Licence key for `@hum2a/persona5-assets`. CI and Deploy pass it into the build so a small curated art set can be pulled into gitignored `public/p5/`. Without it the site still builds; a text-only fallback keeps the hidden egg working. |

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
- Site form: [humza-butt.space/contact](https://humza-butt.space/contact)
- CV: [Humza-Butt-CV.pdf](https://humza-butt.space/Humza-Butt-CV.pdf)

Security reports use the same email. See [SECURITY.md](SECURITY.md) and <https://humza-butt.space/.well-known/security.txt>.

## License

[MIT](LICENSE) © 2024–2026 Humza Butt
