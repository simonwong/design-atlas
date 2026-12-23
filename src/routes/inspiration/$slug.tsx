import { createFileRoute, notFound } from "@tanstack/react-router";

import { entryPath, getInspirationSource } from "@/features/catalog";
import { webPageJsonLd } from "@/lib/json-ld";

import { EntryPage } from "../-components/entry-page";
import { entrySeo, missingSeo } from "../-components/entry-seo";

export const Route = createFileRoute("/inspiration/$slug")({
	loader: ({ params }) => {
		const entry = getInspirationSource(params.slug);
		if (!entry) {
			throw notFound();
		}
		return entry;
	},
	head: ({ loaderData: entry, params }) => {
		if (!entry) {
			return missingSeo(`/inspiration/${params.slug}`);
		}
		return entrySeo(entry, [
			webPageJsonLd({
				name: entry.name,
				path: entryPath(entry),
				description: entry.summary,
				about: [{ name: entry.name, url: entry.homepageUrl }],
				dateModified: entry.checkedAt,
			}),
		]);
	},
	component: InspirationSourcePage,
});

function InspirationSourcePage() {
	return <EntryPage entry={Route.useLoaderData()} />;
}
