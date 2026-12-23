import { z } from "zod";

// `GITHUB_TOKEN=` in an env file or an unset CI variable arrives as "". Treat
// blank as absent, so an optional variable degrades instead of failing SSR.
function blankToUndefined(value: unknown): unknown {
	if (typeof value !== "string") {
		return value;
	}
	return value.trim() || undefined;
}

const devSchema = z.object({
	// Origin of the running app. cloudflare.config.ts always sets it on Workers.
	PUBLIC_SITE_URL: z.preprocess(blankToUndefined, z.url().optional()),
	// Raises the GitHub API rate limit for star counts. Optional everywhere:
	// callers fall back to unauthenticated requests and the build snapshot.
	GITHUB_TOKEN: z.preprocess(blankToUndefined, z.string().optional()),
});

const productionSchema = devSchema.extend({
	PUBLIC_SITE_URL: z.url(),
});

export type ServerEnv = z.infer<typeof devSchema>;

let cached: ServerEnv | undefined;

// Parsed on first use, not at import, so tests and `vite build` can load
// server modules without a full environment.
export function getServerEnv(): ServerEnv {
	if (cached) {
		return cached;
	}
	// Vite inlines import.meta.env.PROD at build time, in every runtime.
	const schema = import.meta.env.PROD ? productionSchema : devSchema;
	const result = schema.safeParse(process.env);
	if (!result.success) {
		const problems = result.error.issues.map(
			(issue) => `  - ${issue.path.join(".")}: ${issue.message}`
		);
		throw new Error(
			`Invalid server environment (see .env.example):\n${problems.join("\n")}`
		);
	}
	cached = result.data;
	return cached;
}

// Drops the memoized env so a test can change process.env (`vi.stubEnv`).
export function resetServerEnvForTests(): void {
	cached = undefined;
}
