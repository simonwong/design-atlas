import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/atlas";
import {
	CatalogBrowser,
	designSkills,
	skillSearchSchema,
	entryPath,
	sectionSeo,
} from "@/features/catalog";
import { collectionPageJsonLd } from "@/lib/json-ld";
import { seo } from "@/lib/seo";

import { EntryCard } from "../-components/entry-card";

const PATH = "/skills";
const DESCRIPTION = `${designSkills.length} skill packs that teach a coding agent design: layout and color, motion, art direction and diagrams. See every skill inside, when to use it and how to install.`;

export const Route = createFileRoute("/skills/")({
	validateSearch: skillSearchSchema,
	head: ({ match }) =>
		seo({
			...sectionSeo("skill", PATH, match.search),
			title: "Design Skills for Coding Agents | DesignAtlas",
			description: DESCRIPTION,
			jsonLd: [
				collectionPageJsonLd({
					name: "Agent skills",
					path: PATH,
					description: DESCRIPTION,
					items: designSkills.map((entry) => ({
						name: entry.name,
						path: entryPath(entry),
					})),
				}),
			],
		}),
	component: SkillsPage,
});

function SkillsPage() {
	const search = Route.useSearch();
	const navigate = Route.useNavigate();
	return (
		<>
			<PageHeader
				intro="Packs of instructions you install into a coding agent such as Claude Code or Cursor. Open one to see every skill inside."
				title="Agent skills"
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
				type="skill"
			/>
		</>
	);
}
