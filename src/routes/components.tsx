import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { PageHeader } from "@/components/atlas";
import {
	CatalogBrowser,
	componentLibraries,
	componentSearchSchema,
	entryPath,
	KIND_LABELS,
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

function TypeName({ children }: { children: ReactNode }) {
	return (
		<strong className="font-medium whitespace-nowrap text-foreground">
			{children}
		</strong>
	);
}

function ComponentsPage() {
	const search = Route.useSearch();
	const navigate = Route.useNavigate();
	return (
		<>
			<PageHeader
				intro={
					<>
						{componentLibraries.length} React libraries, of three types.{" "}
						<TypeName>{KIND_LABELS["ready-made"]}</TypeName> is styled, for
						building a whole product.{" "}
						<TypeName>{KIND_LABELS.unstyled}</TypeName> gives you the behavior,
						and you write the CSS. <TypeName>{KIND_LABELS.motion}</TypeName>{" "}
						adds animated parts to a UI you have.
					</>
				}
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
