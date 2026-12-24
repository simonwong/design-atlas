# Architecture

A server-rendered TanStack Start app on one Cloudflare Worker. The catalog is a typed registry: TypeScript data in `src/features/`, validated with Zod and bundled into the Worker. There is no database, no accounts and no mandatory binding, so a deploy is the only way content changes and a rollback restores code and content together.

## Routing and data flow

- File routes live under `src/routes/`. The router plugin generates `src/routeTree.gen.ts` on dev/build.
- `src/router.tsx` creates the router and wires SSR + Query with `setupRouterSsrQueryIntegration`. The router context (`queryClient`) comes from `src/integrations/tanstack-query/root-provider.tsx`.
- `src/routes/__root.tsx` defines the HTML shell, default `<head>` and stylesheet.
- Registry data: route or loader → `@/features/<name>` → typed data. No request leaves the Worker.
- Live data (GitHub star counts): the HTML has the snapshot from the build. In the browser, `<StarCount>` reads `/api/github-stars` with `useQuery`, which never runs during SSR, so no page waits for GitHub. The endpoint answers from isolate memory, then the edge cache, then GitHub, and falls back to the snapshot with a 200. `pnpm sync:stars` refreshes the snapshot.
- Pictures of libraries are static files in `public/captures/`, in three widths (160, 720, 1440) with an MP4 for the ones that move. `pnpm sync:captures` retakes them.
- The skills of each pack are read from the file tree of its repository at one commit (`pnpm sync:skills`, `data/skill-files.json`). The text about each one is written by hand in `data/skill-copy.json` and carries the blob it was written from, so a test fails when the two drift apart.
- Redirects belong in `beforeLoad`, not in a loader. Loaders run while the route's code is loading; on Workers a redirect ends the request, the pending import never settles, and later requests to that route in the same isolate hang.
- Raw endpoints use the file-route `server.handlers` form (see `src/routes/api/health.ts`). `/llms.txt` and `/guidelines/<slug>/DESIGN.md` are such routes and are built from the registry.
- `src/routes/$.tsx` catches unmatched URLs, so a 404 gets its own head instead of the home page's.
- `src/server.ts` is the entry of the Worker. It lets a page request through whose `Accept` header names no HTML; TanStack Start would answer it with a 500.
- `src/router.tsx` sets `PageError` as the default error component.
- Work that should outlive the response goes through `waitUntil()` in `src/lib/cloudflare.server.ts`.

## Client bundle

- Registry data is parsed with Zod during SSR and in tests only (`import.meta.env.SSR` in each `data/index.ts`). The browser gets the same data without the schemas, so a schema must not transform a value.
- Schemas that run in the browser (`search-params.ts`, `github-stars/schemas.ts`) use `zod/mini`. Value lists the UI needs live in `constants.ts`, apart from `schemas.ts`.
- The search palette and the mobile menu load through `OnDemand` (`src/components/on-demand.tsx`), which contains a failed download and can retry it. Hover or focus on the search button preloads the palette.
- `package.json` `sideEffects` lists CSS only. A module that must run for its side effects has to be added there.

## Security headers

`src/start.ts` adds the headers from `src/lib/security-headers.ts` to every Worker response, and `public/_headers` adds the same ones to static files, which never reach the Worker. A test compares the two. Defining `src/start.ts` turns off TanStack Start's default CSRF check, so the file adds `createCsrfMiddleware` for server functions itself.

Code layout and import rules: `feature-based.md`.

## SEO

- `src/lib/site.ts` holds the name, origin and default description. `src/lib/seo.ts` turns them into a route `head`, `robots.txt` and the sitemap.
- Canonical rules: an indexable page points at itself, or at `canonicalPath` when it duplicates another page. A noindex page always points at itself, because noindex plus a canonical to another URL gives Google two contradictory signals.
- `seo()` belongs on leaf routes only. TanStack Router merges the `links` of every matched route without deduplicating them, so a layout route that sets a canonical gives its children two.
- `noindex: true` means `noindex, follow`: links on the page still count.
- JSON-LD is serialized with `<` escaped as `\u003c`, so a string in the data cannot close the script tag.
- `sitemapXml()` drops duplicate URLs and keeps the first `lastmod`.
- `lib` can't import features, so `src/routes/sitemap[.]xml.ts` is where feature-owned paths join `staticPublicPaths`.

## Environment

- `getServerEnv()` in `src/lib/env.server.ts` parses `process.env` with Zod on first use. A blank value counts as unset. Production requires `PUBLIC_SITE_URL`, which `cloudflare.config.ts` always sets. `GITHUB_TOKEN` is optional everywhere.
- On Workers, `process.env` is filled only from the bindings declared in `cloudflare.config.ts` `worker.env`. Details: `deployment.md`.

## Styling

- Tailwind CSS v4 through `@tailwindcss/vite`. Tokens live in `src/styles.css`; `docs/design/design-system.md` is the reference.
- shadcn/ui with `style: base-luma` (Base UI) and Hugeicons (`components.json`). Primitives are in `src/components/ui/`, the site's own shared components in `src/components/atlas/`.

## Tooling

- `vite.config.ts` puts `cloudflare()` before `tanstackStart()`; the order is required. `appPlugins()` is the subset `vitest.config.ts` reuses, because the Cloudflare plugin rejects the options Vitest sets.
- Upgrade `@tanstack/react-start`, `react-router`, `router-plugin` and `react-router-ssr-query` together. When they do not match, pages can answer 200 with an empty `<main>`; `src/router.test.tsx` renders pages on the server to catch that. React Start 1.170 and later need Vitest 5, so `package.json` holds it at 1.169.
- Under Vitest, `cloudflare:workers` resolves to `src/test/cloudflare-workers.stub.ts`.
- Ultracite runs oxlint (`oxlint.config.ts`, including the feature boundaries) and oxfmt (`oxfmt.config.ts`): tabs, double quotes, width 80. Markdown and `src/styles.css` are not formatted.
- CI runs `check`, `typecheck`, `test`, `build` and a check that the committed Worker types are current. It needs no secrets.
