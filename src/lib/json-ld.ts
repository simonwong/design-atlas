import type { JsonLd } from "./seo";
import { absoluteUrl } from "./seo";
import { site } from "./site";

// schema.org builders for `seo({ jsonLd })`. Paths become absolute URLs here.

export interface LinkedItem {
	name: string;
	path: string;
}

const publisher = {
	"@type": "Organization",
	name: site.brandDomain,
	url: absoluteUrl("/"),
};

export function websiteJsonLd(): JsonLd {
	return {
		"@context": "https://schema.org",
		"@type": "WebSite",
		name: site.name,
		alternateName: site.brandDomain,
		url: absoluteUrl("/"),
		description: site.description,
		inLanguage: "en",
		publisher,
	};
}

function itemList(items: readonly LinkedItem[]): JsonLd {
	return {
		"@type": "ItemList",
		numberOfItems: items.length,
		itemListElement: items.map(({ name, path }, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name,
			url: absoluteUrl(path),
		})),
	};
}

export function itemListJsonLd(
	name: string,
	items: readonly LinkedItem[]
): JsonLd {
	return { "@context": "https://schema.org", ...itemList(items), name };
}

export function collectionPageJsonLd({
	description,
	items,
	name,
	path,
}: LinkedItem & {
	description: string;
	items: readonly LinkedItem[];
}): JsonLd {
	return {
		"@context": "https://schema.org",
		"@type": "CollectionPage",
		name,
		description,
		url: absoluteUrl(path),
		isPartOf: { "@type": "WebSite", url: absoluteUrl("/") },
		mainEntity: itemList(items),
	};
}

export function sourceCodeJsonLd({
	dateModified,
	description,
	license,
	name,
	path,
	repositoryUrl,
	runtime,
}: LinkedItem & {
	description: string;
	// Left out for source without a public repository.
	repositoryUrl?: string;
	license: string;
	runtime: string;
	dateModified: string;
}): JsonLd {
	return {
		"@context": "https://schema.org",
		"@type": "SoftwareSourceCode",
		name,
		description,
		url: absoluteUrl(path),
		codeRepository: repositoryUrl,
		license,
		runtimePlatform: runtime,
		dateModified,
	};
}

// A page about something published elsewhere: a gallery or a design system.
export function webPageJsonLd({
	about,
	dateModified,
	description,
	name,
	path,
}: LinkedItem & {
	description: string;
	about: readonly { name: string; url: string }[];
	dateModified: string;
}): JsonLd {
	return {
		"@context": "https://schema.org",
		"@type": "WebPage",
		name,
		description,
		url: absoluteUrl(path),
		dateModified,
		about: about.map((thing) => ({ "@type": "Thing", ...thing })),
		publisher,
	};
}
