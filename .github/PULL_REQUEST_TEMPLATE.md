## Summary

<!-- What changed, and why. Link an issue if there is one. -->

## Scope

- [ ] Site behaviour (UI, routing, copy, `projects.json`)
- [ ] Build, Worker, or deploy config
- [ ] Documentation only

## Checks

- [ ] `npm run lint`
- [ ] `npm run build` (includes the `frame-src` check)
- [ ] Screenshots or a short note for any visible UI change
- [ ] No secrets, `.env` files, or Cloudflare tokens in the diff

## Deploy

Production deploys on push to `master`. This pull request should not be merged if it is not ready to go live.

Staging, when needed, is **Actions → Deploy → Run workflow** with environment `staging`. Do not change `deploy.yml` targets or secret names in a drive-by docs or content PR.
