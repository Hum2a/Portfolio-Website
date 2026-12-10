# Adding a project

A portfolio entry is one object in [`src/config/projects.json`](../src/config/projects.json), a logo, and section images. The site registers the route and renders [`ProjectCaseStudy`](../src/components/projects/ProjectCaseStudy.tsx). Do not add a page component, a CSS file, or a `<Route>`.

Types live in [`src/data/projects.ts`](../src/data/projects.ts). Change that file only when the schema itself grows.

## 1. Collect a brief

When the work lives in another repo, paste the agent prompt in [`.cursor/portfolio-entry-brief-agent-prompt.md`](../.cursor/portfolio-entry-brief-agent-prompt.md) into that repo’s chat. It asks for a single Markdown brief whose section 10 is a JSON object in the shape below.

The block under “Maintainer note” in that file stays in this repo. Do not paste it into the other project.

## 2. Add assets

| JSON field | File |
| --- | --- |
| `logo` | Filename only, file at `public/logos/<filename>` (SVG preferred) |
| `caseStudy.sections[].image` | Root-relative path under `public/`, usually `public/images/<Folder>/hero.png` and `detail.png` |

Open Graph images are generated at build time (`npm run og` or `npm run build`) into `public/og/<id>.png`. Do not commit a hand-made OG file unless you mean to. `public/og/` is gitignored.

`npm run shots` can capture a 1280×720 hero from a live URL into `public/images/<Folder>/hero.png`. It is not part of `npm run build`. Failures are reported and are not fatal.

## 3. Merge the JSON object

Append the object to the `projects` array. `route` starts with `/` and should match `id` (`id: "encore"` → `route: "/encore"`).

```json
{
  "id": "slug-here",
  "name": "Display Name",
  "description": "One-line card description.",
  "logo": "FileName.svg",
  "gradient": "linear-gradient(135deg, #color1 0%, #color2 50%, #color3 100%)",
  "route": "/slug-here",
  "tags": ["TypeScript", "React", "WebApp"],
  "visible": true,
  "featured": false,
  "priority": 2,
  "categories": ["website"],
  "dateAdded": "2026-09-12",
  "dateUpdated": "2026-09-12",
  "embeddable": false,
  "liveUrl": "https://example.com",
  "repoUrl": "https://github.com/Hum2a/example",
  "caseStudy": {
    "claim": "One-sentence product claim.",
    "role": "Sole engineer — …",
    "timeline": "2026 · live at example.com",
    "metrics": [{ "value": "1", "label": "short metric label" }],
    "problem": "Paragraph one.\n\nOptional paragraph two.",
    "sections": [
      {
        "title": "What shipped first",
        "body": "Paragraph.",
        "image": "/images/SlugHere/hero.png",
        "imageAlt": "Describe the screenshot."
      }
    ],
    "decisions": [
      {
        "choice": "Decision title",
        "why": "Why it was chosen.",
        "tradeoff": "What you gave up."
      }
    ],
    "outcome": "What is live, and what is still off."
  }
}
```

### Fields

| Field | Required | Notes |
| --- | --- | --- |
| `id` | yes | Lowercase slug. One path segment unless there is a strong reason. Used for OG images. |
| `name`, `route` | yes | `route` is the public path. |
| `description` | usual | Card and Open Graph line. |
| `tags` | yes | Tech pills. The hero shows at most 12. Also powers the tech filter. |
| `categories` | usual | One or more of `website`, `mobile`, `desktop`, `extension`, `library`, `game`. Missing categories are treated as `website`. |
| `logo`, `gradient` | usual | Card chrome. `gradient` is a CSS `linear-gradient(...)`. |
| `visible` | usual | `false` hides it from the grid. The route still exists if `route` is set. |
| `featured`, `priority` | optional | Homepage stack. `priority` 1 surfaces first. Omitted priority sorts as 99. |
| `dateAdded`, `dateUpdated` | usual | `YYYY-MM-DD`. |
| `liveUrl`, `repoUrl` | optional | Omit when there is no public URL or the repo cannot be shared. |
| `npm` | optional | Published package name, for example `pngtosvg.js` or `@hum2a/dadjoke`. The case study adds an npm link, styled like Repository, and a shields.io version badge (`https://img.shields.io/npm/v/<pkg>`). Do not hardcode the version. |
| `status` | optional | `live`, `deploying`, or `published`. Shown on the card and the case study. Use `deploying` when there is no public URL yet. |
| `highlights` | optional | Short sentences for the “What’s new” list. Only facts the source repo shows. |
| `sync` | optional | Written by `npm run sync:projects`. `observed` is the last GitHub and npm snapshot. `unlock` lists fields a remote `portfolio.json` may replace. |
| `embeddable` | usual | Default `false`. `true` only after you have confirmed the live origin allows framing. See [Deployment → CSP](deployment.md#content-security-policy). |
| `comingSoon` | optional | `true` only when the case study is public and the product is not launched. Do not infer it from a missing `liveUrl`. On launch, set it false and add `liveUrl`. |
| `caseStudy` | for a full page | `claim`, `role`, `timeline`, `metrics`, `problem`, `sections`, `decisions`, `outcome`. |

Do not add `terminalLines`, `codeSnippet`, `features`, `techStack`, or `embedUrl`. Those belonged to an older page layout and are not rendered.

Coming-soon cards use `ComingSoonLockedSurface` and must not be wrapped in a link. The case-study URL stays reachable. Details: [`.cursor/rules/coming-soon-projects.mdc`](../.cursor/rules/coming-soon-projects.mdc).

## 4. Check

```bash
npm run dev
```

Open `/projects` and the new `route`. Then:

```bash
npm run build
```

The build fails if `embeddable: true` and `liveUrl` is missing, not `https`, credentialed, or wildcard. It also fails if a built HTML shell’s `frame-src` does not list that origin.
