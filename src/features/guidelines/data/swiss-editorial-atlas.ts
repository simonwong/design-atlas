import type { GuidelineInput } from "../schemas";

// The system this site runs on. Values match src/styles.css; the test compares
// them.
export const swissEditorialAtlas: GuidelineInput = {
	id: "G-05",
	slug: "swiss-editorial-atlas",
	name: "Swiss Editorial",
	origin: "Our own style",
	suits: "Galleries and reference pages",
	attributionNote:
		"A light style made by DesignAtlas. This site is built with it.",
	checkedOn: "2026-12-23",
	tagline:
		"White pages, large Inter headings and one blue, so the pictures bring the color.",
	summary:
		"The style of this site: a white page, large Inter headings, pale gray fills instead of lines, and one blue for links and focus. Commands and code are set in Geist Mono. It stays quiet so that the pictures stand out.",
	verdict:
		"Made for pages where other people's work is the main thing. It gives you no dark theme, and long tables take more room than in a denser style.",
	bestFor: [
		"Galleries and catalogs where pictures bring the color",
		"Light reference pages with large headings",
		"Overview pages with short tables and few controls",
	],
	notIdealFor: [
		"Data-heavy screens: few rows fit on a screen",
		"Phone-first apps: headings are made for wide pages",
		"Products that need dark mode",
	],
	seoTitle: "Swiss Editorial UI Style & DESIGN.md | DesignAtlas",
	seoDescription:
		"The light style behind DesignAtlas: white pages, large Inter headings, one blue accent, contrast checks and a DESIGN.md file for coding agents.",
	rationale: {
		colors:
			"Pure #FFFFFF canvas, subtle neutral wells, and dark ink do the heavy lifting so the pictures supply the color. Cobalt #2338E0 appears only for links, selection, and focus; primary actions stay dark ink.",
		typography:
			"Inter handles headings and interface copy with tight tracking at display sizes and relaxed legibility in body text. Star and filter counts stay in Inter with tabular numerals; Geist Mono is reserved for install commands and code.",
		layout:
			"A 1600px gallery grid with 20px gutters on phones, 32px from 768px and 40px from 1280px. Whitespace and soft tonal fills separate sections instead of rules, and long-form prose caps at 68 characters.",
		elevation:
			"Flat at rest. Soft neutral fills separate surfaces, and 1px hairlines stay on fields, tables, code blocks, and popovers. A hovered picture gets a cobalt edge. Only menus and dialogs cast a shadow.",
		shapes:
			"16px panels, 8px controls and inputs, 6px pictures, 4px badges. Filter pills are fully round.",
		motion:
			"120ms for color and border changes. Menus grow from their button in 180ms, the filter pill travels in 220ms, and sheets slide in over 300ms and leave faster. Nothing bounces, and anything opened by keyboard appears at once.",
	},
	dos: [
		"Use pure #FFFFFF for the gallery canvas so previews stay accurate",
		"Set commands in Geist Mono, and star or filter counts in Inter with tabular numerals",
		"Reserve cobalt #2338E0 strictly for interactive links, active states, and focus rings",
	],
	donts: [
		"Do not put shadows on cards; only floating layers cast one",
		"Do not flood large banners or backgrounds with cobalt #2338E0",
		"Do not put muted metadata text on pressed fills where contrast dips under 4.5:1",
	],
	tokens: {
		scheme: "light",
		colors: {
			background: {
				hex: "#FFFFFF",
				label: "Gallery white",
			},
			card: {
				hex: "#FFFFFF",
				label: "Card",
			},
			muted: {
				hex: "#F5F5F4",
				label: "Quiet fill",
			},
			foreground: {
				hex: "#111111",
				label: "Ink",
			},
			"muted-foreground": {
				hex: "#666663",
				label: "Metadata",
			},
			border: {
				hex: "#ECECEA",
				label: "Hairline",
			},
			input: {
				hex: "#858580",
				label: "Control edge",
			},
			primary: {
				hex: "#111111",
				label: "Ink action",
			},
			"primary-hover": {
				hex: "#353535",
				label: "Ink action, hovered",
			},
			"primary-foreground": {
				hex: "#FFFFFF",
				label: "White on ink",
			},
			"accent-ink": {
				hex: "#2338E0",
				label: "Cobalt",
			},
			"accent-tint": {
				hex: "#ECEEFF",
				label: "Selected fill",
			},
			ring: {
				hex: "#2338E0",
				label: "Focus ring",
			},
			destructive: {
				hex: "#B3261E",
				label: "Error",
			},
		},
		contrastPairs: [
			{
				label: "Ink on paper",
				foreground: "foreground",
				background: "background",
				use: "text",
			},
			{
				label: "Metadata on well",
				foreground: "muted-foreground",
				background: "muted",
				use: "text",
			},
			{
				label: "Paper on ink",
				foreground: "primary-foreground",
				background: "primary",
				use: "text",
			},
			{
				label: "Cobalt on selected fill",
				foreground: "accent-ink",
				background: "accent-tint",
				use: "text",
			},
			{
				label: "Error on paper",
				foreground: "destructive",
				background: "background",
				use: "text",
			},
			{
				label: "Control edge on well",
				foreground: "input",
				background: "muted",
				use: "edge",
			},
		],
		fonts: {
			display: '"Inter", ui-sans-serif, system-ui, -apple-system, sans-serif',
			sans: '"Inter", ui-sans-serif, system-ui, -apple-system, sans-serif',
			mono: '"Geist Mono", ui-monospace, monospace',
		},
		typography: {
			display: {
				label: "Display",
				family: "display",
				sizePx: 58,
				lineHeightPx: 63,
				weight: 600,
				letterSpacingPx: -2.03,
				sample: "See it first",
			},
			heading: {
				label: "Heading",
				family: "display",
				sizePx: 34,
				lineHeightPx: 39,
				weight: 600,
				letterSpacingPx: -0.85,
				sample: "React component libraries",
			},
			body: {
				label: "Body",
				family: "sans",
				sizePx: 16,
				lineHeightPx: 26,
				weight: 400,
				letterSpacingPx: 0,
				sample:
					"Every library has a real picture, its license and what it is not for.",
			},
			mono: {
				label: "Commands and code",
				family: "mono",
				sizePx: 12,
				lineHeightPx: 16,
				weight: 400,
				letterSpacingPx: 0,
				sample: "npx shadcn@latest add button",
			},
		},
		spacingPx: [4, 8, 12, 16, 24, 32, 48, 64],
		radiusPx: {
			panel: 16,
			control: 8,
			field: 8,
			badge: 4,
		},
		elevation: {
			strategy: "tonal",
			panel: null,
			overlay: {
				color: "#121212",
				alpha: 0.22,
				x: 0,
				y: 24,
				blur: 64,
				spread: -16,
			},
		},
		focus: {
			widthPx: 2,
			offsetPx: 2,
		},
		controlHeightPx: 40,
		navigation: {
			pattern: "index-header",
			items: ["Components", "Guidelines", "Skills"],
			note: "A 60px frosted header. The current section is medium-weight ink text, without a rule or a filled pill.",
		},
		motion: [
			{
				name: "state-change",
				durationMs: 120,
				easing: [0.4, 0, 0.2, 1],
				use: "Color and border changes",
			},
			{
				name: "surface-enter",
				durationMs: 180,
				easing: [0.23, 1, 0.32, 1],
				use: "Menus and popovers, from their button",
			},
			{
				name: "move",
				durationMs: 220,
				easing: [0.77, 0, 0.175, 1],
				use: "Sliding filter pill",
			},
			{
				name: "sheet",
				durationMs: 300,
				easing: [0.32, 0.72, 0, 1],
				use: "Phone menu and filter sheet",
			},
		],
	},
};
