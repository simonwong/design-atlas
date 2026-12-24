import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/atlas";
import { GuidelineCard, guidelines } from "@/features/guidelines";
import { collectionPageJsonLd } from "@/lib/json-ld";
import { seo } from "@/lib/seo";

const PATH = "/guidelines";
const DESCRIPTION = `${guidelines.length} design guidelines shown as working screens: Apple's Human Interface Guidelines, Material Design 3 and Vercel's web rules, each with a DESIGN.md for coding agents.`;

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
				</ul>
			</div>
		</>
	);
}
