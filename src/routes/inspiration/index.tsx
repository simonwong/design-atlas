import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/atlas";
import {
	CatalogBrowser,
	inspirationSources,
	inspirationSearchSchema,
	entryPath,
	sectionSeo,
	SourceRow,
} from "@/features/catalog";
import { collectionPageJsonLd } from "@/lib/json-ld";
import { seo } from "@/lib/seo";

const PATH = "/inspiration";
const DESCRIPTION = `${inspirationSources.length} sites to look through before you design: app screens, award-winning websites, motion, calls to action and interface sounds, with what is free in each.`;

export const Route = createFileRoute("/inspiration/")({
	validateSearch: inspirationSearchSchema,
	head: ({ match }) =>
		seo({
			...sectionSeo("inspiration", PATH, match.search),
			title: "UI Inspiration Sites | DesignAtlas",
			description: DESCRIPTION,
			jsonLd: [
				collectionPageJsonLd({
					name: "Inspiration",
					path: PATH,
					description: DESCRIPTION,
					items: inspirationSources.map((entry) => ({
						name: entry.name,
						path: entryPath(entry),
					})),
				}),
			],
		}),
	component: InspirationPage,
});

function InspirationPage() {
	const search = Route.useSearch();
	const navigate = Route.useNavigate();
	return (
		<>
			<PageHeader
				intro="Sites to look through before you design, and what each one lets you see for free."
				title="Inspiration"
			/>
			<CatalogBrowser
				onSearchChange={async (next) => {
					await navigate({ search: next, replace: true, resetScroll: false });
				}}
				renderCard={(entry) =>
					entry.type === "inspiration" ? <SourceRow entry={entry} /> : null
				}
				search={search}
				type="inspiration"
			/>
		</>
	);
}
