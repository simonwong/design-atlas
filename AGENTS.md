# AGENTS.md

DesignAtlas.dev: a public atlas of UI component libraries, design guidelines, AI skill packs and inspiration sites. TanStack Start (SSR) + React 19 with the React Compiler, TypeScript, Zod v4, Tailwind v4 + shadcn/ui, Vitest, Ultracite (oxlint + oxfmt), pnpm, Cloudflare Workers through the `cf` CLI.

**Static registry.** All content is typed data in `src/features/`, shipped in the Worker. The site has no database, accounts or mandatory bindings; adding any of them is an architecture decision to raise with the user first.

## Commands

```bash
pnpm dev                     # http://localhost:3000, SSR runs in workerd
pnpm build                   # production build in .cloudflare/output
pnpm preview                 # serve the build on http://localhost:4173
pnpm test                    # Vitest, run once; add a path or name to filter
pnpm typecheck               # tsc --noEmit
pnpm check [files]           # oxfmt --check + oxlint (read-only)
pnpm fix [files]             # oxlint --fix + oxfmt --write
pnpm sync:stars              # refresh the star snapshot from GitHub (committed)
pnpm sync:captures [slug]    # retake library pictures, light and dark, with Chrome (committed)
pnpm sync:share [slug]       # save share images of skill packs and inspiration sites (committed)
pnpm sync:skills             # refresh the list of skills in each pack (committed)
pnpm cf-typegen              # regenerate .cloudflare/types (committed)
pnpm run deploy              # `pnpm deploy` is a pnpm builtin, not this script
```

## Rules

- **Feature-first.** Domain code lives in `src/features/<name>/`: `catalog`, `guidelines`, `github-stars`, `search`.
- **Thin routes.** A file in `src/routes/` holds `createFileRoute`, loader wiring and imports from `@/features/<name>`.
- **Import boundaries** (enforced by `no-restricted-imports` in `oxlint.config.ts`):
  - Across features and from routes, import `@/features/<name>` only. API route handlers may also import `@/features/<name>/server/*`.
  - Inside a feature, use relative imports.
  - Shared code (`src/components`, `src/lib`, `src/integrations`) imports no feature. `src/components/atlas` counts as shared: pass it data as props.
  - Everything else uses the `@/` alias.
- **Server-only code** lives in `*.server.ts`. Client code reaches it through a `createServerFn` in `*.functions.ts`. A feature's `index.ts` exports client-safe code only.
- **Zod at every boundary:** registry data, server function input (`.validator(schema)`), API request bodies, env vars, external API responses.
- **External APIs degrade.** Pages render from data in the build; a failed or rate-limited GitHub call falls back to the snapshot.
- **Env vars:** validate shared keys in `src/lib/env.server.ts`, document them in `.env.example`, and declare them in `cloudflare.config.ts` `worker.env`. Undeclared vars are `undefined` on Workers, in dev too. Commit the regenerated `.cloudflare/types/` with the config change.
- **Secrets:** take variable names from `.env.example`. `.env`, `.env.local`, `.env.*.local` and `.dev.vars*` hold real secrets and are off-limits.
- **Generated files:** `src/routeTree.gen.ts` is written by `pnpm dev`/`pnpm build`; commit it with the route change.
- **Redirects** go in `beforeLoad`, never in a loader: on Workers a loader redirect can hang the route (see `overview.md`).
- **Function declarations** for route components: `createFileRoute()` uses them before their definition, which relies on hoisting.
- **Page head:** every page route sets `head: () => seo({ path, title })` from `@/lib/seo`. Call it on **leaf routes only**: a layout route would add a second canonical, because TanStack Router merges `links` without deduplicating them. Use `noindex: true` for pages that should stay out of search and `canonicalPath` for indexable duplicates; a noindex page always gets a self-canonical. Pass structured data as `jsonLd`.
- **Sitemap:** feature-independent pages go in `staticPublicPaths` (`src/lib/site.ts`); `src/routes/sitemap[.]xml.ts` appends feature-owned paths. Set `lastmod` only from a real content date.
- **Suppressions:** `// oxlint-disable-next-line <plugin>/<rule> -- reason`, one rule, with a reason.
- **Pictures:** a library is shown with a real capture of its own public page, once light and once dark, credited with source and date. Never redraw it, never use AI images, never go past a login or paywall. Skill packs and inspiration sources show the share image (`og:image`) that their own site publishes. See `docs/design/design-system.md`.
- **Entry IDs** (`C-001`, `G-01`) are data only. Never show them on a page, in search or in `llms.txt`.
- **UI:** use primitives from `src/components/ui/` and `cn()` from `@/lib/utils`. Read `docs/design/design-system.md` before changing `src/styles.css` or adding a primitive.

## Definition of done

Run, in order, and fix what fails:

1. `pnpm fix <changed files>`
2. `pnpm check`
3. `pnpm typecheck`
4. `pnpm test`
5. `pnpm build` when you changed config, routes, dependencies or server entry code.

Commit only when asked, as atomic Conventional Commits; see `docs/architectures/git-conventions.md`.

## Docs index

- `CONTEXT.md` — domain glossary. Use its terms in code, issues and tests.
- `docs/architectures/overview.md` — rendering and data flow, SEO, env, styling, tooling.
- `docs/architectures/feature-based.md` — feature layout, public surface, import boundaries.
- `docs/architectures/naming-conventions.md` — file suffixes and identifiers.
- `docs/architectures/glossary.md` — technical terms.
- `docs/architectures/git-conventions.md` — commit format, generated files, rules for agents.
- `docs/architectures/deployment.md` — Worker config, production origin, adding `GITHUB_TOKEN`, first deploy, CI.
- `docs/design/design-system.md` — color, type, shape and motion tokens, picture and touch rules, brand assets.
- `docs/agents/skills.md` — vendored skills and the idea-to-commit loop.

Keep this file short: when a topic needs more than a few lines, move it to `docs/` and add one index line here.

## Agent skills

### Issue tracker

Issues are tracked as GitHub issues via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Five canonical triage roles using their default label names (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `CONTEXT.md` at the repo root plus ADRs under `docs/adr/`, created with the first ADR. Specs are published to the issue tracker via `/to-spec`, not stored in-repo. See `docs/agents/domain.md`.
