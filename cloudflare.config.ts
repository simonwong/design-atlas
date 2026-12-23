import { defineConfig } from "cf/config";
import { loadEnv } from "vite";

// Production origin of the Worker. Keep it equal to `url` in src/lib/site.ts,
// the base of canonical, Open Graph and sitemap URLs. scripts/predeploy.ts and
// its test compare the two; importing site.ts here breaks the dev Worker's
// module loading. The PRODUCTION_URL env var overrides it for one build, e.g.
// a staging Worker.
const PRODUCTION_URL = "https://designatlas.dev";
const PLACEHOLDER_HOST = "example.workers.dev";

function productionOrigin(override: string | undefined, warn: boolean) {
	const origin = override?.trim() || PRODUCTION_URL;
	if (warn && origin.includes(PLACEHOLDER_HOST)) {
		console.warn(
			`cloudflare.config.ts: the production origin is a ${PLACEHOLDER_HOST} placeholder. See docs/architectures/deployment.md.`
		);
	}
	return origin;
}

// Worker config, read by @cloudflare/vite-plugin (dev/build/preview) and
// `cf deploy`. No secret values here: production secrets are set with
// `cf workers secrets update`, local ones live in .env.local.
export default defineConfig((ctx) => {
	const isDev = ctx.mode === "development";
	// Vite sets the mode (dev/build/preview). `cf` commands without Vite
	// (types, deploy of the built output) leave it undefined.
	const isViteBuild = ctx.mode !== undefined && !isDev;
	// .env files for this mode, overridden by process.env. Only non-secret text
	// values are read from it; they are baked into the build output.
	const env = loadEnv(ctx.mode ?? "production", process.cwd(), "");

	return {
		worker: {
			name: "design-atlas",
			entrypoint: "@tanstack/react-start/server-entry",
			compatibilityDate: "2026-09-30",
			// node:* built-ins for the SSR runtime; also fills process.env from
			// the bindings below.
			compatibilityFlags: ["nodejs_compat"],
			observability: { enabled: true },
			env: {
				PUBLIC_SITE_URL: {
					type: "text",
					// Not read from .env files in production: .env.local holds the
					// localhost origin.
					value: isDev
						? (env.PUBLIC_SITE_URL ?? "http://localhost:3000")
						: productionOrigin(env.PRODUCTION_URL, isViteBuild),
				},
				// GitHub API token for star counts. Optional: without it the app
				// uses unauthenticated requests and the build snapshot. Once a
				// PAT exists, uncomment the line, run `pnpm cf-typegen`, and set
				// the value (docs/architectures/deployment.md). Undeclared vars
				// never reach the Worker, in dev either.
				// GITHUB_TOKEN: { type: "secret" },
			},
		},
	};
});
