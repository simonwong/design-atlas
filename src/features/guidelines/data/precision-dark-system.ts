import type { GuidelineInput } from "../schemas";

// Original values. Nothing here is copied from Linear's product.
export const precisionDarkSystem: GuidelineInput = {
	id: "G-04",
	slug: "precision-dark-system",
	name: "Precision Dark",
	origin: "Our own style",
	suits: "Dense desktop tools used all day",
	attributionNote:
		"A dark style by DesignAtlas, inspired by the craft of Linear. No values are copied from it, and it is not affiliated with Linear Orbit, Inc.",
	checkedOn: "2026-12-23",
	tagline:
		"Near-black panels, thin lines and 32px rows for tools that people use all day.",
	summary:
		"A dark style for issue trackers, logs and admin tools. Three near-black surfaces are separated by 1px lines instead of shadows, rows are 32px high, and shortcuts sit beside each action. It fits about twice as many table rows as the other four.",
	verdict:
		"Pick it when people scan long lists on a desktop all day. It has no phone layout and only one status color, so monitoring screens need more colors added.",
	bestFor: [
		"Desktop issue trackers, logs and admin tools",
		"Apps used by keyboard, with shortcuts in view",
		"Dark screens divided by lines instead of shadows",
	],
	notIdealFor: [
		"Phone-first products: controls are 32px high",
		"Forms on iPhone: 14px inputs make Safari zoom in",
		"Products that need a light theme or status colors",
	],
	seoTitle: "Precision Dark UI Style & DESIGN.md | DesignAtlas",
	seoDescription:
		"A dark UI style for dense desktop tools: near-black surfaces, 1px lines, 32px rows, keyboard hints, contrast checks and a DESIGN.md file for coding agents.",
	rationale: {
		colors:
			"Three near-black surfaces, one periwinkle accent and text that never drops under 4.5:1. The accent marks the selected row and the primary action, and nothing else.",
		typography:
			"A tight grotesque at 13 to 14px for lists and a monospace with tabular numerals for issue keys and timings. Large sizes are rare and tightly tracked.",
		layout:
			"A 4px base and 32px rows. Dense lists run edge to edge, and panels align to a shared column so the eye travels straight down.",
		elevation:
			"Each layer is one step lighter and edged with a 1px hairline. Only layers that float, such as menus and dialogs, cast a shadow.",
		shapes: "Small radii: 10px panels, 6px controls and 4px badges.",
		motion:
			"Fast enough to vanish under repeated use. Keyboard actions do not animate at all.",
	},
	dos: [
		"Give every frequent action a shortcut, and show it beside the action",
		"Check muted text against the lightest surface it sits on",
		"Use tabular numerals in every list column",
	],
	donts: [
		"Do not separate layers with drop shadows alone",
		"Do not use the accent for decoration",
		"Do not animate actions a person repeats all day",
	],
	tokens: {
		scheme: "dark",
		colors: {
			background: {
				hex: "#0B0C0F",
				label: "Canvas",
			},
			card: {
				hex: "#111216",
				label: "Panel",
			},
			muted: {
				hex: "#1A1B20",
				label: "Raised row",
			},
			foreground: {
				hex: "#F4F5F7",
				label: "Text",
			},
			"muted-foreground": {
				hex: "#9196A1",
				label: "Secondary text",
			},
			border: {
				hex: "#25272E",
				label: "Hairline",
			},
			input: {
				hex: "#6A6E7A",
				label: "Control edge",
			},
			primary: {
				hex: "#8B93FF",
				label: "Accent",
			},
			"primary-hover": {
				hex: "#A3A9FF",
				label: "Accent, hovered",
			},
			"primary-foreground": {
				hex: "#0B0C0F",
				label: "Text on accent",
			},
			"accent-ink": {
				hex: "#A9AFFF",
				label: "Selected text",
			},
			"accent-tint": {
				hex: "#1F2140",
				label: "Selected fill",
			},
			ring: {
				hex: "#8B93FF",
				label: "Focus ring",
			},
			destructive: {
				hex: "#FF7A7A",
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
				label: "Secondary text on raised row",
				foreground: "muted-foreground",
				background: "muted",
				use: "text",
			},
			{
				label: "Text on accent",
				foreground: "primary-foreground",
				background: "primary",
				use: "text",
			},
			{
				label: "Selected text on selected fill",
				foreground: "accent-ink",
				background: "accent-tint",
				use: "text",
			},
			{
				label: "Error on panel",
				foreground: "destructive",
				background: "card",
				use: "text",
			},
			{
				label: "Control edge on panel",
				foreground: "input",
				background: "card",
				use: "edge",
			},
		],
		fonts: {
			display: "Inter, system-ui, sans-serif",
			sans: "Inter, system-ui, sans-serif",
			mono: '"Geist Mono", ui-monospace, monospace',
		},
		typography: {
			display: {
				label: "Display",
				family: "display",
				sizePx: 40,
				lineHeightPx: 44,
				weight: 600,
				letterSpacingPx: -1.2,
				sample: "Cycle 42",
			},
			heading: {
				label: "Heading",
				family: "display",
				sizePx: 20,
				lineHeightPx: 26,
				weight: 600,
				letterSpacingPx: -0.3,
				sample: "Assigned to you",
			},
			body: {
				label: "Body",
				family: "sans",
				sizePx: 14,
				lineHeightPx: 21,
				weight: 400,
				letterSpacingPx: -0.08,
				sample:
					"The importer drops empty rows. Keep them, and report the count at the end.",
			},
			mono: {
				label: "Issue key",
				family: "mono",
				sizePx: 12,
				lineHeightPx: 16,
				weight: 400,
				letterSpacingPx: 0,
				sample: "ATL-318  2d  P1",
			},
		},
		spacingPx: [4, 8, 12, 16, 24, 32, 48, 64],
		radiusPx: {
			panel: 10,
			control: 6,
			field: 6,
			badge: 4,
		},
		elevation: {
			strategy: "hairline",
			panel: null,
			overlay: {
				color: "#000000",
				alpha: 0.6,
				x: 0,
				y: 16,
				blur: 48,
				spread: -8,
			},
		},
		focus: {
			widthPx: 2,
			offsetPx: 2,
		},
		controlHeightPx: 32,
		navigation: {
			pattern: "command-list",
			items: ["Inbox", "My issues", "Projects", "Views"],
			note: "The list and the command menu reach the same places. Shortcuts sit beside each name.",
		},
		motion: [
			{
				name: "state-change",
				durationMs: 100,
				easing: [0.25, 0.46, 0.45, 0.94],
				use: "Row and button hover",
			},
			{
				name: "surface-enter",
				durationMs: 160,
				easing: [0.16, 1, 0.3, 1],
				use: "Command menu opened by pointer",
			},
		],
	},
};
