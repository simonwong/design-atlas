import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/atlas";
import {
	CatalogBrowser,
	componentLibraries,
	componentSearchSchema,
	entryPath,
	sectionSeo,
} from "@/features/catalog";
import { collectionPageJsonLd } from "@/lib/json-ld";
import { seo } from "@/lib/seo";

import { EntryCard } from "./-components/entry-card";

const PATH = "/components";
const DESCRIPTION = `See ${componentLibraries.length} React component libraries before you install one: real pictures, how you get the code, what each is built on, its license and its price.`;

export const Route = createFileRoute("/components")({
	validateSearch: componentSearchSchema,
	head: ({ match }) =>
		seo({
			...sectionSeo("component", PATH, match.search),
			title: "React Component Libraries With Pictures | DesignAtlas",
			description: DESCRIPTION,
			jsonLd: [
				collectionPageJsonLd({
					name: "React component libraries",
					path: PATH,
					description: DESCRIPTION,
					items: componentLibraries.map((entry) => ({
						name: entry.name,
						path: entryPath(entry),
					})),
				}),
			],
		}),
	component: ComponentsPage,
});

function ComponentsPage() {
	const search = Route.useSearch();
	const navigate = Route.useNavigate();
	return (
		<>
			<PageHeader
				intro={`${componentLibraries.length} React libraries, with pictures from their own pages. Filter by type, how you get the code, license or price.`}
				title="Component libraries"
			/>
			<CatalogBrowser
				onSearchChange={async (next) => {
					await navigate({ search: next, replace: true, resetScroll: false });
				}}
				renderCard={(entry, index) => (
					<EntryCard
						entry={entry}
						headingLevel="h3"
						// The first row is on screen without scrolling.
						priority={index < 3}
					/>
				)}
				search={search}
				type="component"
			/>
		</>
	);
}
