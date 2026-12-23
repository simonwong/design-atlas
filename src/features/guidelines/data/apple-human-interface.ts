import type { GuidelineInput } from "../schemas";

// Colors are the iOS light system palette, mostly in its increased-contrast
// variant, published in the HIG color tables: the default system blue (#0088FF) reaches
// only 3.52:1 under white text. Type sizes are the default (Large) Dynamic Type
// steps with the SF Pro tracking from the HIG tables. Radii and motion are our
// web translation; the HIG publishes no web values for them.
export const appleHumanInterface: GuidelineInput = {
	id: "G-01",
	slug: "apple-human-interface",
	name: "Apple Human Interface Guidelines",
	origin: "Based on Apple's guidelines",
	suits: "Phone-first settings and forms",
	attributionNote:
		"An independent summary of Apple's public Human Interface Guidelines, not affiliated with Apple Inc. Corner radii, hover colors and motion are our own additions.",
	sourceUrl: "https://developer.apple.com/design/human-interface-guidelines",
	checkedOn: "2026-12-23",
	tagline:
		"iOS type sizes, 44px controls and system colors, as values you can use on the web.",
	summary:
		"Apple's iOS type scale, light system colors and touch sizes as web tokens. Content sits in rounded white groups on gray, blue marks what you can tap, and every control is at least 44px high. Light colors only.",
	verdict:
		"The quickest way to make a web screen feel at home next to an iPhone app. It wastes space on a desktop, so pick something denser for tables and tools.",
	bestFor: [
		"Web versions of iPhone and iPad apps",
		"Phone-first settings and forms with 44px controls",
		"Light screens that need Apple's system colors",
	],
	notIdealFor: [
		"Mac-style desktop tools, which use smaller controls",
		"Dense tables: few rows fit on a screen",
		"Products that need dark mode",
	],
	seoTitle: "Apple HIG Colors, Type & DESIGN.md | DesignAtlas",
	seoDescription:
		"Apple's Human Interface Guidelines as web tokens: iOS type sizes, 44px touch targets, system colors, contrast checks and a DESIGN.md file for coding agents.",
	rationale: {
		colors:
			"System colors carry meaning, not decoration: blue marks what a person can act on, red marks destruction and errors, and everything else is a neutral label or fill. Blue, red and most grays are the increased-contrast light values, because white text on the default system blue misses 4.5:1. The page background is the default Gray 6.",
		typography:
			"SF Pro at the default Dynamic Type sizes. Hierarchy comes from size and weight in one family, and text must keep working when a person scales it up.",
		layout:
			"A 4px base with 16px margins on compact widths. Give every control a hit region of at least 44 by 44, and keep content inside the safe areas.",
		elevation:
			"Grouped backgrounds separate content first. Translucent material belongs to bars and sheets floating above that content.",
		shapes:
			"Continuous, generous corners. A nested shape uses a smaller radius than its container so the curves stay concentric.",
		motion:
			"Motion follows the gesture and explains where something came from. It is brief, interruptible, and replaced by a fade under reduced motion.",
	},
	dos: [
		"Give every control a hit region of at least 44 by 44 px",
		"Use system type styles and let text scale with the reader's setting",
		"Reserve the tint color for things a person can act on",
	],
	donts: [
		"Do not stack translucent layers over low-contrast content",
		"Do not use color as the only sign of state",
		"Do not hide navigation behind a gesture without a visible alternative",
	],
	tokens: {
		scheme: "light",
		colors: {
			background: {
				hex: "#F2F2F7",
				label: "Grouped background",
			},
			card: {
				hex: "#FFFFFF",
				label: "Secondary grouped background",
			},
			muted: {
				hex: "#EBEBF0",
				label: "System gray 6, increased contrast",
			},
			foreground: {
				hex: "#000000",
				label: "Label",
			},
			"muted-foreground": {
				hex: "#6A6A6E",
				label: "System gray, darkened for fills",
			},
			border: {
				hex: "#D8D8DC",
				label: "System gray 5",
			},
			input: {
				hex: "#8E8E93",
				label: "System gray 2",
			},
			primary: {
				hex: "#1E6EF4",
				label: "System blue",
			},
			"primary-hover": {
				hex: "#175FD6",
				label: "System blue, pressed",
			},
			"primary-foreground": {
				hex: "#FFFFFF",
				label: "Label on tint",
			},
			"accent-ink": {
				hex: "#1A62DB",
				label: "System blue, darkened for tinted fills",
			},
			"accent-tint": {
				hex: "#E3EDFE",
				label: "Tinted fill",
			},
			ring: {
				hex: "#1E6EF4",
				label: "Focus indicator",
			},
			destructive: {
				hex: "#E9152D",
				label: "System red",
			},
		},
		contrastPairs: [
			{
				label: "Label on background",
				foreground: "foreground",
				background: "background",
				use: "text",
			},
			{
				label: "Secondary label on card",
				foreground: "muted-foreground",
				background: "card",
				use: "text",
			},
			{
				label: "Button label on tint",
				foreground: "primary-foreground",
				background: "primary",
				use: "text",
			},
			{
				label: "Link on tinted fill",
				foreground: "accent-ink",
				background: "accent-tint",
				use: "text",
			},
			{
				label: "Error on card",
				foreground: "destructive",
				background: "card",
				use: "text",
			},
			{
				label: "Field edge on card",
				foreground: "input",
				background: "card",
				use: "edge",
			},
		],
		fonts: {
			display:
				'-apple-system, BlinkMacSystemFont, "SF Pro Display", system-ui, sans-serif',
			sans: '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif',
			mono: 'ui-monospace, "SF Mono", Menlo, monospace',
		},
		typography: {
			display: {
				label: "Large Title, emphasized",
				family: "display",
				sizePx: 34,
				lineHeightPx: 41,
				weight: 700,
				letterSpacingPx: 0.4,
				sample: "Today",
			},
			heading: {
				label: "Title 2, emphasized",
				family: "display",
				sizePx: 22,
				lineHeightPx: 28,
				weight: 700,
				letterSpacingPx: -0.26,
				sample: "Recently added",
			},
			body: {
				label: "Body",
				family: "sans",
				sizePx: 17,
				lineHeightPx: 22,
				weight: 400,
				letterSpacingPx: -0.43,
				sample:
					"Swipe left on a message to archive it, or hold to see more actions.",
			},
			mono: {
				label: "Footnote, monospaced",
				family: "mono",
				sizePx: 13,
				lineHeightPx: 18,
				weight: 400,
				letterSpacingPx: 0,
				sample: "09:41  Build 24C101",
			},
		},
		spacingPx: [4, 8, 12, 16, 24, 32, 48, 64],
		radiusPx: {
			panel: 26,
			control: 14,
			field: 10,
			badge: 8,
		},
		elevation: {
			strategy: "shadow",
			panel: null,
			overlay: {
				color: "#000000",
				alpha: 0.16,
				x: 0,
				y: 12,
				blur: 40,
				spread: 0,
			},
		},
		focus: {
			widthPx: 3,
			offsetPx: 2,
		},
		controlHeightPx: 44,
		navigation: {
			pattern: "tab-bar",
			items: ["Library", "For You", "Search"],
			note: "A tab bar floats over the content and stays put. Each tab keeps its own place.",
		},
		motion: [
			{
				name: "state-change",
				durationMs: 200,
				easing: [0.25, 0.1, 0.25, 1],
				use: "Highlights and toggles",
			},
			{
				name: "surface-enter",
				durationMs: 500,
				easing: [0.32, 0.72, 0, 1],
				use: "Sheets and pushed screens",
			},
		],
	},
};
