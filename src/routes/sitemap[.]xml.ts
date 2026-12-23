import { createFileRoute } from "@tanstack/react-router";

import { getCatalogSitemapEntries } from "@/features/catalog";
import { getGuidelineSitemapEntries } from "@/features/guidelines";
import { sitemapXml } from "@/lib/seo";
import { staticPublicPaths } from "@/lib/site";

export const Route = createFileRoute("/sitemap.xml")({
	server: {
		handlers: {
			GET: () =>
				new Response(
					sitemapXml([
						...staticPublicPaths,
						...getCatalogSitemapEntries(),
						...getGuidelineSitemapEntries(),
					]),
					{
						headers: {
							"Content-Type": "application/xml; charset=utf-8",
							"Cache-Control": "public, max-age=3600",
						},
					}
				),
		},
	},
});
