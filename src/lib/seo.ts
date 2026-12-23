import { site } from "./site";

export type RobotsDirective =
	| "index, follow"
	| "noindex, follow"
	| "noindex, nofollow";

export type JsonLd = Record<string, unknown>;

export interface SeoOptions {
	// Path of the page, e.g. "/compare". Becomes the canonical URL.
	path: string;
	// Page title, omitted for the home page. The site name is appended unless the
	// title already contains it ("Compare" or "Mobbin Review | DesignAtlas").
	title?: string;
	description?: string;
	// Shorthand for `robots: "noindex, follow"`; `robots` wins when both are set.
	noindex?: boolean;
	robots?: RobotsDirective;
	// Preferred URL when this page duplicates another one. Ignored on noindex
	// pages, which always point at themselves: a canonical to another page asks
	// Google to consolidate both URLs, which contradicts noindex.
	canonicalPath?: string;
	ogType?: "website" | "article";
	// schema.org data, emitted as one <script type="application/ld+json">.
	jsonLd?: JsonLd | readonly JsonLd[];
}

export interface SitemapEntry {
	path: string;
	// W3C date or datetime of the last significant change, e.g. "2026-12-23".
	lastmod?: string;
}

// Canonical form of a site path: always on this origin, one leading slash, no
// trailing slash except on "/". Without the leading-slash rewrite, "//evil.com"
// (or "/\\evil.com") would resolve to another host.
export function absoluteUrl(path: string): string {
	const url = new URL(`/${path.replace(/^[/\\]+/u, "")}`, site.url);
	url.pathname = url.pathname.replace(/\/+$/u, "");
	return url.href;
}

function pageTitle(title: string | undefined): string {
	if (!title) {
		return site.title;
	}
	return title.includes(site.name) ? title : `${title} — ${site.name}`;
}

// JSON.stringify leaves `<` as is, so a string value holding "</script>" would
// end the tag early. The \u003c escape parses back to the same value.
function serializeJsonLd(jsonLd: NonNullable<SeoOptions["jsonLd"]>): string {
	return JSON.stringify(jsonLd).replaceAll("<", String.raw`\u003c`);
}

// Route `head` for one page: title, description, robots, canonical, Open Graph,
// Twitter card and JSON-LD. Child routes override the root meta tag by tag.
//   head: () => seo({ path: "/compare", title: "Compare" })
//
// Call it on leaf routes only. TanStack Router deduplicates `meta` across
// matched routes but concatenates `links`, so a layout route and its child
// would both emit <link rel="canonical"> and search engines ignore the pair.
// For a section with children, put `seo()` in `<section>/index.tsx`.
export function seo({
	path,
	title,
	description,
	noindex = false,
	robots = noindex ? "noindex, follow" : "index, follow",
	canonicalPath,
	ogType = "website",
	jsonLd,
}: SeoOptions) {
	const fullTitle = pageTitle(title);
	const desc = description ?? site.description;
	const indexable = !robots.startsWith("noindex");
	const url = absoluteUrl(indexable ? (canonicalPath ?? path) : path);
	const image = absoluteUrl(site.ogImage);
	const hasJsonLd = Array.isArray(jsonLd)
		? jsonLd.length > 0
		: jsonLd !== undefined;

	return {
		meta: [
			{ title: fullTitle },
			{ name: "description", content: desc },
			{ name: "robots", content: robots },
			{ property: "og:type", content: ogType },
			{ property: "og:site_name", content: site.name },
			{ property: "og:locale", content: site.locale },
			{ property: "og:title", content: fullTitle },
			{ property: "og:description", content: desc },
			{ property: "og:url", content: url },
			{ property: "og:image", content: image },
			{ property: "og:image:width", content: "1200" },
			{ property: "og:image:height", content: "630" },
			{ name: "twitter:card", content: "summary_large_image" },
			{ name: "twitter:title", content: fullTitle },
			{ name: "twitter:description", content: desc },
			{ name: "twitter:image", content: image },
		],
		links: [{ rel: "canonical", href: url }],
		scripts:
			jsonLd && hasJsonLd
				? [{ type: "application/ld+json", children: serializeJsonLd(jsonLd) }]
				: [],
	};
}

// Only the API is blocked. Pages that should stay out of search results use
// `seo({ noindex: true })` instead: a crawler blocked by robots.txt never
// sees the noindex tag and may still list the bare URL.
export function robotsTxt(): string {
	return [
		"User-agent: *",
		"Allow: /",
		"Disallow: /api/",
		"",
		`Sitemap: ${absoluteUrl("/sitemap.xml")}`,
		"",
	].join("\n");
}

function escapeXml(value: string): string {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&apos;");
}

// Accepts bare paths or entries with a `lastmod` date. Paths with the same
// canonical URL collapse into one entry, which keeps the first `lastmod` found.
export function sitemapXml(
	entries: readonly (string | SitemapEntry)[]
): string {
	const lastmodByUrl = new Map<string, string | undefined>();
	for (const entry of entries) {
		const { path, lastmod }: SitemapEntry =
			typeof entry === "string" ? { path: entry } : entry;
		const url = absoluteUrl(path);
		lastmodByUrl.set(url, lastmodByUrl.get(url) ?? lastmod);
	}
	const urls = [...lastmodByUrl]
		.map(([url, lastmod]) => {
			const loc = `<loc>${escapeXml(url)}</loc>`;
			const modified = lastmod
				? `<lastmod>${escapeXml(lastmod)}</lastmod>`
				: "";
			return `\t<url>${loc}${modified}</url>`;
		})
		.join("\n");
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
