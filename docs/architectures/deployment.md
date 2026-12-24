# Deployment

The app deploys to **Cloudflare Workers** as the Worker `design-atlas`, served at `https://designatlas.dev`. The CLI is [`cf`](https://github.com/cloudflare/cf) (open beta), pinned as a devDependency together with `@cloudflare/vite-plugin` 2.0 beta. Both are exact-pinned prereleases: upgrade them together.

| Piece | Role |
| --- | --- |
| `cloudflare.config.ts` | Worker name, entrypoint, compatibility date/flags and env. Replaces `wrangler.jsonc`. |
| `vite.config.ts` | `cloudflare({ viteEnvironment: { name: "ssr" } })` runs SSR in workerd in dev and emits the Worker on build. |
| `.cloudflare/output/` | Build output, uploaded by `cf deploy`. Git-ignored. |
| `.cloudflare/types/index.d.ts` | Generated `Env` and runtime types (`pnpm cf-typegen`, also refreshed by dev/build). Committed so `pnpm typecheck` works in a fresh clone. |
| `public/_headers` | Security headers for static files and caching of `/assets/*`, `/captures/*` and `/share/*`. Worker responses get theirs from `src/start.ts`. |
| `scripts/predeploy.ts` | Refuses to deploy with a wrong origin. |

## Environment

| Name | Kind | Value |
| --- | --- | --- |
| `PUBLIC_SITE_URL` | text | Dev: `.env.local`, else `http://localhost:3000`. Production build: the `PRODUCTION_URL` env var, else the `PRODUCTION_URL` constant in `cloudflare.config.ts`. |
| `GITHUB_TOKEN` | secret, optional | Not declared yet; see below. |

Text values are baked in at build time. `cf deploy` uploads the built output and does not re-read env files. A production build ignores `PUBLIC_SITE_URL` from env files, because `.env.local` holds the localhost origin.

The canonical origin is written twice: `url` in `src/lib/site.ts` and `PRODUCTION_URL` in `cloudflare.config.ts`, which can't import the first. `pnpm test` and `pnpm run deploy` fail when they differ. `pnpm run deploy` also rejects a build whose `PUBLIC_SITE_URL` is missing, an `example.workers.dev` placeholder, anything but a bare https origin, or different from `site.url`.

`pnpm run deploy` uploads the checked build as is (`cf deploy --prebuilt`), so run `pnpm build` first.

To deploy a staging copy on purpose, set the same origin for both steps:

```bash
export PRODUCTION_URL=https://staging.example.com
pnpm build && pnpm run deploy
```

### Add `GITHUB_TOKEN`

Without a token, star counts use unauthenticated GitHub requests (a low hourly limit per IP, and Workers share egress IPs) and the build snapshot. To raise the limit:

1. Create a fine-grained personal access token with public repository read access.
2. Uncomment `GITHUB_TOKEN: { type: "secret" }` in `cloudflare.config.ts`, run `pnpm cf-typegen`, and commit both files.
3. Local: add `GITHUB_TOKEN=...` to `.env.local`.
4. Production: put it in the git-ignored `.env.production.local` and run `pnpm build && pnpm run deploy --secrets-file .env.production.local`.

## Deploy

```bash
pnpm exec cf auth login     # once; check with `pnpm exec cf auth whoami`
pnpm build
pnpm exec cf deploy --prebuilt --dry-run
pnpm run deploy             # `pnpm deploy` is a pnpm builtin, not this script
```

The custom domain `designatlas.dev` is not in `cloudflare.config.ts`. Attach it to the Worker after the first deploy.

## CI

`pnpm build` and `pnpm exec cf deploy --prebuilt --dry-run` need no Cloudflare login. To deploy from CI, provide `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. `DO_NOT_TRACK=1` turns off `cf` telemetry.
