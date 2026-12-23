// Runs before `cf deploy` (package.json `deploy`). Refuses to upload a build
// whose public origin is wrong: canonical, Open Graph and sitemap URLs would
// point search engines at another host.
import { readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { site } from "../src/lib/site";

const PLACEHOLDER_HOST = "example.workers.dev";
const SOURCE_CONFIG = "cloudflare.config.ts";
const BUILT_CONFIG = path.join(
	".cloudflare",
	"output",
	"v0",
	"workers",
	"default",
	"worker.config.json"
);

interface WorkerConfig {
	env?: Record<string, { type?: string; value?: unknown }>;
}

function checkHttpsOrigin(name: string, origin: unknown): string | null {
	if (typeof origin !== "string" || origin === "") {
		return `${name} is missing.`;
	}
	if (origin.includes(PLACEHOLDER_HOST)) {
		return `${name} is a ${PLACEHOLDER_HOST} placeholder (${origin}).`;
	}
	// A bare origin only: a trailing slash or path would end up in every URL.
	if (
		!URL.canParse(origin) ||
		new URL(origin).origin !== origin ||
		!origin.startsWith("https://")
	) {
		return `${name} must be an https origin without a path or trailing slash, got ${origin}.`;
	}
	return null;
}

// PUBLIC_SITE_URL as baked into the build output. `expected` is site.url, or
// the PRODUCTION_URL env var for a deliberate staging deploy. A leftover build
// for another origin fails here.
export function checkOrigin(
	config: WorkerConfig,
	expected: string = site.url
): string | null {
	const origin = config.env?.PUBLIC_SITE_URL?.value;
	const problem = checkHttpsOrigin(
		"PUBLIC_SITE_URL in the build output",
		origin
	);
	if (problem) {
		return problem;
	}
	if (origin !== expected) {
		return `PUBLIC_SITE_URL in the build output (${String(origin)}) must equal ${expected}. Run \`pnpm build\` again.`;
	}
	return null;
}

// `url` in src/lib/site.ts against the PRODUCTION_URL constant. Reads the
// config as text: evaluating it needs the `cf` CLI's context.
export function checkSiteUrl(
	siteUrl: string,
	configSource: string
): string | null {
	const problem = checkHttpsOrigin("site.url in src/lib/site.ts", siteUrl);
	if (problem) {
		return problem;
	}
	const match = /const PRODUCTION_URL = "(?<origin>[^"]+)";/u.exec(
		configSource
	);
	const origin = match?.groups?.origin;
	if (origin !== siteUrl) {
		return `PRODUCTION_URL in ${SOURCE_CONFIG} (${origin ?? "not found"}) must equal site.url in src/lib/site.ts (${siteUrl}).`;
	}
	return null;
}

function main() {
	let config: WorkerConfig;
	try {
		config = JSON.parse(readFileSync(BUILT_CONFIG, "utf-8")) as WorkerConfig;
	} catch {
		console.error(
			`predeploy: ${BUILT_CONFIG} not found. Run \`pnpm build\` first.`
		);
		return 1;
	}
	const problem =
		checkSiteUrl(site.url, readFileSync(SOURCE_CONFIG, "utf-8")) ??
		checkOrigin(config, process.env.PRODUCTION_URL?.trim() || site.url);
	if (problem) {
		console.error(`predeploy: ${problem}`);
		return 1;
	}
	return 0;
}

if (
	process.argv[1] &&
	import.meta.url === pathToFileURL(process.argv[1]).href
) {
	process.exitCode = main();
}
