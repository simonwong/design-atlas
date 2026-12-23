import { describe, expect, it } from "vitest";

import { catalogEntries, entryPath } from "@/features/catalog";
import { designMdPath, guidelines } from "@/features/guidelines";
import { absoluteUrl } from "@/lib/seo";

import { llmsTxt } from "./llms-txt";

describe(llmsTxt, () => {
	const text = llmsTxt();

	it("starts with one title and a summary", () => {
		expect(text).toMatch(/^# DesignAtlas\.dev\n\n> .+\n/u);
		expect(text.match(/^# /gmu)).toHaveLength(1);
	});

	it("links every page of the atlas and every raw DESIGN.md once", () => {
		const paths = [
			"/components",
			"/guidelines",
			"/skills",
			"/inspiration",
			...catalogEntries.map(entryPath),
			...guidelines.map(({ slug }) => designMdPath(slug)),
		];
		const linked = [...text.matchAll(/^- \[[^\]]+\]\((?<url>[^)]+)\): \S/gmu)];
		expect(linked).toHaveLength(paths.length);
		expect(new Set(linked.map(({ groups }) => groups?.url))).toStrictEqual(
			new Set(paths.map(absoluteUrl))
		);
	});
});
