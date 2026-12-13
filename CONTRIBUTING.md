# Contributing

This is Humza Butt’s personal portfolio ([humza.website](https://humza.website) · [humza-butt.space](https://humza-butt.space)). Small, accurate pull requests are welcome: bug fixes, documentation, and catalogue corrections. Larger redesigns should start as an issue so the visual system stays intact.

## Ground rules

- Do not commit secrets. `.env` and `.dev.vars` stay local. Copy from [`.env.example`](.env.example). Never print or commit `P5_ASSETS_KEY` or any other licence key.
- Do not commit licensed Persona 5 binaries. `public/p5/` is gitignored; leave it that way. Project cards must stay abstract — no character stills on the Work grid.
- Do not change Cloudflare Worker names, custom domains, or the secret names `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` unless that is the task.
- Do not deploy from a pull request. Merging to `master` deploys production. See [docs/deployment.md](docs/deployment.md).
- A new project is a JSON object plus assets. Do not add a per-project page, stylesheet, or `<Route>`. See [docs/adding-projects.md](docs/adding-projects.md).

## Setup

Requirements: Node.js 22 (the version [CI](.github/workflows/ci.yml) installs) and npm.

```bash
git clone https://github.com/Hum2a/Portfolio-Website.git
cd Portfolio-Website
npm ci
cp .env.example .env
npm run dev
```

The dev server is [http://127.0.0.1:3000](http://127.0.0.1:3000). Firebase variables are optional for browsing. Contact-form writes, analytics, and `/traffic` need the `VITE_FIREBASE_*` keys in `.env`. `P5_ASSETS_KEY` is optional; without it `predev` skips the art pull and the hidden egg stays text-only.

## Before you open a pull request

```bash
npm test
npm run lint
npm run build
```

`npm run build` runs `assets:p5` (optional), optimises images, writes Open Graph images and the sitemap, runs the Vite build, prerenders HTML shells, and checks that every built shell’s Content-Security-Policy `frame-src` matches embeddable project URLs.

CI runs `npm ci`, `node scripts/embed-frame-src.mjs --self-test`, `npm run lint`, and `npm run build` on Node 22 (with `P5_ASSETS_KEY` when the Actions secret is set). Lint currently allows existing warnings. Typecheck is not a CI gate.

## Pull requests

- Branch from `master`.
- Fill in the pull request template.
- Keep the diff limited to the change you are making.
- Screenshots help when the UI changes.

[@Hum2a](https://github.com/Hum2a) is the code owner in [`.github/CODEOWNERS`](.github/CODEOWNERS).

## Reporting bugs

Use the bug report template, or see [SUPPORT.md](SUPPORT.md). Security reports go to the address in [SECURITY.md](SECURITY.md), not to a public issue.
