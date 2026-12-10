# Portfolio website

The site renders [`src/config/projects.json`](src/config/projects.json). Do not add a page component for a project.

## Updating the portfolio

- **By hand:** edit `src/config/projects.json`. `status` is `live`, `deploying`, or `published`. `highlights` are short sourced notes. `npm` is the published package name. See [docs/adding-projects.md](docs/adding-projects.md).
- **Script:** `npm run sync:projects`. Optional flags: `--only=id`, `--screenshots`, `--dry-run`. Then `npm run images` if screenshots changed. The script keeps non-empty copy. List a field in `sync.unlock` when a repo’s `portfolio.json` should replace it. `sync.observed` stores the GitHub and npm snapshot.
- **Actions:** `.github/workflows/sync-projects.yml` runs weekly and on `workflow_dispatch`. It opens or updates a pull request. It does not merge and it does not deploy.

`GITHUB_TOKEN` reads public repository data. Optional secret `PORTFOLIO_SYNC_TOKEN` is preferred by the script when you need a higher rate limit or a private repo.

A project repo can ship `portfolio.json` (schema: `schemas/portfolio-entry.schema.json`, starter: `templates/portfolio.json`). Paste `templates/AGENTS-portfolio.md` into that repo so its agent keeps the file current.

Check changes with `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build`.
