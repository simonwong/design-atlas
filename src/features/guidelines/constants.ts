// Closed value lists of the guidelines. They live apart from `schemas.ts` so the
// browser can use them without loading Zod.

// Every guideline fills the same roles. The names double as CSS variables
// (`--card`), so the exports drop into a shadcn/ui project, and the live sheet
// restyles the site's own utilities (`bg-card`) by setting them on its root.
export const colorRoles = [
	"background",
	"card",
	"muted",
	"foreground",
	"muted-foreground",
	"border",
	"input",
	"primary",
	"primary-hover",
	"primary-foreground",
	"accent-ink",
	"accent-tint",
	"ring",
	"destructive",
] as const;
export const typeSteps = ["display", "heading", "body", "mono"] as const;
export const navigationPatterns = [
	"tab-bar",
	"url-tabs",
	"navigation-bar",
	"command-list",
	"index-header",
] as const;

export type ColorRole = (typeof colorRoles)[number];
export type TypeStep = (typeof typeSteps)[number];
