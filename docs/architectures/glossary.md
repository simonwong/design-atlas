# Technical glossary

Implementation terms used in code, docs and reviews. Domain terms (entry, library, capture, snapshot) are defined in [`CONTEXT.md`](../../CONTEXT.md).

- **Registry**: the catalog's implementation: typed data files under `src/features/`, validated with Zod and bundled into the Worker.
- **Capture script**: `scripts/captures/`: opens each page of `plan.ts` in a clean Chrome, saves the pictures to `public/captures/` and their source, date and viewport to `data/captures.json`. A page that fails keeps its old picture and is reported.
- **Server function**: a client-callable server boundary built with `createServerFn` in a `*.functions.ts` file. Its handler and the server-only imports it pulls in are stripped from the client bundle.
- **Server module**: a `*.server.ts` file: secrets and external API calls. Never imported by client code.
- **API route handler**: `server.handlers` on a file route, for raw `Request`/`Response` endpoints.
- **Public surface**: a feature's `index.ts`; the only import path other code uses.
- **Server env**: variables validated lazily with Zod by `getServerEnv()` in `src/lib/env.server.ts`.
- **Binding**: a value declared in `cloudflare.config.ts` `worker.env`. Only declared bindings reach the Worker.
- **`cf` CLI**: Cloudflare's CLI (beta) behind `pnpm dev`, `pnpm build` and `pnpm run deploy`; reads `cloudflare.config.ts`.
- **SSR Query integration**: `setupRouterSsrQueryIntegration` in `src/router.tsx` dehydrates and hydrates TanStack Query across SSR, so loaders (`ensureQueryData`) and `useSuspenseQuery` share one cache.
- **React Compiler**: memoizes components automatically, so manual `useMemo`/`useCallback` is rarely needed.
- **Ultracite**: the preset layer over **oxlint** (lint) and **oxfmt** (format). `pnpm check` reads, `pnpm fix` writes.
