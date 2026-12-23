import { contrastRatio, formatRatio, hexToRgb } from "@/lib/contrast";

import { colorRoles, typeSteps } from "../constants";
import type { TypeStep } from "../constants";
import type { DesignGuidelineTokens, Guideline, ShadowToken } from "../schemas";
import { BASE_UNIT_PX, cssVariables, easingToCss, shadowToCss } from "./tokens";

// Pure text generators: the same guideline always gives the same output.

function round(value: number, digits = 4): number {
	return Number(value.toFixed(digits));
}

function lineHeightRatio(style: DesignGuidelineTokens["typography"][TypeStep]) {
	return round(style.lineHeightPx / style.sizePx, 3);
}

export function toCssVariables(guideline: Guideline): string {
	const lines = cssVariables(guideline.tokens).map(
		([name, value]) => `  ${name}: ${value};`
	);
	return [
		`/* ${guideline.name}, ${guideline.id} on DesignAtlas.dev`,
		`   ${guideline.attributionNote} */`,
		":root {",
		`  color-scheme: ${guideline.tokens.scheme};`,
		...lines,
		"}",
		"",
	].join("\n");
}

// Self-contained: literal values, no CSS variables export needed. Utilities it
// creates: bg-card, text-display, rounded-control, shadow-overlay,
// ease-state-change, duration-state-change.
export function toTailwindTheme(guideline: Guideline): string {
	const { colors, elevation, fonts, motion, radiusPx, typography } =
		guideline.tokens;
	const lines = [
		...colorRoles.map((role) => `--color-${role}: ${colors[role].hex};`),
		"",
		`--font-display: ${fonts.display};`,
		`--font-sans: ${fonts.sans};`,
		`--font-mono: ${fonts.mono};`,
		"",
		...typeSteps.flatMap((step) => {
			const style = typography[step];
			return [
				`--text-${step}: ${style.sizePx}px;`,
				`--text-${step}--line-height: ${style.lineHeightPx}px;`,
				`--text-${step}--letter-spacing: ${style.letterSpacingPx}px;`,
				`--text-${step}--font-weight: ${style.weight};`,
			];
		}),
		"",
		`--spacing: ${BASE_UNIT_PX}px;`,
		"",
		`--radius-panel: ${radiusPx.panel}px;`,
		`--radius-control: ${radiusPx.control}px;`,
		`--radius-field: ${radiusPx.field}px;`,
		`--radius-badge: ${radiusPx.badge}px;`,
		"",
		`--shadow-panel: ${shadowToCss(elevation.panel)};`,
		`--shadow-overlay: ${shadowToCss(elevation.overlay)};`,
		"",
		...motion.flatMap(({ durationMs, easing, name }) => [
			`--ease-${name}: ${easingToCss(easing)};`,
			`--transition-duration-${name}: ${durationMs}ms;`,
		]),
	];
	return [
		`/* ${guideline.name}, ${guideline.id} on DesignAtlas.dev */`,
		"@theme inline {",
		...lines.map((line) => (line ? `  ${line}` : "")),
		"}",
		"",
	].join("\n");
}

function dtcgColor(hex: string, alpha = 1) {
	return {
		colorSpace: "srgb",
		components: hexToRgb(hex).map((channel) => round(channel)),
		...(alpha < 1 ? { alpha } : {}),
		hex: hex.toLowerCase(),
	};
}

function dtcgDimension(value: number) {
	return { value, unit: "px" };
}

function dtcgShadow({ alpha, blur, color, spread, x, y }: ShadowToken) {
	return {
		$type: "shadow",
		$value: {
			color: dtcgColor(color, alpha),
			offsetX: dtcgDimension(x),
			offsetY: dtcgDimension(y),
			blur: dtcgDimension(blur),
			spread: dtcgDimension(spread),
		},
	};
}

function dtcgFontFamily(stack: string): string[] {
	return stack.split(",").map((name) => name.trim().replaceAll('"', ""));
}

// Design Tokens Community Group format, 2025.10.
export function toDtcgJson(guideline: Guideline): string {
	const { colors, elevation, fonts, motion, radiusPx, spacingPx, typography } =
		guideline.tokens;
	const shadows = Object.entries({
		panel: elevation.panel,
		overlay: elevation.overlay,
	}).flatMap(([name, shadow]) =>
		shadow ? [[name, dtcgShadow(shadow)] as const] : []
	);

	const document = {
		$description: `${guideline.name} (${guideline.id}). ${guideline.attributionNote}`,
		color: {
			$type: "color",
			...Object.fromEntries(
				colorRoles.map((role) => [
					role,
					{
						$value: dtcgColor(colors[role].hex),
						$description: colors[role].label,
					},
				])
			),
		},
		font: {
			$type: "fontFamily",
			display: { $value: dtcgFontFamily(fonts.display) },
			sans: { $value: dtcgFontFamily(fonts.sans) },
			mono: { $value: dtcgFontFamily(fonts.mono) },
		},
		text: {
			$type: "typography",
			...Object.fromEntries(
				typeSteps.map((step) => {
					const style = typography[step];
					return [
						step,
						{
							$value: {
								fontFamily: `{font.${style.family}}`,
								fontSize: dtcgDimension(style.sizePx),
								fontWeight: style.weight,
								letterSpacing: dtcgDimension(style.letterSpacingPx),
								lineHeight: lineHeightRatio(style),
							},
							$description: style.label,
						},
					];
				})
			),
		},
		space: {
			$type: "dimension",
			...Object.fromEntries(
				spacingPx.map((px) => [
					`${px / BASE_UNIT_PX}`,
					{ $value: dtcgDimension(px) },
				])
			),
		},
		radius: {
			$type: "dimension",
			...Object.fromEntries(
				Object.entries(radiusPx).map(([name, px]) => [
					name,
					{ $value: dtcgDimension(px) },
				])
			),
		},
		...(shadows.length > 0 ? { shadow: Object.fromEntries(shadows) } : {}),
		duration: {
			$type: "duration",
			...Object.fromEntries(
				motion.map(({ durationMs, name, use }) => [
					name,
					{ $value: { value: durationMs, unit: "ms" }, $description: use },
				])
			),
		},
		easing: {
			$type: "cubicBezier",
			...Object.fromEntries(
				motion.map(({ easing, name }) => [name, { $value: easing }])
			),
		},
	};
	return `${JSON.stringify(document, null, 2)}\n`;
}

// YAML double-quoted scalar; JSON strings are valid YAML.
const yaml = JSON.stringify;

function designMdFrontMatter({ name, tagline, tokens }: Guideline): string[] {
	const { colors, fonts, motion, radiusPx, spacingPx, typography } = tokens;
	return [
		"---",
		"version: alpha",
		`name: ${yaml(name)}`,
		`description: ${yaml(tagline)}`,
		"colors:",
		...colorRoles.map((role) => `  ${role}: ${yaml(colors[role].hex)}`),
		"typography:",
		...typeSteps.flatMap((step) => {
			const style = typography[step];
			return [
				`  ${step}:`,
				`    fontFamily: ${yaml(fonts[style.family])}`,
				`    fontSize: ${style.sizePx}px`,
				`    fontWeight: ${style.weight}`,
				`    lineHeight: ${lineHeightRatio(style)}`,
				`    letterSpacing: ${style.letterSpacingPx}px`,
				...(style.widthPercent
					? [`    fontVariation: ${yaml(`"wdth" ${style.widthPercent}`)}`]
					: []),
			];
		}),
		"rounded:",
		...Object.entries(radiusPx).map(([key, px]) => `  ${key}: ${px}px`),
		"spacing:",
		...spacingPx.map((px) => `  space-${px / BASE_UNIT_PX}: ${px}px`),
		"motion:",
		...motion.flatMap(({ durationMs, easing, name: motionName }) => [
			`  ${motionName}:`,
			`    duration: ${durationMs}ms`,
			"    delay: 0ms",
			`    timingFunction: ${easingToCss(easing)}`,
		]),
		"components:",
		"  button-primary:",
		'    backgroundColor: "{colors.primary}"',
		'    textColor: "{colors.primary-foreground}"',
		'    typography: "{typography.body}"',
		'    rounded: "{rounded.control}"',
		`    height: ${tokens.controlHeightPx}px`,
		"  button-primary-hover:",
		'    backgroundColor: "{colors.primary-hover}"',
		"  selected-item:",
		'    backgroundColor: "{colors.accent-tint}"',
		'    textColor: "{colors.accent-ink}"',
		'    rounded: "{rounded.badge}"',
		"  text-field:",
		'    backgroundColor: "{colors.card}"',
		'    textColor: "{colors.foreground}"',
		'    rounded: "{rounded.field}"',
		`    height: ${tokens.fieldHeightPx ?? tokens.controlHeightPx}px`,
		"  button-disabled:",
		'    backgroundColor: "{colors.muted}"',
		'    textColor: "{colors.muted-foreground}"',
		'    rounded: "{rounded.control}"',
		"  text-field-edge:",
		'    backgroundColor: "{colors.input}"',
		"    width: 1px",
		"  field-error:",
		'    textColor: "{colors.destructive}"',
		"  divider:",
		'    backgroundColor: "{colors.border}"',
		"    height: 1px",
		"  focus-ring:",
		'    backgroundColor: "{colors.ring}"',
		`    width: ${tokens.focus.widthPx}px`,
		"---",
	];
}

function bullets(items: readonly string[]): string[] {
	return items.map((item) => `- ${item}`);
}

// Google's DESIGN.md format: YAML tokens, then prose in the spec's order.
export function toDesignMd(guideline: Guideline): string {
	const { name, rationale, tokens } = guideline;
	const { colors, contrastPairs, elevation, focus, motion, radiusPx } = tokens;
	const body = [
		`# ${name}`,
		"",
		`> ${guideline.attributionNote}`,
		"",
		"## Overview",
		"",
		guideline.summary,
		"",
		"Best for:",
		"",
		...bullets(guideline.bestFor),
		"",
		"Not for:",
		"",
		...bullets(guideline.notIdealFor),
		"",
		"## Colors",
		"",
		rationale.colors,
		"",
		...colorRoles.map(
			(role) => `- **${role} (${colors[role].hex}):** ${colors[role].label}`
		),
		"",
		"Measured contrast:",
		"",
		"| Pair | Foreground | Background | Ratio |",
		"| --- | --- | --- | --- |",
		...contrastPairs.map(({ background, foreground, label }) => {
			const ratio = contrastRatio(
				colors[foreground].hex,
				colors[background].hex
			);
			return `| ${label} | ${foreground} | ${background} | ${formatRatio(ratio)} |`;
		}),
		"",
		"## Typography",
		"",
		rationale.typography,
		"",
		...typeSteps.map((step) => {
			const style = tokens.typography[step];
			return `- **${step} (${style.label}):** ${style.sizePx}/${style.lineHeightPx}px, weight ${style.weight}, tracking ${style.letterSpacingPx}px`;
		}),
		"",
		"## Layout",
		"",
		rationale.layout,
		"",
		`Spacing scale: ${tokens.spacingPx.map((px) => `${px}px`).join(", ")}.`,
		"",
		"## Elevation & Depth",
		"",
		rationale.elevation,
		"",
		`- **Panel shadow:** ${shadowToCss(elevation.panel)}`,
		`- **Overlay shadow:** ${shadowToCss(elevation.overlay)}`,
		"",
		"## Shapes",
		"",
		rationale.shapes,
		"",
		...Object.entries(radiusPx).map(([key, px]) => `- **${key}:** ${px}px`),
		"",
		"## Motion & Micro-interaction",
		"",
		rationale.motion,
		"",
		...motion.map(
			(token) =>
				`- **${token.name}:** ${token.durationMs}ms, ${easingToCss(token.easing)}. ${token.use}.`
		),
		"",
		"Honor `prefers-reduced-motion`: jump to the final state.",
		"",
		"## Components",
		"",
		`- **Buttons:** ${tokens.controlHeightPx}px high, control radius. One primary button per view. Hover uses primary-hover, and a disabled button uses muted fill with muted-foreground text.`,
		`- **Focus:** a ${focus.widthPx}px ring in the ring color, offset ${focus.offsetPx}px, on :focus-visible.`,
		"- **Fields:** a visible label above, input-colored edge, and an error message in destructive next to the field.",
		`- **Navigation:** ${tokens.navigation.note}`,
		"",
		"## Do's and Don'ts",
		"",
		...bullets(guideline.dos),
		...bullets(guideline.donts),
		"",
	];
	return [...designMdFrontMatter(guideline), "", ...body].join("\n");
}

export const guidelineExports = [
	{
		id: "design-md",
		label: "DESIGN.md",
		hint: "Put it in the root of your repository, where coding agents look for it.",
		generate: toDesignMd,
	},
	{
		id: "css",
		label: "CSS Variables",
		hint: "Plain custom properties, named like shadcn/ui roles.",
		generate: toCssVariables,
	},
	{
		id: "tailwind",
		label: "Tailwind v4",
		hint: "Paste after the Tailwind import. It works on its own.",
		generate: toTailwindTheme,
	},
	{
		id: "dtcg",
		label: "DTCG JSON",
		hint: "Design Tokens Community Group format, for token tools.",
		generate: toDtcgJson,
	},
] as const;
