import { createFileRoute, notFound } from "@tanstack/react-router";

import { getComponentLibrary } from "@/features/catalog";

import { EntryPage } from "../-components/entry-page";
import {
	entrySeo,
	entrySourceCode,
	missingSeo,
} from "../-components/entry-seo";

export const Route = createFileRoute("/library/$slug")({
	loader: ({ params }) => {
		const entry = getComponentLibrary(params.slug);
		if (!entry) {
			throw notFound();
		}
		return entry;
	},
	head: ({ loaderData: entry, params }) => {
		if (!entry) {
			return missingSeo(`/library/${params.slug}`);
		}
		return entrySeo(entry, [entrySourceCode(entry)]);
	},
	component: LibraryPage,
});

function LibraryPage() {
	return <EntryPage entry={Route.useLoaderData()} />;
}
