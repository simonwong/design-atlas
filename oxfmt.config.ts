import { defineConfig } from "oxfmt";
import ultracite from "ultracite/oxfmt";

export default defineConfig({
	...ultracite,
	useTabs: true,
	// A comment splits import groups, so it stays with the import below it.
	sortImports: {
		...(typeof ultracite.sortImports === "object" ? ultracite.sortImports : {}),
		partitionByComment: true,
	},
	// Tailwind v4 has no JS config; point the sorter at the theme so custom
	// tokens (bg-primary, text-ink-2, ...) sort as known utilities.
	sortTailwindcss: {
		...(typeof ultracite.sortTailwindcss === "object"
			? ultracite.sortTailwindcss
			: {}),
		stylesheet: "./src/styles.css",
	},
	ignorePatterns: [
		...(ultracite.ignorePatterns ?? []),
		".agents/**",
		".claude/**",
		".cloudflare/**",
		// Hand-tuned Tailwind v4 theme; oxfmt flattens multi-line values.
		"src/styles.css",
		// Prose docs keep intentional hard line breaks.
		"**/*.md",
	],
});
