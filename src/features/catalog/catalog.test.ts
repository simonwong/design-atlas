import { existsSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
	captures,
	componentLibraries,
	designSkills,
	githubSnapshot,
	inspirationSources,
	shareImages,
	skillCopy,
	skillFiles,
} from "./data";
import {
	catalogEntries,
	entryPath,
	getCatalogSitemapEntries,
	starredRepos,
} from "./lib/entries";
import { cardFacts, decidingFacts, moreFacts } from "./lib/labels";
import { packSkillCount, packSkillGroups } from "./lib/pack-skills";
import { catalogEntrySchema } from "./schemas";
import type { CatalogEntry } from "./schemas";

// Marketing filler that has no place in an audited catalog.
const BANNED =
	/\b(?:seamless(?:ly)?|unleash|unlock|elevate|empower(?:s|ing)?|revolutioni[sz]e|cutting-edge|game-chang(?:er|ing)|supercharge|delve|effortless(?:ly)?|next-level|world-class|blazing(?:ly)?|robust|leverag(?:e|es|ing)|tapestry|vibrant|stunning|breathtaking|ultimate)\b/iu;

const BOUNDS = {
	tagline: [1, 95],
	summary: [120, 320],
	verdict: [90, 260],
	seoTitle: [25, 60],
	seoDescription: [110, 160],
} as const;

function textOf(entry: CatalogEntry): string {
	return [
		entry.tagline,
		entry.summary,
		entry.verdict,
		entry.seoTitle,
		entry.seoDescription,
		...entry.bestFor,
		...entry.notIdealFor,
	].join("\n");
}

const byName = catalogEntries.map((entry) => [entry.name, entry] as const);

describe("catalog data", () => {
	it("holds 16 libraries, 4 skills and 5 inspiration sources with permanent IDs", () => {
		const ids = catalogEntries.map(({ id, slug }) => `${id} ${slug}`);
		expect(new Set(ids)).toStrictEqual(
			new Set([
				"C-001 shadcn-ui",
				"C-002 react-bits",
				"C-003 animate-ui",
				"C-004 cult-ui",
				"C-005 beui",
				"C-006 obsidian-ui",
				"C-007 boardui",
				"C-008 bencho",
				"C-009 transitions-dev",
				"C-010 base-ui",
				"C-011 heroui",
				"C-012 ant-design",
				"C-013 rare-ui",
				"C-014 radix-primitives",
				"C-015 react-aria",
				"C-016 gelatin-ui",
				"S-001 ui-ux-pro-max",
				"S-002 emilkowalski-skills",
				"S-003 taste-skill",
				"S-004 diagram-design",
				"I-001 mobbin",
				"I-002 awwwards",
				"I-004 inspora",
				"I-005 cta-gallery",
				"I-006 cue-sounds",
			])
		);
	});

	it("uses each ID, slug and path once", () => {
		for (const key of ["id", "slug"] as const) {
			const values = catalogEntries.map((entry) => entry[key]);
			expect(new Set(values).size).toBe(values.length);
		}
		expect(new Set(catalogEntries.map(entryPath)).size).toBe(
			catalogEntries.length
		);
	});

	it.each(byName)(
		"%s fits the schema and its length limits",
		(_name, entry) => {
			expect(catalogEntrySchema.safeParse(entry).success).toBeTruthy();
			const lengths = Object.entries(BOUNDS).map(([key, [min, max]]) => {
				const { length } = entry[key as keyof typeof BOUNDS];
				return { key, ok: length >= min && length <= max };
			});
			expect(lengths.filter(({ ok }) => !ok)).toStrictEqual([]);
		}
	);

	it.each(byName)("%s uses no marketing filler", (_name, entry) => {
		expect(textOf(entry)).not.toMatch(BANNED);
	});

	it("shows internal IDs in no text a visitor reads", () => {
		const shown = catalogEntries.flatMap((entry) => [
			textOf(entry),
			...cardFacts(entry),
			...[...decidingFacts(entry), ...moreFacts(entry)].flatMap(
				({ label, note = "", value }) => [label, value, note]
			),
		]);
		expect(
			shown.filter((text) => /\b[CSIG]-\d{2,3}\b/u.test(text))
		).toStrictEqual([]);
	});

	it("rejects an ID of another section", () => {
		expect(
			catalogEntrySchema.safeParse({ ...componentLibraries[0], id: "S-001" })
				.success
		).toBeFalsy();
	});
});

describe("licenses", () => {
	it("gives restricted licenses a short label", () => {
		const restricted = componentLibraries
			.filter(({ license }) =>
				["commons-clause", "source-available"].includes(license.kind)
			)
			.map(({ license, slug }) => [slug, license.label]);
		expect(restricted).toStrictEqual([
			["gelatin-ui", "MIT + Commons Clause"],
			["rare-ui", "MIT + Commons Clause + Attribution"],
			["transitions-dev", "Source-available"],
			["animate-ui", "MIT + Commons Clause"],
			["react-bits", "MIT + Commons Clause"],
		]);
	});

	// GitHub detects standard licenses. Custom terms come back as NOASSERTION.
	it.each(
		catalogEntries.flatMap((entry) =>
			"license" in entry && entry.repo
				? [[entry.name, entry.license, entry.repo] as const]
				: []
		)
	)("%s agrees with the license GitHub detected", (_name, license, repo) => {
		const detected = githubSnapshot.repos[repo]?.license;
		const expected = {
			mit: ["MIT", "NOASSERTION"],
			"apache-2.0": ["Apache-2.0"],
			"commons-clause": ["NOASSERTION"],
			"source-available": ["NOASSERTION"],
		}[license.kind];
		expect(expected).toContain(detected);
	});

	it("explains what every restricted license forbids", () => {
		const unexplained = componentLibraries.filter(
			({ license }) =>
				["commons-clause", "source-available"].includes(license.kind) &&
				!license.note
		);
		expect(unexplained).toStrictEqual([]);
	});
});

describe("facts and helpers", () => {
	it("gives entries of one type the same deciding facts, so they line up", () => {
		for (const type of ["component", "skill", "inspiration"] as const) {
			const labels = catalogEntries
				.filter((entry) => entry.type === type)
				.map((entry) =>
					decidingFacts(entry)
						.map(({ label }) => label)
						.join(",")
				);
			expect(new Set(labels).size).toBe(1);
		}
	});

	it.each(byName)("%s states no fact twice", (_name, entry) => {
		const labels = [...decidingFacts(entry), ...moreFacts(entry)]
			.map(({ label }) => label)
			// A set of components and what a library is made of differ.
			.filter((label) => label !== "Includes");
		expect(new Set(labels).size).toBe(labels.length);
	});

	it("links the way each library is delivered, styled and built to its source", () => {
		const unsourced = componentLibraries.flatMap((entry) =>
			decidingFacts(entry)
				.filter(({ label, sourceUrl }) => label !== "Price" && !sourceUrl)
				.map(({ label }) => `${entry.slug}: ${label}`)
		);
		expect(unsourced).toStrictEqual([]);
	});

	it("has a star snapshot for every repository", () => {
		const withRepo = catalogEntries.filter(
			(entry) => "repo" in entry && entry.repo
		);
		expect(starredRepos).toHaveLength(withRepo.length);
		expect(starredRepos.every(({ stars }) => stars > 0)).toBeTruthy();
	});

	it("lists 3 indexes and 25 entry pages for the sitemap", () => {
		const entries = getCatalogSitemapEntries();
		expect(entries).toHaveLength(28);
		expect(
			entries.every(({ lastmod }) => /^2026-\d{2}-\d{2}$/u.test(lastmod ?? ""))
		).toBeTruthy();
		expect(entries.map((entry) => entry.path)).toStrictEqual(
			expect.arrayContaining([
				"/components",
				"/skills",
				"/inspiration",
				"/library/shadcn-ui",
				"/skills/taste-skill",
				"/inspiration/mobbin",
			])
		);
	});
});

describe("pictures", () => {
	const all = Object.entries(captures).flatMap(([slug, list]) =>
		list.map((capture) => ({ ...capture, slug }))
	);

	it("gives every library a capture and every other entry a share image", () => {
		expect(new Set(Object.keys(captures))).toStrictEqual(
			new Set(componentLibraries.map(({ slug }) => slug))
		);
		expect(
			Object.values(captures).every(({ length }) => length > 0)
		).toBeTruthy();
		expect(new Set(Object.keys(shareImages))).toStrictEqual(
			new Set([...designSkills, ...inspirationSources].map(({ slug }) => slug))
		);
	});

	it("has every file it lists", () => {
		const files = all.flatMap(({ clip, name, slug }) =>
			[name, `${name}-dark`].flatMap((file) => [
				...[160, 720, 1440].map(
					(width) => `captures/${slug}/${file}-${width}.webp`
				),
				...(clip ? [`captures/${slug}/${file}.mp4`] : []),
			])
		);
		const shared = Object.keys(shareImages).flatMap((slug) =>
			[160, 640, 1200].map((width) => `share/${slug}-${width}.webp`)
		);
		const missing = [...files, ...shared].filter(
			(file) => !existsSync(path.join(process.cwd(), "public", file))
		);
		expect(missing).toStrictEqual([]);
	});
});

describe("skill packs", () => {
	it("describes every skill from the version it links to", () => {
		const stale = Object.entries(skillFiles).flatMap(([repo, { skills }]) =>
			skills
				.filter(
					({ blob, path: file }) => skillCopy[`${repo}/${file}`]?.blob !== blob
				)
				.map(({ name }) => `${repo}: ${name}`)
		);
		expect(stale).toStrictEqual([]);
	});

	it.each(designSkills.map((entry) => [entry.name, entry] as const))(
		"%s lists each skill once",
		(_name, entry) => {
			const names = packSkillGroups(entry).flatMap(({ skills }) =>
				skills.map(({ name }) => name)
			);
			expect(names).toHaveLength(packSkillCount(entry));
			expect(new Set(names).size).toBe(names.length);
		}
	);
});
