// WCAG 2.x contrast math on `#rrggbb` colors.
const HEX = /^#(?<r>[0-9a-f]{2})(?<g>[0-9a-f]{2})(?<b>[0-9a-f]{2})$/iu;

export type Rgb = readonly [red: number, green: number, blue: number];

function channel(value = "0"): number {
	return Number.parseInt(value, 16) / 255;
}

// Channels from 0 to 1.
export function hexToRgb(hex: string): Rgb {
	const groups = HEX.exec(hex)?.groups;
	if (!groups) {
		throw new Error(`Expected a #rrggbb color, got ${hex}`);
	}
	return [channel(groups.r), channel(groups.g), channel(groups.b)];
}

function linearize(value: number): number {
	return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string): number {
	const [red, green, blue] = hexToRgb(hex);
	return (
		0.2126 * linearize(red) +
		0.7152 * linearize(green) +
		0.0722 * linearize(blue)
	);
}

export function contrastRatio(a: string, b: string): number {
	const first = relativeLuminance(a);
	const second = relativeLuminance(b);
	return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

export type ContrastLevel = "AAA" | "AA" | "AA large" | "Fail";

// The level the pair reaches as text. "AA large" (3:1) is also the minimum for
// control edges and icons.
export function contrastLevel(ratio: number): ContrastLevel {
	if (ratio >= 7) {
		return "AAA";
	}
	if (ratio >= 4.5) {
		return "AA";
	}
	return ratio >= 3 ? "AA large" : "Fail";
}

// Rounds down, so a badge never shows a ratio the pair does not reach.
export function formatRatio(ratio: number): string {
	return `${(Math.floor(ratio * 100) / 100).toFixed(2)}:1`;
}
