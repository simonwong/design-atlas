import { cloudflare } from "@cloudflare/vite-plugin";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import type { PluginOption } from "vite";
import { defineConfig } from "vite";

// App plugins, shared with vitest.config.ts.
export function appPlugins(): PluginOption[] {
	return [
		tailwindcss(),
		tanstackStart(),
		react(),
		babel({ presets: [reactCompilerPreset()] }),
	];
}

const config = defineConfig({
	resolve: { tsconfigPaths: true },
	// Matches PUBLIC_SITE_URL in .env.example.
	server: { port: 3000 },
	plugins: [
		// Runs the SSR environment in workerd and reads cloudflare.config.ts.
		// Must precede tanstackStart(). Vitest can't load it: see vitest.config.ts.
		cloudflare({ viteEnvironment: { name: "ssr" } }),
		...appPlugins(),
	],
});

export default config;
