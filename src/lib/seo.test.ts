import { describe, expect, it } from "vitest";

import { absoluteUrl, robotsTxt, seo, sitemapXml } from "./seo";
import { site } from "./site";

function metaContent(
	meta: ReturnType<typeof seo>["meta"],
	key: string
): string | undefined {
	const tag = meta.find(
		(m) =>
			("name" in m && m.name === key) || ("property" in m && m.property === key)
	);
	return tag && "content" in tag ? tag.content : undefined;
}

function canonical({ links }: ReturnType<typeof seo>) {
	return links.find((link) => link.rel === "canonical")?.href;
}

describe(seo, () => {
	it("uses the site title and description on the home page", () => {
		const { meta, links } = seo({ path: "/" });
		expect(meta).toContainEqual({ title: site.title });
		expect(metaContent(meta, "description")).toBe(site.description);
		expect(links).toStrictEqual([{ rel: "canonical", href: `${site.url}/` }]);
	});

	it("suffixes page titles with the site name", () => {
		const { meta } = seo({ path: "/components", title: "Components" });
		expect(meta).toContainEqual({ title: `Components — ${site.name}` });
		expect(metaContent(meta, "og:url")).toBe(`${site.url}/components`);
	});

	it("does not repeat the site name in a title that already has it", () => {
		const title = "Mobbin Review: Flows & MCP | DesignAtlas";
		const { meta } = seo({ path: "/inspiration/mobbin", title });
		expect(meta).toContainEqual({ title });
		expect(metaContent(meta, "og:title")).toBe(title);
	});

	it("keeps the site title and description short enough for search", () => {
		expect(site.title.length).toBeLessThanOrEqual(60);
		expect(site.description.length).toBeLessThanOrEqual(160);
	});

	it("emits absolute Open Graph image URLs", () => {
		const { meta } = seo({ path: "/" });
		expect(metaContent(meta, "og:image")).toBe(`${site.url}${site.ogImage}`);
		expect(metaContent(meta, "twitter:card")).toBe("summary_large_image");
	});

	it("defaults to the website Open Graph type and accepts article", () => {
		expect(metaContent(seo({ path: "/" }).meta, "og:type")).toBe("website");
		expect(
			metaContent(seo({ path: "/a", ogType: "article" }).meta, "og:type")
		).toBe("article");
	});
});

describe("seo robots and canonical", () => {
	it("indexes pages by default", () => {
		expect(metaContent(seo({ path: "/" }).meta, "robots")).toBe(
			"index, follow"
		);
	});

	it("maps noindex to noindex, follow unless robots is set", () => {
		expect(
			metaContent(seo({ path: "/search", noindex: true }).meta, "robots")
		).toBe("noindex, follow");
		expect(
			metaContent(
				seo({ path: "/x", noindex: true, robots: "noindex, nofollow" }).meta,
				"robots"
			)
		).toBe("noindex, nofollow");
	});

	it("points an indexable duplicate at canonicalPath", () => {
		const head = seo({
			path: "/components/b",
			canonicalPath: "/components/a",
		});
		expect(canonical(head)).toBe(`${site.url}/components/a`);
		expect(metaContent(head.meta, "og:url")).toBe(`${site.url}/components/a`);
	});

	it.each([
		{ noindex: true },
		{ robots: "noindex, follow" },
		{ robots: "noindex, nofollow" },
	] as const)("never pairs %o with a cross-page canonical", (options) => {
		const head = seo({ path: "/search", canonicalPath: "/", ...options });
		expect(canonical(head)).toBe(`${site.url}/search`);
		expect(metaContent(head.meta, "og:url")).toBe(`${site.url}/search`);
	});
});

describe("seo JSON-LD", () => {
	it("emits no script without jsonLd", () => {
		expect(seo({ path: "/" }).scripts).toStrictEqual([]);
	});

	it("emits no script for an empty jsonLd list", () => {
		expect(seo({ path: "/", jsonLd: [] }).scripts).toStrictEqual([]);
	});

	it("escapes < so data cannot close the script tag", () => {
		const jsonLd = { "@type": "Thing", name: "</script><script>alert(1)" };
		const [script] = seo({ path: "/", jsonLd }).scripts;
		expect(script?.type).toBe("application/ld+json");
		expect(script?.children).not.toContain("<");
		expect(script?.children).toContain(String.raw`\u003c/script>`);
		expect(JSON.parse(script?.children ?? "")).toStrictEqual(jsonLd);
	});

	it("serializes several nodes into one script", () => {
		const jsonLd = [{ "@type": "WebSite" }, { "@type": "ItemList" }];
		const { scripts } = seo({ path: "/", jsonLd });
		expect(scripts).toHaveLength(1);
		expect(JSON.parse(scripts[0]?.children ?? "")).toStrictEqual(jsonLd);
	});
});

describe(absoluteUrl, () => {
	it.each([
		["/", "/"],
		["", "/"],
		["components", "/components"],
		["/components/", "/components"],
		["/components//", "/components"],
		["/search?q=a#top", "/search?q=a#top"],
	])("maps %o to the canonical path %o", (input, expected) => {
		expect(absoluteUrl(input)).toBe(`${site.url}${expected}`);
	});

	it.each([
		"//evil.com",
		"///evil.com/x",
		String.raw`/\evil.com`,
		"https://evil.com",
	])("keeps %o on this origin", (input) => {
		expect(new URL(absoluteUrl(input)).origin).toBe(site.url);
	});
});

describe(robotsTxt, () => {
	it("allows the site, blocks the API and points at the sitemap", () => {
		const txt = robotsTxt();
		expect(txt).toContain("Allow: /\n");
		expect(txt).toContain("Disallow: /api/");
		expect(txt).toContain("Sitemap: https://designatlas.dev/sitemap.xml");
	});
});

describe(sitemapXml, () => {
	it("lists each path as an absolute URL", () => {
		const xml = sitemapXml(["/", { path: "/components" }]);
		expect(xml).toContain(`<url><loc>${site.url}/</loc></url>`);
		expect(xml).toContain(`<url><loc>${site.url}/components</loc></url>`);
		expect(xml).not.toContain("<lastmod>");
	});

	it("emits lastmod after loc when the entry has one", () => {
		expect(
			sitemapXml([{ path: "/components", lastmod: "2026-12-23" }])
		).toContain(
			`<url><loc>${site.url}/components</loc><lastmod>2026-12-23</lastmod></url>`
		);
	});

	it("lists a canonical URL once and keeps its lastmod", () => {
		const xml = sitemapXml([
			"/components",
			{ path: "/components/", lastmod: "2026-12-23" },
			{ path: "/components", lastmod: "2026-01-01" },
		]);
		expect(xml.match(/<url>/gu)).toHaveLength(1);
		expect(xml).toContain("<lastmod>2026-12-23</lastmod>");
	});

	it("escapes quotes", () => {
		const xml = sitemapXml([{ path: "/a", lastmod: `"x'` }]);
		expect(xml).toContain("<lastmod>&quot;x&apos;</lastmod>");
	});

	it("produces well-formed XML when a URL has an ampersand", () => {
		const xml = sitemapXml(["/list?a=1&b=2"]);
		const doc = new DOMParser().parseFromString(xml, "application/xml");
		expect(doc.querySelector("parsererror")).toBeNull();
		expect(doc.querySelector("loc")?.textContent).toBe(
			absoluteUrl("/list?a=1&b=2")
		);
	});
});
