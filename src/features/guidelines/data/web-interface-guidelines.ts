import type { GuidelineInput } from "../schemas";

// The published guidelines are rules, not tokens. Rules quoted here (24px and
// 44px targets, 16px inputs, never `transition: all`) come from that document;
// colors, type and motion values are our own monochrome reading of it.
export const webInterfaceGuidelines: GuidelineInput = {
	id: "G-02",
	slug: "web-interface-guidelines",
	name: "Web Interface Guidelines",
	origin: "Based on Vercel's guidelines",
	suits: "Keyboard-friendly dashboards and forms",
	attributionNote:
		"An independent summary of Vercel's public Web Interface Guidelines, not affiliated with Vercel Inc. The source gives rules, not a look: colors, type sizes and radii here are our own.",
	sourceUrl: "https://github.com/vercel-labs/web-interface-guidelines",
	checkedOn: "2026-12-23",
	tagline:
		"Rules for focus rings, URL state and forms, with a plain black and white look.",
	summary:
		"Vercel's public rules for well-behaved web apps, turned into a working sheet: visible keyboard focus, filters and tabs that live in the URL, 16px inputs on phones and errors next to the field. The black and white look around them is ours.",
	verdict:
		"The rules are worth following in any web app, whatever it looks like. Take the behavior, and swap in your own colors if black and white feels too plain.",
	bestFor: [
		"Dashboards, settings and forms used by keyboard",
		"Apps whose filters and tabs should survive a refresh",
		"Giving a coding agent basic rules for forms and focus",
	],
	notIdealFor: [
		"Copying Vercel's look: the official rules define none",
		"A full review checklist: this covers part of the list",
		"Colorful brand or marketing pages",
	],
	seoTitle: "Web Interface Guidelines & DESIGN.md | DesignAtlas",
	seoDescription:
		"Vercel's public Web Interface Guidelines as a working sheet: keyboard focus, URL state, form rules, a black and white palette and a DESIGN.md for coding agents.",
	rationale: {
		colors:
			"Monochrome with one interactive blue. State is always written out as well as colored, and contrast rises on hover, focus and press.",
		typography:
			"One neutral sans for the interface, and a monospace with tabular numerals wherever figures are compared. Inputs stay at 16px or larger on phones so iOS does not zoom the page.",
		layout:
			"Let flex and grid size things. Align every element to an edge, a baseline or an optical center, and check phones, laptops and ultra-wide screens.",
		elevation:
			"Crisp borders do the separating. Overlays add a thin edge and at least two layered shadows; the token here is the large soft one.",
		shapes:
			"A child radius never exceeds its parent's, and the curves stay concentric.",
		motion:
			"Animate only to explain cause and effect. Name the animated properties, prefer transform and opacity, and let input interrupt.",
	},
	dos: [
		"Show a visible :focus-visible ring on every control",
		"Keep filters, tabs and pagination in the URL",
		"Expand hit targets to 24px, and to 44px on touch screens",
	],
	donts: [
		"Do not write transition: all",
		"Do not block paste or disable browser zoom",
		"Do not swap a loading button's label for a bare spinner",
	],
	tokens: {
		scheme: "light",
		colors: {
			background: {
				hex: "#FAFAFA",
				label: "Canvas",
			},
			card: {
				hex: "#FFFFFF",
				label: "Surface",
			},
			muted: {
				hex: "#F2F2F2",
				label: "Subtle fill",
			},
			foreground: {
				hex: "#171717",
				label: "Text",
			},
			"muted-foreground": {
				hex: "#666666",
				label: "Secondary text",
			},
			border: {
				hex: "#EAEAEA",
				label: "Hairline",
			},
			input: {
				hex: "#8F8F8F",
				label: "Control edge",
			},
			primary: {
				hex: "#171717",
				label: "Action",
			},
			"primary-hover": {
				hex: "#000000",
				label: "Primary, darker on hover",
			},
			"primary-foreground": {
				hex: "#FFFFFF",
				label: "Text on action",
			},
			"accent-ink": {
				hex: "#0062D1",
				label: "Link",
			},
			"accent-tint": {
				hex: "#EAF3FF",
				label: "Selected fill",
			},
			ring: {
				hex: "#0070F3",
				label: "Focus ring",
			},
			destructive: {
				hex: "#C4001A",
				label: "Error",
			},
		},
		contrastPairs: [
			{
				label: "Text on canvas",
				foreground: "foreground",
				background: "background",
				use: "text",
			},
			{
				label: "Secondary text on subtle fill",
				foreground: "muted-foreground",
				background: "muted",
				use: "text",
			},
			{
				label: "Text on action",
				foreground: "primary-foreground",
				background: "primary",
				use: "text",
			},
			{
				label: "Link on selected fill",
				foreground: "accent-ink",
				background: "accent-tint",
				use: "text",
			},
			{
				label: "Error on surface",
				foreground: "destructive",
				background: "card",
				use: "text",
			},
			{
				label: "Control edge on surface",
				foreground: "input",
				background: "card",
				use: "edge",
			},
		],
		fonts: {
			display: "Geist, Inter, system-ui, sans-serif",
			sans: "Geist, Inter, system-ui, sans-serif",
			mono: '"Geist Mono", ui-monospace, monospace',
		},
		typography: {
			display: {
				label: "Display",
				family: "display",
				sizePx: 48,
				lineHeightPx: 52,
				weight: 600,
				letterSpacingPx: -2.4,
				sample: "Deployments",
			},
			heading: {
				label: "Heading",
				family: "display",
				sizePx: 24,
				lineHeightPx: 32,
				weight: 600,
				letterSpacingPx: -0.96,
				sample: "Production is up to date",
			},
			body: {
				label: "Body",
				family: "sans",
				sizePx: 16,
				lineHeightPx: 24,
				weight: 400,
				letterSpacingPx: 0,
				sample:
					"Save your changes before you leave, or discard them and keep the last version.",
			},
			mono: {
				label: "Tabular data",
				family: "mono",
				sizePx: 13,
				lineHeightPx: 20,
				weight: 400,
				letterSpacingPx: 0,
				sample: "main  4f2a91c  1,204 ms",
			},
		},
		spacingPx: [4, 8, 12, 16, 24, 32, 48, 64],
		radiusPx: {
			panel: 12,
			control: 6,
			field: 6,
			badge: 4,
		},
		elevation: {
			strategy: "hairline",
			panel: null,
			overlay: {
				color: "#000000",
				alpha: 0.12,
				x: 0,
				y: 8,
				blur: 30,
				spread: -4,
			},
		},
		focus: {
			widthPx: 2,
			offsetPx: 2,
		},
		controlHeightPx: 40,
		navigation: {
			pattern: "url-tabs",
			items: ["Overview", "Activity", "Settings"],
			note: "Tabs are links. The address changes with them, so refresh, share and Back all work.",
		},
		motion: [
			{
				name: "state-change",
				durationMs: 150,
				easing: [0, 0, 0.2, 1],
				use: "Hover, press and focus",
			},
			{
				name: "surface-enter",
				durationMs: 200,
				easing: [0.16, 1, 0.3, 1],
				use: "Menus and dialogs",
			},
		],
	},
};
