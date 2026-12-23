import { defineConfig } from "oxlint";
import core from "ultracite/oxlint/core";
import react from "ultracite/oxlint/react";
import tanstack from "ultracite/oxlint/tanstack";
import vitest from "ultracite/oxlint/vitest";

// Feature boundaries (docs/architectures/feature-based.md). oxlint has no
// `import/no-restricted-paths`, so the rule works on import specifiers:
// - `@/features/<name>` (the public surface) is the only alias into a feature.
// - Inside a feature, use relative imports; they never match these patterns.
// - API routes may also import a feature's `server/` modules. Page routes may
//   not: they are hydrated in the browser.
// - A feature's index.ts reaches the client, so it exports no server module.
// - Shared code (components, lib, integrations) imports no feature, by alias or
//   by relative path.
// - `*.server.ts` modules are imported by other server modules, API routes and
//   tests only.
// An override replaces the rule's options for its files, so each entry lists
// every pattern that applies there.
const featureDeepImport = {
	group: ["@/features/*/**"],
	message:
		"Import another feature only through `@/features/<name>`. Inside a feature, use relative imports.",
};

const apiRouteFeatureImport = {
	group: ["@/features/*/**", "!@/features/*/server/**"],
	message:
		"API handlers import a feature through `@/features/<name>` or its `server/` modules.",
};

const clientBarrelServerImport = {
	group: ["**/*.server", "**/server/**", "!**/server/*.functions"],
	message:
		"index.ts is client-safe. Export server functions (`*.functions.ts`), never a `*.server.ts` module.",
};

// Components, page routes and the rest of the code the browser gets.
const clientServerImport = {
	group: ["**/*.server"],
	message:
		"Server-only module. Reach it through a server function (`*.functions.ts`) or an API route.",
};

const sharedFeatureImport = {
	group: ["@/features", "@/features/**", "**/features/**"],
	message:
		"Shared code must not depend on a feature. Compose features in a route instead.",
};

export default defineConfig({
	extends: [core, react, tanstack, vitest],
	// oxlint does not inherit ignorePatterns from extended configs.
	// core already covers routeTree.gen.ts (**/*.gen.*), worker-configuration.d.ts,
	// dist, .wrangler and lockfiles.
	ignorePatterns: [
		...(core.ignorePatterns ?? []),
		".agents/**",
		".claude/**",
		".cloudflare/**",
	],
	rules: {
		// Keep `function` declarations. File routes pass the component to
		// createFileRoute() before it is declared, which only works because
		// declarations hoist; a `const` arrow there is a TDZ crash. shadcn CLI
		// output also uses declarations.
		"func-style": "off",
		"react/function-component-definition": "off",
		"no-restricted-imports": [
			"error",
			{ patterns: [featureDeepImport, clientServerImport] },
		],
	},
	overrides: [
		{
			files: ["src/routes/api/**"],
			rules: {
				"no-restricted-imports": [
					"error",
					{ patterns: [apiRouteFeatureImport] },
				],
			},
		},
		{
			files: ["src/features/*/index.ts"],
			rules: {
				"no-restricted-imports": [
					"error",
					{ patterns: [featureDeepImport, clientBarrelServerImport] },
				],
			},
		},
		{
			files: [
				"src/components/**",
				"src/lib/**",
				"src/integrations/**",
				"src/router.tsx",
			],
			rules: {
				"no-restricted-imports": [
					"error",
					{ patterns: [sharedFeatureImport, clientServerImport] },
				],
			},
		},
		// Server modules and tests may import server modules. Last, so these win.
		{
			files: [
				"src/features/**/*.server.ts",
				"src/features/**/*.functions.ts",
				"src/features/**/*.test.{ts,tsx}",
				"src/routes/**/*.test.{ts,tsx}",
			],
			rules: {
				"no-restricted-imports": ["error", { patterns: [featureDeepImport] }],
			},
		},
		{
			files: [
				"src/{components,lib,integrations}/**/*.server.ts",
				"src/{components,lib,integrations}/**/*.test.{ts,tsx}",
			],
			rules: {
				"no-restricted-imports": ["error", { patterns: [sharedFeatureImport] }],
			},
		},
	],
});
