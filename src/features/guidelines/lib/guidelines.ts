import type { SitemapEntry } from "@/lib/seo";

import { guidelines as allGuidelines } from "../data";
import type { Guideline } from "../schemas";

export type GuidelineSummary = Pick<
	Guideline,
	"id" | "slug" | "name" | "origin" | "suits" | "tagline" | "checkedOn"
> & { path: string };

function guidelinePath(slug: string): string {
	return `/guidelines/${slug}`;
}

// The raw file at src/routes/guidelines/$slug_.DESIGN[.]md.ts.
export function designMdPath(slug: string): string {
	return `${guidelinePath(slug)}/DESIGN.md`;
}

export function designMdFileName({ slug }: Pick<Guideline, "slug">): string {
	return `${slug}-DESIGN.md`;
}

// For lists and cards. The full guideline comes from `getGuideline`.
export const guidelines: readonly GuidelineSummary[] = allGuidelines.map(
	({ checkedOn, id, name, origin, slug, suits, tagline }) => ({
		id,
		slug,
		name,
		origin,
		suits,
		tagline,
		checkedOn,
		path: guidelinePath(slug),
	})
);

export function getGuideline(slug: string): Guideline | undefined {
	return allGuidelines.find((guideline) => guideline.slug === slug);
}

// The gallery and its guideline pages, for src/routes/sitemap[.]xml.ts.
export function getGuidelineSitemapEntries(): SitemapEntry[] {
	// ISO dates sort as text.
	let latest = "";
	for (const { checkedOn } of guidelines) {
		latest = checkedOn > latest ? checkedOn : latest;
	}
	return [
		{ path: "/guidelines", lastmod: latest },
		...guidelines.map(({ checkedOn, path }) => ({ path, lastmod: checkedOn })),
	];
}
