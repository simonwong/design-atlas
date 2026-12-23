import { hexToRgb } from "@/lib/contrast";

import { colorRoles, typeSteps } from "../constants";
import type { ColorRole, TypeStep } from "../constants";
import type {
	DesignGuidelineTokens,
	MotionToken,
	ShadowToken,
} from "../schemas";

export const BASE_UNIT_PX = 4;

export type CssVariable = readonly [name: `--${string}`, value: string];

export function easingToCss(easing: MotionToken["easing"]): string {
	return `cubic-bezier(${easing.join(", ")})`;
}

export function shadowToCss(shadow: ShadowToken | null): string {
	if (!shadow) {
		return "none";
	}
	const { alpha, blur, color, spread, x, y } = shadow;
	const alphaHex = Math.round(alpha * 255)
		.toString(16)
		.padStart(2, "0")
		.toUpperCase();
	return `${x}px ${y}px ${blur}px ${spread}px ${color}${alphaHex}`;
}

// The system's variables in reading order. The live sheet sets them on its
// root and the CSS export prints them, so the two cannot drift apart.
export function cssVariables(tokens: DesignGuidelineTokens): CssVariable[] {
	const { colors, elevation, fonts, motion, radiusPx, spacingPx, typography } =
		tokens;
	return [
		...colorRoles.map((role): CssVariable => [`--${role}`, colors[role].hex]),
		["--font-display", fonts.display],
		["--font-sans", fonts.sans],
		["--font-mono", fonts.mono],
		...typeSteps.flatMap((step): CssVariable[] => {
			const style = typography[step];
			return [
				[`--text-${step}`, `${style.sizePx}px`],
				[`--leading-${step}`, `${style.lineHeightPx}px`],
				[`--tracking-${step}`, `${style.letterSpacingPx}px`],
				[`--weight-${step}`, `${style.weight}`],
				[`--stretch-${step}`, `${style.widthPercent ?? 100}%`],
			];
		}),
		...spacingPx.map((px): CssVariable => [
			`--space-${px / BASE_UNIT_PX}`,
			`${px}px`,
		]),
		["--radius-panel", `${radiusPx.panel}px`],
		["--radius-control", `${radiusPx.control}px`],
		["--radius-field", `${radiusPx.field}px`],
		["--radius-badge", `${radiusPx.badge}px`],
		["--shadow-panel", shadowToCss(elevation.panel)],
		["--shadow-overlay", shadowToCss(elevation.overlay)],
		["--focus-width", `${tokens.focus.widthPx}px`],
		["--focus-offset", `${tokens.focus.offsetPx}px`],
		["--control-height", `${tokens.controlHeightPx}px`],
		["--field-height", `${tokens.fieldHeightPx ?? tokens.controlHeightPx}px`],
		...motion.flatMap(({ durationMs, easing, name }): CssVariable[] => [
			[`--duration-${name}`, `${durationMs}ms`],
			[`--ease-${name}`, easingToCss(easing)],
		]),
	];
}

// Inline styles for one type step, read from the variables above.
export function typeStepStyle(tokens: DesignGuidelineTokens, step: TypeStep) {
	return {
		fontFamily: `var(--font-${tokens.typography[step].family})`,
		fontSize: `var(--text-${step})`,
		fontStretch: `var(--stretch-${step})`,
		fontWeight: `var(--weight-${step})`,
		letterSpacing: `var(--tracking-${step})`,
		lineHeight: `var(--leading-${step})`,
	};
}

// How far each role's color must be from the ones before it, in the RGB cube
// whose edge is 1. Closer colors look the same as small swatches, and the shades
// of one saturated hue already do at twice the distance of two grays.
const SWATCH_ROLES: readonly [role: ColorRole, minDistance: number][] = [
	["background", 0],
	["card", 0.1],
	["muted", 0.1],
	["border", 0.1],
	["accent-tint", 0.1],
	["primary", 0.1],
	["accent-ink", 0.2],
	["muted-foreground", 0.1],
	["foreground", 0.1],
];

// The palette for a strip of swatches, without near duplicates.
export function distinctColors({ colors }: DesignGuidelineTokens): string[] {
	const kept: string[] = [];
	for (const [role, minDistance] of SWATCH_ROLES) {
		const { hex } = colors[role];
		const rgb = hexToRgb(hex);
		const isNew = kept.every((other) => {
			const deltas = hexToRgb(other).map(
				(value, index) => value - (rgb[index] ?? 0)
			);
			return Math.hypot(...deltas) >= minDistance;
		});
		if (isNew) {
			kept.push(hex);
		}
	}
	return kept;
}
