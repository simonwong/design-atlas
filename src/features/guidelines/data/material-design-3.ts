import type { GuidelineInput } from "../schemas";

// Baseline light scheme, type scale, shape scale and motion tokens as published
// in Google's @material/web token files.
export const materialDesign3: GuidelineInput = {
	id: "G-03",
	slug: "material-design-3",
	name: "Material Design 3",
	origin: "Based on Google's guidelines",
	suits: "Android and web apps that share color roles",
	attributionNote:
		"An independent summary of Google's public Material Design 3 specification, not affiliated with Google LLC.",
	sourceUrl: "https://m3.material.io",
	checkedOn: "2026-12-23",
	tagline:
		"Google's paired color roles, tonal surfaces and pill buttons, in its light violet scheme.",
	summary:
		"Google's Material Design 3 in its default light violet scheme: every color has a matching text color, surfaces get darker instead of casting shadows, and buttons are full pills. Hover, focus and press follow fixed percentages.",
	verdict:
		"A good base when an Android app and a web app must share colors. You still have to create the dark theme and your own brand palette with Google's tools.",
	bestFor: [
		"Android and web products that share color roles",
		"Phone and tablet apps with three to five sections",
		"Teams that want fixed hover, focus and press steps",
	],
	notIdealFor: [
		"Dense desktop tables: few rows fit on a screen",
		"Dark mode or a brand palette straight away",
		"Brands that do not want pill-shaped buttons",
	],
	seoTitle: "Material Design 3 Tokens & DESIGN.md | DesignAtlas",
	seoDescription:
		"Google's Material Design 3 as web tokens: paired color roles, tonal surfaces, type scale, state layers, contrast checks and a DESIGN.md file for coding agents.",
	rationale: {
		colors:
			"Every color is a role with a matching on-color: primary with on-primary, surface with on-surface. The baseline violet scheme is shown; a real product derives all roles from its own source color.",
		typography:
			"Roboto across display, headline, body and label roles. Weight stays regular at large sizes, and hierarchy comes from size. Button labels use Label Large: 14px on a 20px line, weight 500.",
		layout:
			"A 4dp grid with 16dp margins on compact windows and 24dp from medium up. Touch targets are at least 48dp, even when the visible control is 40dp. Text fields are 56dp high.",
		elevation:
			"Tone before shadow. Higher containers take a stronger surface-container color, and shadows are kept for elements that float over others.",
		shapes:
			"A shape scale from 4dp to 28dp, then full. Buttons are full pills, text fields are 4dp, cards are 12dp and dialogs are 28dp.",
		motion:
			"Emphasized easing for expressive changes and standard easing for small ones. Entering elements decelerate and leaving elements accelerate. Google is moving to a spring system; these curves remain valid tokens.",
	},
	dos: [
		"Pair each color role with its on-color",
		"Show hover, focus and press as state layers, 8% on hover, 10% on focus and press",
		"Move selection with a filled indicator as well as color",
	],
	donts: [
		"Do not hard-code tonal values in components",
		"Do not stack shadows where a surface container will do",
		"Do not place two filled buttons side by side",
	],
	tokens: {
		scheme: "light",
		colors: {
			background: {
				hex: "#FEF7FF",
				label: "Surface",
			},
			card: {
				hex: "#F7F2FA",
				label: "Surface container low",
			},
			muted: {
				hex: "#F3EDF7",
				label: "Surface container",
			},
			foreground: {
				hex: "#1D1B20",
				label: "On surface",
			},
			"muted-foreground": {
				hex: "#49454F",
				label: "On surface variant",
			},
			border: {
				hex: "#CAC4D0",
				label: "Outline variant",
			},
			input: {
				hex: "#79747E",
				label: "Outline",
			},
			primary: {
				hex: "#6750A4",
				label: "Primary",
			},
			"primary-hover": {
				hex: "#735EAB",
				label: "Primary, 8% state layer",
			},
			"primary-foreground": {
				hex: "#FFFFFF",
				label: "On primary",
			},
			"accent-ink": {
				hex: "#4F378B",
				label: "On primary container",
			},
			"accent-tint": {
				hex: "#EADDFF",
				label: "Primary container",
			},
			ring: {
				hex: "#6750A4",
				label: "Primary",
			},
			destructive: {
				hex: "#B3261E",
				label: "Error",
			},
		},
		contrastPairs: [
			{
				label: "On surface",
				foreground: "foreground",
				background: "background",
				use: "text",
			},
			{
				label: "On surface variant, container",
				foreground: "muted-foreground",
				background: "muted",
				use: "text",
			},
			{
				label: "On primary",
				foreground: "primary-foreground",
				background: "primary",
				use: "text",
			},
			{
				label: "On primary container",
				foreground: "accent-ink",
				background: "accent-tint",
				use: "text",
			},
			{
				label: "Error on surface",
				foreground: "destructive",
				background: "background",
				use: "text",
			},
			{
				label: "Outline on surface",
				foreground: "input",
				background: "background",
				use: "edge",
			},
		],
		fonts: {
			display: "Roboto, system-ui, sans-serif",
			sans: "Roboto, system-ui, sans-serif",
			mono: '"Roboto Mono", ui-monospace, monospace',
		},
		typography: {
			display: {
				label: "Display Large",
				family: "display",
				sizePx: 57,
				lineHeightPx: 64,
				weight: 400,
				letterSpacingPx: -0.25,
				sample: "Good morning",
			},
			heading: {
				label: "Headline Small",
				family: "display",
				sizePx: 24,
				lineHeightPx: 32,
				weight: 400,
				letterSpacingPx: 0,
				sample: "Pick up where you left off",
			},
			body: {
				label: "Body Large",
				family: "sans",
				sizePx: 16,
				lineHeightPx: 24,
				weight: 400,
				letterSpacingPx: 0.5,
				sample:
					"Photos from this trip are ready to share with the people you travelled with.",
			},
			mono: {
				label: "Label Large, monospaced",
				family: "mono",
				sizePx: 14,
				lineHeightPx: 20,
				weight: 500,
				letterSpacingPx: 0.1,
				sample: "md.sys.color.primary",
			},
		},
		spacingPx: [4, 8, 12, 16, 24, 32, 48, 64],
		radiusPx: {
			panel: 12,
			control: 9999,
			field: 4,
			badge: 8,
		},
		elevation: {
			strategy: "tonal",
			panel: null,
			overlay: {
				color: "#000000",
				alpha: 0.2,
				x: 0,
				y: 4,
				blur: 12,
				spread: 2,
			},
		},
		focus: {
			widthPx: 3,
			offsetPx: 2,
		},
		controlHeightPx: 40,
		fieldHeightPx: 56,
		navigation: {
			pattern: "navigation-bar",
			items: ["Home", "Trips", "Saved", "Profile"],
			note: "Three to five destinations. A pill indicator marks the active one.",
		},
		motion: [
			{
				name: "state-change",
				durationMs: 200,
				easing: [0.2, 0, 0, 1],
				use: "Standard, short 4: chips and switches",
			},
			{
				name: "surface-enter",
				durationMs: 400,
				easing: [0.05, 0.7, 0.1, 1],
				use: "Emphasized decelerate, medium 4: dialogs and sheets",
			},
			{
				name: "surface-exit",
				durationMs: 200,
				easing: [0.3, 0, 0.8, 0.15],
				use: "Emphasized accelerate, short 4: dismissals",
			},
		],
	},
};
