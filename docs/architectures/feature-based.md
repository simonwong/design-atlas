# Feature-based architecture

Domain code is grouped by feature, not by technical layer. A feature owns its data, server logic, UI and tests under `src/features/<name>/`. Dependencies point one way: **shared → features → routes**. Routes compose features; shared code knows no feature.

## Features

| Feature | Owns |
| --- | --- |
| `catalog` | The registry: entry schemas, data, captures, filters, cards and detail pages |
| `guidelines` | Guideline pages and their structured rules |
| `github-stars` | Star counts: build snapshot plus runtime refresh |
| `search` | The command palette and the field that opens it |

`catalog` and `search` render what routes pass in: star counts and thumbnails arrive as nodes, search items as data. The pieces that combine features live in `src/routes/-components/`; the leading `-` keeps the folder out of the route tree.

## Layout

Create only what the feature needs:

```text
src/features/<name>/
  index.ts                      public surface
  schemas.ts                    Zod schemas and inferred types
  constants.ts                  value lists shared by schemas and client UI, no Zod
  data/                         registry data, validated against the schemas
  components/                   feature UI
  lib/                          feature-internal helpers and hooks
  server/<name>.server.ts       server-only logic (external APIs, secrets)
  server/<name>.functions.ts    createServerFn wrappers with Zod-validated input
  <name>.queries.ts             TanStack Query queryOptions over the server functions
```

## Public surface

- `index.ts` is the only entry point other code uses: `import { entryPath } from "@/features/catalog"`.
- Export by name. No `export *`.
- Export only client-safe code: components, query options, server functions (`*.functions.ts`, whose handlers are stripped from the client bundle), schemas, types, data. Never re-export a `*.server.ts` module.
- Never import a feature's own `index.ts` from inside the feature; that creates cycles.
- Everything exported can reach the client bundle. Keep large data behind a loader or server function when a page needs only part of it.

## Imports

| From | To | Use |
| --- | --- | --- |
| inside a feature | same feature | relative path (`../schemas`, `./<name>.server`) |
| a feature | another feature | `@/features/<other>` (public surface only) |
| `src/routes/**` | a feature | `@/features/<name>`; API handlers also `@/features/<name>/server/*` |
| shared code | a feature | not allowed |
| anything | shared code | `@/components/...`, `@/lib/...` |

Shared code is `src/components/`, `src/lib/`, `src/integrations/` and `src/router.tsx`. `src/components/atlas/` holds presentational components used by several features; they take data as props.

Prefer composing two features in a route over one feature importing another. If a feature needs another's internals, either the owner exports it from `index.ts`, or the code belongs in shared.

### Enforcement

`oxlint.config.ts` configures `no-restricted-imports`:

- everywhere: `@/features/*/**` is an error (deep alias import into any feature);
- `src/routes/api/**`: same, except `@/features/*/server/**`. Page routes get no exception: their loaders run in the browser too;
- `src/features/*/index.ts`: `*.server` modules and anything under `server/` except `*.functions` are errors, because the public surface reaches the client bundle;
- client and page code: any `*.server` import is an error. `*.server.ts`, `*.functions.ts`, tests and `src/routes/api/**` may use them;
- shared code: `@/features` and any path through `features/`, relative ones included, are errors.

The rule matches the import string, so between features it misses relative imports that climb out (`../../other/...`). Review catches those.

## Promote to shared

Move code to `src/components/` or `src/lib/` only when a second feature needs it **and** it carries no domain knowledge. Domain logic needed by two features stays with its owner and is exported from `index.ts`.

## Routes

- Keep route files thin: `createFileRoute`, a loader, `head`, and a component assembled from feature exports.
- The route generator ignores files and folders prefixed with `-` (e.g. `src/routes/-components/`). Use them only for code private to one route.

## Tests

- Colocate: `foo.test.ts` next to `foo.ts`.
- Test through the feature's interfaces: schemas, server modules with injected dependencies, components.
- Shared test setup lives in `src/test-setup.ts` and `src/test/`.
