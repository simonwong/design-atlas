import type { SitemapEntry } from "@/lib/seo";

import type { LibraryKind, PrimitiveBase } from "../constants";
import {
	captures,
	componentLibraries,
	designSkills,
	githubSnapshot,
	inspirationSources,
	shareImages,
} from "../data";
import type {
	Capture,
	CatalogEntry,
	ComponentLibrary,
	DesignSkill,
	EntryType,
	InspirationSource,
	ShareImage,
} from "../schemas";

export const catalogEntries: readonly CatalogEntry[] = [
	...componentLibraries,
	...designSkills,
	...inspirationSources,
];

const entryBySlug = new Map(catalogEntries.map((entry) => [entry.slug, entry]));

const DETAIL_PREFIX = {
	component: "/library",
	skill: "/skills",
	inspiration: "/inspiration",
} as const satisfies Record<EntryType, string>;

export const sections = {
	component: { path: "/components", label: "Components" },
	skill: { path: "/skills", label: "Skills" },
	inspiration: { path: "/inspiration", label: "Inspiration" },
} as const satisfies Record<EntryType, { path: string; label: string }>;

export function entryPath({
	slug,
	type,
}: Pick<CatalogEntry, "slug" | "type">): string {
	return `${DETAIL_PREFIX[type]}/${slug}`;
}

export function getEntry(slug: string): CatalogEntry | undefined {
	return entryBySlug.get(slug);
}

export function getComponentLibrary(
	slug: string
): ComponentLibrary | undefined {
	return componentLibraries.find((entry) => entry.slug === slug);
}

export function getDesignSkill(slug: string): DesignSkill | undefined {
	return designSkills.find((entry) => entry.slug === slug);
}

export function getInspirationSource(
	slug: string
): InspirationSource | undefined {
	return inspirationSources.find((entry) => entry.slug === slug);
}

// Page of the atlas for each library that others are built on. UI SDK, a beta,
// has none.
const BASE_SLUGS = {
	"radix-ui": "radix-primitives",
	"base-ui": "base-ui",
	"react-aria": "react-aria",
	"ui-sdk": undefined,
} as const satisfies Record<PrimitiveBase, string | undefined>;

export function baseLibraryPath(base: PrimitiveBase): string | undefined {
	const slug = BASE_SLUGS[base];
	return slug ? `${DETAIL_PREFIX.component}/${slug}` : undefined;
}

export function librariesBuiltOn(slug: string): ComponentLibrary[] {
	return componentLibraries.filter(({ primitiveBase }) =>
		primitiveBase.some((base) => BASE_SLUGS[base] === slug)
	);
}

export function librariesOfKind(kind: LibraryKind): ComponentLibrary[] {
	return componentLibraries.filter(({ kinds }) => kinds.includes(kind));
}

// Pictures of a library, the one for its card first. Empty for other entries.
export function getCaptures(slug: string): readonly Capture[] {
	return captures[slug] ?? [];
}

// The share image of a skill pack or an inspiration source.
export function getShareImage(slug: string): ShareImage | undefined {
	return shareImages[slug];
}

export interface RepoSnapshot {
	repo: string;
	stars: number;
	pushedAt: string;
	// Day the snapshot was taken.
	fetchedAt: string;
}

// Star count from the build. Undefined for entries without a repository.
export function getRepoSnapshot(entry: CatalogEntry): RepoSnapshot | undefined {
	const repo = "repo" in entry ? entry.repo : undefined;
	const saved = repo ? githubSnapshot.repos[repo] : undefined;
	return repo && saved
		? {
				repo,
				stars: saved.stars,
				pushedAt: saved.pushedAt,
				fetchedAt: githubSnapshot.fetchedAt,
			}
		: undefined;
}

// Most stars first. Counts come from the snapshot, so a live count never moves
// a card. Entries without a repository go last.
export function byPopularity<Entry extends CatalogEntry>(
	entries: readonly Entry[]
): Entry[] {
	const starsOf = (entry: Entry) => getRepoSnapshot(entry)?.stars ?? -1;
	// oxlint-disable-next-line unicorn/no-array-sort -- sorts a copy; toSorted is not in our lib target
	return [...entries].sort((a, b) => starsOf(b) - starsOf(a));
}

// The only repositories the star endpoint asks GitHub about.
export const starredRepos: readonly RepoSnapshot[] = catalogEntries.flatMap(
	(entry) => getRepoSnapshot(entry) ?? []
);

// ISO dates sort as text.
function newest(entries: readonly CatalogEntry[]): string {
	let latest = "";
	for (const { checkedAt } of entries) {
		latest = checkedAt > latest ? checkedAt : latest;
	}
	return latest;
}

// Section indexes and entry pages, for src/routes/sitemap[.]xml.ts.
export function getCatalogSitemapEntries(): SitemapEntry[] {
	return [
		{
			path: sections.component.path,
			lastmod: newest(componentLibraries),
		},
		{ path: sections.skill.path, lastmod: newest(designSkills) },
		{
			path: sections.inspiration.path,
			lastmod: newest(inspirationSources),
		},
		...catalogEntries.map((entry) => ({
			path: entryPath(entry),
			lastmod: entry.checkedAt,
		})),
	];
}
