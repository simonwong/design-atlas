import { describe, expect, it } from "vitest";

import { getCatalogSitemapEntries } from "@/features/catalog";
import { getGuidelineSitemapEntries } from "@/features/guidelines";
import { staticPublicPaths } from "@/lib/site";

describe("features that share paths", () => {
	it("puts 33 different pages in the sitemap", () => {
		const paths = [
			...staticPublicPaths,
			...getCatalogSitemapEntries(),
			...getGuidelineSitemapEntries(),
		].map(({ path }) => path);
		expect(paths).toHaveLength(33);
		expect(new Set(paths).size).toBe(33);
	});
});
