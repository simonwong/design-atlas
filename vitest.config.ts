import { defineConfig } from "vitest/config";

import { appPlugins } from "./vite.config.ts";

// Separate from vite.config.ts: only the app plugins, so the React Compiler
// and Start transforms run under test.
// The Cloudflare Vite plugin rejects the environment options Vitest sets.
export default defineConfig({
	resolve: {
		tsconfigPaths: true,
		alias: {
			"cloudflare:workers": `${import.meta.dirname}/src/test/cloudflare-workers.stub.ts`,
		},
	},
	plugins: appPlugins(),
	test: {
		environment: "jsdom",
		globals: true,
		setupFiles: ["./src/test-setup.ts"],
	},
});
