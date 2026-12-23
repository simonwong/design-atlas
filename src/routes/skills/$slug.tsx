import { createFileRoute, notFound } from "@tanstack/react-router";

import { getDesignSkill } from "@/features/catalog";

import { EntryPage } from "../-components/entry-page";
import {
	entrySeo,
	entrySourceCode,
	missingSeo,
} from "../-components/entry-seo";

export const Route = createFileRoute("/skills/$slug")({
	loader: ({ params }) => {
		const entry = getDesignSkill(params.slug);
		if (!entry) {
			throw notFound();
		}
		return entry;
	},
	head: ({ loaderData: entry, params }) => {
		if (!entry) {
			return missingSeo(`/skills/${params.slug}`);
		}
		return entrySeo(entry, [entrySourceCode(entry)]);
	},
	component: SkillPage,
});

function SkillPage() {
	return <EntryPage entry={Route.useLoaderData()} />;
}
