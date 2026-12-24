import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { sectionHeadingClass, sectionLinkClass } from "@/components/atlas";
import { buttonVariants } from "@/components/ui/button";
import {
	catalogEntries,
	componentLibraries,
	designSkills,
	entryPath,
	inspirationSources,
	OutboundLink,
} from "@/features/catalog";
import { GuidelineCard, guidelines } from "@/features/guidelines";
import { SearchField } from "@/features/search";
import { itemListJsonLd, websiteJsonLd } from "@/lib/json-ld";
import { seo } from "@/lib/seo";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

import { EntryCard } from "./-components/entry-card";

export const Route = createFileRoute("/")({
	head: () =>
		seo({
			path: "/",
			jsonLd: [
				websiteJsonLd(),
				itemListJsonLd(
					"DesignAtlas catalog",
					catalogEntries.map((entry) => ({
						name: entry.name,
						path: entryPath(entry),
					}))
				),
			],
		}),
	component: HomePage,
});

// Two rows of three on a wide screen, three rows of two on a tablet. A phone
// shows four, because one column gets long.
const LIBRARIES_SHOWN = 6;

const gridClass =
	"grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 md:gap-y-12 xl:grid-cols-3";

// A heading and four sections, one for each item of the main navigation and in
// its order. All four look the same: name, one line, cards of one size, and a
// link to the full list.
function HomePage() {
	return (
		<div className="page-shell pt-7 pb-20 md:pt-12 md:pb-28">
			<header>
				<h1 className="max-w-[22ch] text-[clamp(36px,3.55vw,56px)] leading-[1.05] font-semibold tracking-[-0.04em] text-balance">
					See React UI libraries before you install them
				</h1>
				<p className="mt-4 max-w-[62ch] text-[17px] leading-6.5 text-pretty text-ink-2">
					Real pictures, install commands and license terms, plus guidelines and
					skills for your coding agent.
				</p>
				<SearchField className="mt-5 max-w-136">
					Search by name or type
				</SearchField>
			</header>
			<div className="mt-12 space-y-18 md:mt-16 md:space-y-26">
				<Section
					all={
						<Link to="/components">
							All {componentLibraries.length} libraries
						</Link>
					}
					heading="Component libraries"
					intro="The latest additions."
				>
					<ul className={cn(gridClass, "max-sm:[&>li:nth-child(n+5)]:hidden")}>
						{componentLibraries
							.slice(0, LIBRARIES_SHOWN)
							.map((entry, index) => (
								<li className="min-w-0" key={entry.id}>
									<EntryCard entry={entry} priority={index < 3} />
								</li>
							))}
					</ul>
				</Section>
				<Section
					all={<Link to="/guidelines">All {guidelines.length} guidelines</Link>}
					heading="Guidelines"
					intro="Colors, type and rules to build by, each with a DESIGN.md for your coding agent."
				>
					<ul className={gridClass}>
						{guidelines.map((guideline) => (
							<li className="min-w-0" key={guideline.id}>
								<GuidelineCard guideline={guideline} />
							</li>
						))}
					</ul>
				</Section>
				<Section
					all={<Link to="/skills">All {designSkills.length} packs</Link>}
					heading="Agent skills"
					intro="Design know-how that you install into a coding agent."
				>
					<ul className={cn(gridClass, "xl:grid-cols-4")}>
						{designSkills.map((entry) => (
							<li className="min-w-0" key={entry.id}>
								<EntryCard
									entry={entry}
									sizes="(min-width: 80rem) 23vw, (min-width: 40rem) 46vw, 92vw"
								/>
							</li>
						))}
					</ul>
				</Section>
				<Section
					all={
						<Link to="/inspiration">All {inspirationSources.length} sites</Link>
					}
					heading="Inspiration"
					intro="Sites to look through before you design."
				>
					<ul className={cn(gridClass, "max-sm:[&>li:nth-child(n+4)]:hidden")}>
						{inspirationSources.map((entry) => (
							<li className="min-w-0" key={entry.id}>
								<EntryCard entry={entry} />
							</li>
						))}
					</ul>
				</Section>
				<Suggest />
			</div>
		</div>
	);
}

interface SectionProps {
	heading: string;
	intro: string;
	// Link to the full list.
	all: ReactNode;
	children: ReactNode;
}

function Section({ all, children, heading, intro }: SectionProps) {
	return (
		<section>
			<div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
				<div>
					<h2 className={sectionHeadingClass}>{heading}</h2>
					<p className="mt-1.5 text-[17px] leading-6.5 text-pretty text-ink-2">
						{intro}
					</p>
				</div>
				<div className={sectionLinkClass}>{all}</div>
			</div>
			{children}
		</section>
	);
}

function Suggest() {
	return (
		<section>
			<h2 className={sectionHeadingClass}>Know one we missed?</h2>
			<p className="mt-1.5 max-w-[60ch] text-[17px] leading-6.5 text-pretty text-ink-2">
				Suggest a component library, skill pack or gallery in a GitHub issue. We
				read its docs and its license before adding it.
			</p>
			<OutboundLink
				className={cn(buttonVariants(), "mt-5")}
				href={site.submissionUrl}
			>
				Suggest on GitHub
			</OutboundLink>
		</section>
	);
}
