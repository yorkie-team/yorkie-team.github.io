# Yorkie Documentation Site

Official docs at yorkie.dev. Next.js 13 + MDX for content authoring.

## Development Commands

```sh
npm install            # Install dependencies
npm run dev            # Start Next.js dev server
npm run build          # Build site + generate sitemap
npm run build:full     # Full build (fetch examples + build examples + build site)
npm run lint           # Run ESLint
npm run fetch:examples # Fetch examples from JS, iOS, Android SDKs
```

## After Making Changes

Always run before submitting:
```sh
npm run lint && npm run build
```

## Language

Write code comments, docs, commit messages, and PRs in English.

## Before → After Screenshots

A PR that changes what a visitor sees (UI, CSS, layout, components, or content whose layout changes) carries Before → After
pairs in its body. Pure text edits to docs or posts do not need them. Script: `scripts/capture-before-after.mjs`
(`shoot` → `compose` → `publish`; options in its header).

- Shoot "before" on `main` before editing, "after" on the branch, against a running dev server.
- One pair per affected page or component. `shoot` takes desktop 1440×900 and phone 393×659 by default.
- Publish to `assets/pr-<n>`, never the PR branch. Keep that branch after merge; the PR body links to it.

```sh
npx playwright install chromium   # once; or set PLAYWRIGHT_CHROMIUM_PATH to a Chromium executable
node scripts/capture-before-after.mjs shoot --base http://localhost:3000 --path /docs --out before/docs.png
# --full-page for long pages, --selector '<css>' for one element, --viewport desktop|phone for one size
node scripts/capture-before-after.mjs shoot --base http://localhost:3000 --path /docs --out after/docs.png
node scripts/capture-before-after.mjs compose --out pr-assets --pair "Docs index|before/docs.png|after/docs.png"
node scripts/capture-before-after.mjs publish --pr <n> --dir pr-assets   # prints Markdown for the PR body
```

Keep `before/`, `after/` and `pr-assets/` outside the repo or uncommitted.

## MDX Conventions

Docs live in `docs/` as MDX files. Frontmatter fields:
- `title` (required), `order` (required for nav), `phase: development` (hides page in prod)
- Navigation: `order % 10 === 0` = main group, others = submenu items

Template variables replaced at build time:
- `{{YORKIE_VERSION}}`, `{{YORKIE_JS_VERSION}}`, `{{YORKIE_IOS_VERSION}}`, `{{YORKIE_ANDROID_VERSION}}`
- `{{API_ADDR}}`, `{{API_HOST}}`, `{{API_PORT}}`, `{{DASHBOARD_PATH}}`

Custom components: `<Alert>`, `<Breadcrumb>`, `<Caption>`, `<ImageWrap>`, `<CodeBlock>`, `<Mermaid>`

## Gotchas

- Navigation is auto-generated from MDX frontmatter — `order` field determines position
- Prettier: 120 chars, single quotes, trailing commas, 2-space indent
- Path alias: `@/` maps to project root
- Examples are fetched from SDK repos via scripts and built alongside docs
- Static generation: all docs pages use `getStaticPaths`/`getStaticProps`
- Deployment is via GitHub Pages on push to main
