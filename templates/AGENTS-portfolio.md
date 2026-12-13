## Portfolio entry

This repo is listed on https://humza.website (also https://humza-butt.space). Keep `portfolio.json` (or the `portfolio` object in `package.json`) accurate when behaviour, the live URL, or the npm package changes.

- Schema: `schemas/portfolio-entry.schema.json` in Hum2a/Portfolio-Website. A copy-paste starter is `templates/portfolio.json`.
- `summary` is one sentence. `highlights` are short notes about what just shipped. Describe only what this repo contains.
- `status` is `live`, `deploying`, or `published`. Use `deploying` when there is no public URL yet.
- `npm` is the published package name. `liveUrl` is the public site, omitted when there is not one.
- Do not invent metrics, user counts, or features that are only planned.

The portfolio site syncs this file on a weekly pull request. It does not overwrite fields the portfolio entry keeps locked. Case-study prose stays in the portfolio repo.
