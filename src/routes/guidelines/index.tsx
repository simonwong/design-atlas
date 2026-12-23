import { createFileRoute } from "@tanstack/react-router";

import {
	listHeadingClass,
	PageHeader,
	sectionLinkClass,
} from "@/components/atlas";
import { designMdPath, GuidelineCard, guidelines } from "@/features/guidelines";
import { collectionPageJsonLd } from "@/lib/json-ld";
import { seo } from "@/lib/seo";

const PATH = "/guidelines";
const DESCRIPTION = `${guidelines.length} design guidelines shown as working screens: Apple, Material Design 3, Vercel's web rules and two styles of our own, each with a DESIGN.md for coding agents.`;

export const Route = createFileRoute("/guidelines/")({
	head: () =>
		seo({
			path: PATH,
			title: "UI Design Guidelines & DESIGN.md | DesignAtlas",
			description: DESCRIPTION,
			jsonLd: [
				collectionPageJsonLd({
					name: "Design guidelines",
					path: PATH,
					description: DESCRIPTION,
					items: guidelines.map(({ name, path }) => ({ name, path })),
				}),
			],
		}),
	component: GuidelinesPage,
});

function GuidelinesPage() {
	return (
		<>
			<PageHeader
				intro="Colors, type and rules to build by. Open one to try its controls, check its contrast and copy it for your coding agent."
				title="Guidelines"
			/>
			<div className="page-shell pt-2 pb-20 md:pb-28">
				<ul className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 md:gap-y-14 xl:grid-cols-3">
					{guidelines.map((guideline) => (
						<li className="min-w-0" key={guideline.id}>
							<GuidelineCard guideline={guideline} headingLevel="h2" />
						</li>
					))}
					<li className="min-w-0">
						<RawFiles />
					</li>
				</ul>
			</div>
		</>
	);
}

// Fills the sixth cell of the grid.
function RawFiles() {
	return (
		<section className="flex flex-col justify-between gap-4 rounded-md bg-muted p-6 sm:aspect-4/3">
			<div>
				<h2 className={listHeadingClass}>Only need the file?</h2>
				<p className="mt-1 text-[15px] leading-5.5 text-ink-2">
					Each one as a plain DESIGN.md to put in your repository.
				</p>
			</div>
			<ul>
				{guidelines.map(({ id, name, slug }) => (
					<li key={id}>
						<a
							className={`${sectionLinkClass} inline-block py-1 pointer-coarse:py-2`}
							href={designMdPath(slug)}
						>
							{name}
						</a>
					</li>
				))}
			</ul>
		</section>
	);
}
