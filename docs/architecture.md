# Architecture

Humza Butt’s portfolio is a Vite + React 19 + TypeScript single-page app. A Cloudflare Worker serves the built assets, applies host redirects, and exposes one API route. Project case studies are data, not bespoke pages.

## Request path

```
Browser
  → Cloudflare (humza-butt.space, www, humza.website, staging)
    → worker/index.ts (Hono)
        → redirect legacy hosts to the canonical apex
        → POST /api/traffic-notify  (Resend, shared secret)
        → ASSETS  (Vite build in build/, SPA fallback)
```

[`wrangler.jsonc`](../wrangler.jsonc) names the production Worker `humza-butt-portfolio` and the staging Worker `humza-butt-portfolio-staging`. `run_worker_first` is on, so redirects and `noindex` apply before the asset handler. Staging and `*.workers.dev` get `X-Robots-Tag: noindex, nofollow`.

Canonical host is `humza-butt.space`. `www.humza-butt.space`, the older `humza-butt.com` / `humzabutt.com` names, and `*.onrender.com` 301 to that apex. `www.humza.website` 301s to `humza.website`, which serves the same site. `humza.website` is a second public hostname, not a redirect to `.space`.

`redirect/` and [`render.yaml`](../render.yaml) are a static redirect for the old Render hostname. They are not the production app.

## UI

| Route | Source |
| --- | --- |
| `/` | [`src/pages/Homepage.tsx`](../src/pages/Homepage.tsx) — hero, career, featured work, GitHub |
| `/projects` | [`src/pages/Projects.tsx`](../src/pages/Projects.tsx) — filterable grid |
| `/about`, `/contact`, `/github` | Matching files in `src/pages/` |
| `/career` | Career page. `/linkedin` redirects here. |
| `/:project` | One shared case-study page. Paths come from `projects.json`. |
| `/humza-login` | Firebase Auth gate for the dashboard |
| `/traffic` | Analytics dashboard, wrapped in `ProtectedRoute` with role `humza` |

[`src/routes/AppRoutes.tsx`](../src/routes/AppRoutes.tsx) registers every `route` from the catalogue, plus aliases in [`src/data/projects.ts`](../src/data/projects.ts): `/breathapplyser-v2` → `/breathapplyser`, `/invoice-ui` → `/invoiceui`, `/26` → `/26-birthday-quiz`.

The homepage highlight counts (“29 shipped”, and similar) are copy in `Homepage.tsx`. The Work page counts visible objects in `projects.json`. Those numbers are allowed to differ.

Most routes are `React.lazy`. The homepage is eager. Comic-wipe navigation lives under `src/components/animations/comic-wipe/`. The Phantom Thieves easter egg (`src/easter/`) listens for Konami / a typed alias / a footer mask; Esc exits.

## Catalogue

[`src/config/projects.json`](../src/config/projects.json) is the list. [`src/data/projects.ts`](../src/data/projects.ts) types it and exposes `getVisibleProjects`, `getFeaturedProjects`, `getProjectByRoute`, and `getProjectRoutePaths`.

Featured cards are `featured: true` and `visible: true`, sorted by `priority` (lower first) then name. `comingSoon: true` locks the grid card; the case-study URL still renders. See [`.cursor/rules/coming-soon-projects.mdc`](../.cursor/rules/coming-soon-projects.mdc).

Career copy is [`src/config/linkedin.json`](../src/config/linkedin.json), read by `src/services/linkedinService.ts`. It is not fetched from LinkedIn at runtime.

There is no per-project component under `src/projects/` for new work. `src/projects/project-shared.css` is shared styling. The case-study UI is `src/pages/ProjectCaseStudyPage.tsx` → `src/components/projects/ProjectCaseStudy.tsx`.

## Build

`prebuild` runs `npm run assets:p5` first (`scripts/p5-assets.mjs`). With `P5_ASSETS_KEY` it pulls a curated licensed Persona 5 set into gitignored `public/p5/` and regenerates `src/easter/p5AssetIndex.generated.ts`. Without the key it exits 0 and leaves a text-only easter-egg index. Never print or commit the key or the pulled binaries.

Then `npm run build` runs, in order:

1. `scripts/optimize-images.mjs` — WebP/AVIF variants (gitignored; rebuilt each build)
2. `scripts/generate-og-images.mjs` — `public/og/<id>.png` (gitignored)
3. `scripts/generate-sitemap.mjs`
4. `vite build` — output directory `build/`
5. `scripts/prerender-shells.mjs` — HTML shells for routes
6. `node scripts/embed-frame-src.mjs --check` — CSP matches embeddable origins

[`vite.config.ts`](../vite.config.ts) adds the `embed-frame-src` plugin, Tailwind 4, Brotli compression, and manual chunks for React, Firebase, Framer Motion, and Recharts. The `@` alias points at `src/`. Dev server port is 3000. Hidden Phantom Thieves UI under `src/easter/` is lazy-loaded after the egg triggers.

## Client data

Firebase (Auth, Firestore) initialises only when `VITE_FIREBASE_*` is set. See [`src/utils/env.ts`](../src/utils/env.ts) and [`.env.example`](../.env.example). Legacy `REACT_APP_*` names are mapped onto `VITE_*`.

Analytics, the contact form, and the traffic dashboard use Firestore. [`firestore.rules`](../firestore.rules) currently allows open read and write; the dashboard UI is still role-gated. GitHub activity uses the public API (`VITE_GITHUB_USERNAME`, default `Hum2a`).

## Where to read next

- [Adding a project](adding-projects.md)
- [Deployment](deployment.md)
- Maintainer brief for other repos: [`.cursor/portfolio-entry-brief-agent-prompt.md`](../.cursor/portfolio-entry-brief-agent-prompt.md)

Older audits in this folder (`codebase-audit.md`, `project-layout-audit.md`) describe a Create React App layout and per-project pages. They are historical.
