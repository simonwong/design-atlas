# DesignAtlas.dev

A curated atlas of UI component libraries, design guidelines and AI skills: <https://designatlas.dev>.

The catalog is a typed registry in the repository. There is no database, no accounts and no mandatory binding: content ships with the code and is served by one Cloudflare Worker.

**Status:** in development. The catalog (16 libraries, 4 skill packs, 5 inspiration sources), three design guidelines and search are built. The site is not deployed yet.

## Stack

TanStack Start (SSR) and React 19 with the React Compiler, TanStack Query, TypeScript, Zod v4, Tailwind CSS v4 with shadcn/ui, Vitest, Ultracite (oxlint + oxfmt), Cloudflare Workers through the `cf` CLI.

## Quick start

Needs Node 22+ and pnpm (`corepack enable`).

```bash
pnpm install
pnpm dev        # http://localhost:3000
```

No env file is needed. [`.env.example`](./.env.example) lists the optional variables.

## Project structure

```text
src/
  features/<name>/   domain code: catalog, guidelines, github-stars, search
  routes/            file routes (thin glue), api/ for raw handlers
  components/        shared components; ui/ holds shadcn primitives, atlas/ the site's own
  lib/               site identity, SEO, env validation, Workers helpers
  integrations/      TanStack Query provider
public/captures/     pictures of the libraries, light and dark, taken from their own sites
public/share/        share images of the skill packs and inspiration sources
scripts/             sync of pictures, skills and stars; check before a deploy
docs/                architecture, design system, agent workflow
```

## Checks and deploy

```bash
pnpm fix && pnpm check && pnpm typecheck && pnpm test && pnpm build
pnpm run deploy   # `pnpm deploy` is a pnpm builtin, not this script
```

See [`docs/architectures/deployment.md`](./docs/architectures/deployment.md). Contributors and coding agents start at [`AGENTS.md`](./AGENTS.md).

## License

Each part of this repository has its own terms:

| Part | Terms |
| --- | --- |
| Code | [MIT](./LICENSE) |
| Texts: the descriptions, reviews and guideline summaries in `src/features/*/data/`, the copy of the pages, and `docs/` | [CC BY 4.0](./LICENSE-CONTENT). Credit "DesignAtlas.dev" with a link to <https://designatlas.dev> |
| Design tokens copied or downloaded from the site (`DESIGN.md`, CSS, Tailwind, DTCG) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/): use them in any project, no credit needed |
| Pictures in `public/captures/` and `public/share/` | Not licensed here. They belong to the projects they show |
| The DesignAtlas name, logo, icons and `public/og.png` | All rights reserved. Do not present a copy as DesignAtlas |
| Inter font in `src/fonts/` | [SIL OFL 1.1](./src/fonts/inter-LICENSE.txt) |
| Vendored skills in `.agents/skills/` | [MIT, Matt Pocock](./.agents/skills/LICENSE-mattpocock-skills) |

The guidelines are independent summaries. The names and trademarks of the projects and companies in the atlas belong to their owners.
