# Portfolio website

Live: [humza.website](https://humza.website) (also [humza-butt.space](https://humza-butt.space)).

The site renders [`src/config/projects.json`](src/config/projects.json). Do not add a page component for a project.

## Updating the portfolio

- **By hand:** edit `src/config/projects.json`. `status` is `live`, `deploying`, or `published`. `highlights` are short sourced notes. `npm` is the published package name. See [docs/adding-projects.md](docs/adding-projects.md).
- **Script:** `npm run sync:projects`. Optional flags: `--only=id`, `--screenshots`, `--dry-run`. Then `npm run images` if screenshots changed. The script keeps non-empty copy. List a field in `sync.unlock` when a repo’s `portfolio.json` should replace it. `sync.observed` stores the GitHub and npm snapshot.
- **Actions:** `.github/workflows/sync-projects.yml` runs weekly and on `workflow_dispatch`. It opens or updates a pull request. It does not merge and it does not deploy.

`GITHUB_TOKEN` reads public repository data. Optional secret `PORTFOLIO_SYNC_TOKEN` is preferred by the script when you need a higher rate limit or a private repo.

A project repo can ship `portfolio.json` (schema: `schemas/portfolio-entry.schema.json`, starter: `templates/portfolio.json`). Paste `templates/AGENTS-portfolio.md` into that repo so its agent keeps the file current.

## Licensed Persona 5 art

`npm run assets:p5` (`predev` / `prebuild`) may pull a curated set into gitignored `public/p5/` when `P5_ASSETS_KEY` is set. Never print or commit the key, images, models, or zips. Missing key → exit 0, text-only easter egg. See the root README “Licensed assets” section and [docs/deployment.md](docs/deployment.md).

Check changes with `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build`.
