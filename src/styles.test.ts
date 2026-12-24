// @vitest-environment node
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { contrastRatio } from "@/lib/contrast";
import { site } from "@/lib/site";

const css = readFileSync("src/styles.css", "utf-8");

function tokensOf(selector: string): Map<string, string> {
	const start = css.indexOf(`\n${selector} {`);
	const block = css.slice(start, css.indexOf("\n}", start));
	return new Map(
		[...block.matchAll(/^\t--(?<name>[\w-]+): (?<hex>#[0-9a-f]{6});/gmu)].map(
			({ groups }) => [groups?.name ?? "", groups?.hex ?? ""]
		)
	);
}

const light = tokensOf(":root");
const dark = tokensOf(".dark");

describe.each([
	["light", light],
	["dark", dark],
] as const)("design tokens, %s theme", (theme, tokens) => {
	function ratio(foreground: string, background: string): number {
		return contrastRatio(
			tokens.get(foreground) ?? "",
			tokens.get(background) ?? ""
		);
	}

	it.each([
		["foreground", "background"],
		["foreground", "well"],
		["ink-2", "background"],
		["ink-2", "muted"],
		["ink-2", "well"],
		["muted-foreground", "background"],
		["muted-foreground", "card"],
		["muted-foreground", "muted"],
		["primary-foreground", "primary"],
		["secondary-foreground", "secondary"],
		["accent-foreground", "accent"],
		["accent-ink", "background"],
		["accent-ink", "muted"],
		["accent-ink", "accent-tint"],
		["foreground", "popover"],
		["foreground", "accent"],
		["muted-foreground", "popover"],
		["accent-ink", "popover"],
		// Text on a selected checkbox, a count and a text selection.
		["background", "accent-ink"],
		["destructive", "background"],
		["destructive-foreground", "destructive"],
	])("%s on %s is readable text (4.5:1)", (foreground, background) => {
		expect(ratio(foreground, background)).toBeGreaterThanOrEqual(4.5);
	});

	it.each([
		["input", "background"],
		["input", "card"],
		["input", "muted"],
		["ring", "background"],
		["ring", "muted"],
		["ring", "popover"],
	])("%s on %s is a visible edge (3:1)", (edge, background) => {
		expect(ratio(edge, background)).toBeGreaterThanOrEqual(3);
	});

	it("uses the page color as the browser theme color", () => {
		expect(tokens.get("background")).toBe(site.themeColors[theme]);
	});
});

describe("themes", () => {
	it("gives every color a value for both", () => {
		expect([...dark.keys()]).toStrictEqual([...light.keys()]);
	});
});
