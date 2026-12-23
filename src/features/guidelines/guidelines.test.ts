import { readFileSync } from "node:fs";
import path from "node:path";

import { compile } from "tailwindcss";
import { describe, expect, it } from "vitest";

import { contrastRatio } from "@/lib/contrast";

import { colorRoles } from "./constants";
import type { ColorRole } from "./constants";
import { guidelines } from "./data";
import {
	guidelineExports,
	toCssVariables,
	toDesignMd,
	toDtcgJson,
	toTailwindTheme,
} from "./lib/exports";
import {
	getGuideline,
	getGuidelineSitemapEntries,
	guidelines as summaries,
} from "./lib/guidelines";
import { panelClass } from "./lib/panel-class";
import { cssVariables, distinctColors, easingToCss } from "./lib/tokens";
import { guidelineSchema } from "./schemas";

const cases = guidelines.map((guideline) => ({ ...guideline, guideline }));

// Pairs every sheet puts text on, whatever the guideline lists itself.
const TEXT_PAIRS = [
	["foreground", "background"],
	["foreground", "card"],
	["muted-foreground", "background"],
	["muted-foreground", "card"],
	["muted-foreground", "muted"],
	["primary-foreground", "primary"],
	["primary-foreground", "primary-hover"],
	["accent-ink", "background"],
	["accent-ink", "accent-tint"],
	["destructive", "card"],
] as const satisfies readonly (readonly [ColorRole, ColorRole])[];

const LENGTHS = [
	{ field: "tagline", min: 1, max: 95 },
	{ field: "summary", min: 120, max: 320 },
	{ field: "verdict", min: 90, max: 260 },
	{ field: "seoTitle", min: 25, max: 60 },
	{ field: "seoDescription", min: 110, max: 160 },
] as const;

function between(text: string, start: string, end: string): string {
	const from = text.indexOf(start) + start.length;
	return text.slice(from, text.indexOf(end, from));
}

const atlas = getGuideline("swiss-editorial-atlas");

function siteCss(): string {
	return readFileSync(path.join(process.cwd(), "src/styles.css"), "utf-8");
}

// Value of a custom property in src/styles.css, with rem as px.
function siteToken(name: string): string {
	const value = between(siteCss(), `\t--${name}: `, ";").trim();
	return value.endsWith("rem") ? `${Number(value.slice(0, -3)) * 16}px` : value;
}

describe("guideline data", () => {
	it("has G-01 to G-05 in order, with unique slugs", () => {
		expect(guidelines.map(({ id }) => id)).toStrictEqual([
			"G-01",
			"G-02",
			"G-03",
			"G-04",
			"G-05",
		]);
		expect(new Set(guidelines.map(({ slug }) => slug)).size).toBe(5);
	});

	it.each(cases)("$id passes the schema and length limits", ({ guideline }) => {
		expect(guidelineSchema.safeParse(guideline).error).toBeUndefined();
		const outOfRange = LENGTHS.filter(
			({ field, max, min }) =>
				guideline[field].length < min || guideline[field].length > max
		);
		expect(outOfRange).toStrictEqual([]);
	});

	it.each(cases)("$id reaches WCAG AA on the pairs in use", ({ tokens }) => {
		const ratio = (foreground: ColorRole, background: ColorRole) =>
			contrastRatio(
				tokens.colors[foreground].hex,
				tokens.colors[background].hex
			);
		const failures = [
			...TEXT_PAIRS.map(([foreground, background]) => ({
				foreground,
				background,
				minimum: 4.5,
			})),
			...tokens.contrastPairs.map(({ background, foreground, use }) => ({
				foreground,
				background,
				minimum: use === "text" ? 4.5 : 3,
			})),
			{ foreground: "input", background: "card", minimum: 3 } as const,
			{ foreground: "ring", background: "background", minimum: 3 } as const,
		].filter(
			({ background, foreground, minimum }) =>
				ratio(foreground, background) < minimum
		);
		expect(failures).toStrictEqual([]);
	});

	it.each(cases)("$id has the motion token its sheet uses", ({ tokens }) => {
		expect(tokens.motion.map(({ name }) => name)).toContain("state-change");
	});

	it("keeps G-05 equal to the site's own tokens", () => {
		const css = siteCss();
		// The site darkens its hover with opacity, so it has no such token.
		const shared = colorRoles.filter((role) => role !== "primary-hover");
		expect(shared.map((role) => atlas?.tokens.colors[role].hex)).toStrictEqual(
			shared.map((role) =>
				between(css, `\t--${role}: `, ";").trim().toUpperCase()
			)
		);
		expect(atlas?.tokens.colors["accent-ink"].hex).toBe("#2338E0");
		expect(atlas?.tokens.fonts.sans).toContain("Inter");
		expect(atlas?.tokens.fonts.mono).toContain("Geist Mono");
	});

	it.each([
		["panel", "radius-2xl"],
		["control", "radius"],
		["field", "radius"],
		["badge", "radius-sm"],
	] as const)("keeps the G-05 %s radius equal to --%s", (key, token) => {
		const documented = `${atlas?.tokens.radiusPx[key]}px`;
		expect(documented).toBe(siteToken(token));
		// The prose repeats the number, so it can go stale on its own.
		expect(atlas?.rationale.shapes).toContain(documented);
	});

	it.each([
		["state-change", "default-transition-timing-function"],
		["surface-enter", "ease-out"],
		["move", "ease-in-out"],
		["sheet", "ease-drawer"],
	])("keeps the G-05 %s curve equal to --%s", (name, token) => {
		const motion = atlas?.tokens.motion.find((item) => item.name === name);
		expect(motion && easingToCss(motion.easing)).toBe(siteToken(token));
		expect(atlas?.rationale.motion).toContain(`${motion?.durationMs}ms`);
	});

	it("keeps the G-05 state change as long as the site's default", () => {
		const motion = atlas?.tokens.motion.find(
			({ name }) => name === "state-change"
		);
		expect(`${motion?.durationMs}ms`).toBe(
			siteToken("default-transition-duration")
		);
	});

	it.each(cases)("$id shows its resting panel against the page", (entry) => {
		const classes = panelClass(entry.tokens).split(" ");
		const { background, card, muted } = entry.tokens.colors;
		const fill = classes.includes("bg-muted") ? muted : card;
		expect(
			classes.includes("border") || fill.hex !== background.hex
		).toBeTruthy();
	});
});

describe("exports", () => {
	it.each(cases)("$id exports are deterministic", ({ guideline }) => {
		for (const { generate } of guidelineExports) {
			expect(generate(guideline)).toBe(generate(structuredClone(guideline)));
		}
	});

	it.each(cases)("$id has a complete :root block", ({ guideline }) => {
		const css = toCssVariables(guideline);
		const style = document.createElement("style");
		style.textContent = css;
		// oxlint-disable-next-line unicorn/prefer-modern-dom-apis -- Workers types hide append(Node)
		document.head.insertAdjacentElement("beforeend", style);
		const rules = [...(style.sheet?.cssRules ?? [])] as CSSStyleRule[];
		style.remove();
		expect(rules.map(({ selectorText }) => selectorText)).toStrictEqual([
			":root",
		]);
		// The parser drops the space after commas.
		const lost = cssVariables(guideline.tokens).filter(
			([name, value]) =>
				rules[0]?.style.getPropertyValue(name).replaceAll(/,\s*/gu, ", ") !==
				value
		);
		expect(lost).toStrictEqual([]);
	});

	it.each(cases)("$id compiles as a Tailwind v4 theme", async (entry) => {
		const { colors, motion, radiusPx, typography } = entry.tokens;
		const theme = toTailwindTheme(entry.guideline);
		expect(theme).toContain("@theme inline {");
		const compiler = await compile(`${theme}@tailwind utilities;`);
		const css = compiler.build([
			"bg-card",
			"text-display",
			"p-4",
			"rounded-control",
			"shadow-overlay",
			"ease-state-change",
			"duration-state-change",
		]);
		const expected = [
			`background-color: ${colors.card.hex}`,
			`font-size: ${typography.display.sizePx}px`,
			`border-radius: ${radiusPx.control}px`,
			"padding: calc(4px * 4)",
			".shadow-overlay",
			"transition-timing-function: cubic-bezier(",
			`transition-duration: ${motion[0]?.durationMs}ms`,
		];
		expect(expected.filter((text) => !css.includes(text))).toStrictEqual([]);
	});

	it.each(cases)("$id is valid DTCG JSON", ({ guideline }) => {
		const { tokens } = guideline;
		const json = JSON.parse(toDtcgJson(guideline));
		expect(
			colorRoles.map((role) => json.color[role].$value.hex.toUpperCase())
		).toStrictEqual(colorRoles.map((role) => tokens.colors[role].hex));
		expect(json.color.background.$value).toMatchObject({
			colorSpace: "srgb",
			components: [expect.any(Number), expect.any(Number), expect.any(Number)],
		});
		expect({
			space: json.space["4"].$value,
			font: json.text.body.$value.fontFamily,
			unit: json.duration["state-change"].$value.unit,
			easing: json.easing["state-change"].$value,
		}).toStrictEqual({
			space: { value: 16, unit: "px" },
			font: "{font.sans}",
			unit: "ms",
			easing: tokens.motion[0]?.easing,
		});
		// Token names may not hold the characters aliases are built from.
		const names = Object.values(json)
			.filter((group) => typeof group === "object" && group !== null)
			.flatMap((group) => Object.keys(group as object))
			.filter((name) => name !== "$type");
		expect(names.filter((name) => /^\$|[{}.]/u.test(name))).toStrictEqual([]);
	});

	it.each(cases)("$id has a complete DESIGN.md", ({ guideline }) => {
		const markdown = toDesignMd(guideline);
		expect(markdown.startsWith("---\nversion: alpha\nname: ")).toBeTruthy();
		const headings = markdown
			.split("\n")
			.filter((line) => line.startsWith("## "));
		expect(headings).toStrictEqual([
			"## Overview",
			"## Colors",
			"## Typography",
			"## Layout",
			"## Elevation & Depth",
			"## Shapes",
			"## Motion & Micro-interaction",
			"## Components",
			"## Do's and Don'ts",
		]);
		const frontMatter = between(markdown, "---\n", "\n---\n");
		for (const role of colorRoles) {
			expect(frontMatter).toContain(
				`  ${role}: "${guideline.tokens.colors[role].hex}"`
			);
		}
		expect(markdown).toContain(guideline.attributionNote);
		expect(markdown).not.toMatch(/undefined|NaN|\[object/u);
	});
});

describe("public helpers", () => {
	it("finds a guideline by slug", () => {
		expect(getGuideline("material-design-3")?.id).toBe("G-03");
		expect(getGuideline("missing")).toBeUndefined();
	});

	it("lists sitemap entries with the date of the last check", () => {
		const [index, ...pages] = getGuidelineSitemapEntries();
		expect(index).toStrictEqual({ path: "/guidelines", lastmod: "2026-12-23" });
		expect(pages).toStrictEqual(
			guidelines.map(({ checkedOn, slug }) => ({
				path: `/guidelines/${slug}`,
				lastmod: checkedOn,
			}))
		);
		expect(summaries.map(({ path: href }) => href)).toStrictEqual(
			pages.map(({ path: href }) => href)
		);
	});
});

describe(distinctColors, () => {
	it.each(cases)(
		"$id keeps its page, primary and text colors without near duplicates",
		({ tokens }) => {
			const strip = distinctColors(tokens);
			expect(strip.length).toBeGreaterThanOrEqual(4);
			expect(new Set(strip).size).toBe(strip.length);
			expect(strip[0]).toBe(tokens.colors.background.hex);
			expect(strip).toContain(tokens.colors.primary.hex);
		}
	);

	it("drops dark surfaces that look the same", () => {
		const dark = getGuideline("precision-dark-system");
		const strip = dark ? distinctColors(dark.tokens) : [];
		expect(strip).toContain("#0B0C0F");
		expect(strip).not.toContain("#111216");
	});
});
