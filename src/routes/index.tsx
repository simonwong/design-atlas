import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { sectionHeadingClass, sectionLinkClass } from "@/components/atlas";
import { buttonVariants } from "@/components/ui/button";
import {
	catalogEntries,
	componentLibraries,
	designSkills,
	entryPath,
	getCaptures,
	inspirationSources,
	KIND_PLURALS,
	librariesOfKind,
	OutboundLink,
	SourceRow,
} from "@/features/catalog";
import type { LibraryKind } from "@/features/catalog";
import { GuidelineRow, guidelines } from "@/features/guidelines";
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

// Libraries are sorted by stars. The first one with a recording gets the large
// picture, the first of the others the small one, and the next nine follow.
const large = componentLibraries.find(({ slug }) =>
	getCaptures(slug).some(({ clip }) => clip)
);
const [small, ...rest] = componentLibraries.filter((entry) => entry !== large);
const more = rest.slice(0, 9);

function HomePage() {
	return (
		<>
			<Opening />
			<div className="page-shell space-y-20 pt-16 pb-20 md:space-y-28 md:pt-24 md:pb-28">
				<Libraries />
				<Guidelines />
				<Skills />
				<Inspiration />
				<Suggest />
			</div>
		</>
	);
}

// Two pictures hang on one line at the bottom, whatever the length of the text
// beside them.
function Opening() {
	return (
		<div className="page-shell grid grid-cols-1 gap-x-8 gap-y-9 pt-7 sm:grid-cols-2 md:pt-10 xl:grid-cols-3 xl:grid-rows-[1fr_auto_auto] xl:gap-y-0">
			<header className="max-w-160 sm:col-span-2 xl:col-span-1 xl:pb-7">
				<h1 className="text-[clamp(36px,3.55vw,56px)] leading-[1.05] font-semibold tracking-[-0.04em] text-balance xl:-mt-1.5">
					See React UI libraries before you install them
				</h1>
				<p className="mt-4 max-w-[44ch] text-[17px] leading-6.5 text-pretty text-ink-2">
					Real pictures of {componentLibraries.length} libraries, with how you
					get each one, what it is built on and who it suits.
				</p>
				<SearchField className="mt-5">Search by name or type</SearchField>
			</header>
			{large ? (
				<EntryCard
					aligned
					className="xl:col-span-2 xl:col-start-2 xl:row-span-3 xl:row-start-1"
					entry={large}
					headingLevel="h2"
					priority
					sizes="(min-width: 80rem) 62vw, (min-width: 40rem) 46vw, 92vw"
				/>
			) : null}
			{small ? (
				<EntryCard
					aligned
					className="xl:col-start-1 xl:row-span-2 xl:row-start-2"
					entry={small}
					headingLevel="h2"
					priority
				/>
			) : null}
		</div>
	);
}

interface SectionHeadProps {
	heading: string;
	intro?: string;
	action?: ReactNode;
}

function SectionHead({ action, heading, intro }: SectionHeadProps) {
	return (
		<div className="mb-7 flex flex-wrap content-start items-baseline justify-between gap-x-8 gap-y-1">
			<div>
				<h2 className={sectionHeadingClass}>{heading}</h2>
				{intro ? (
					<p className="mt-1.5 text-[17px] leading-6.5 text-pretty text-ink-2">
						{intro}
					</p>
				) : null}
			</div>
			{action ? <div className={sectionLinkClass}>{action}</div> : null}
		</div>
	);
}

function Libraries() {
	return (
		<section>
			<SectionHead
				action={
					<Link to="/components">
						All {componentLibraries.length} libraries
					</Link>
				}
				heading="More component libraries"
			/>
			<ul className="mb-8 flex flex-wrap gap-2">
				{Object.entries(KIND_PLURALS).map(([kind, label]) => (
					<li key={kind}>
						<Link
							className="flex h-10 items-center gap-2 rounded-full bg-muted px-4 text-[15px] transition-colors hover:bg-well active:bg-well"
							search={{ type: kind }}
							to="/components"
						>
							{label}
							<span className="text-sm text-muted-foreground tabular-nums">
								{librariesOfKind(kind as LibraryKind).length}
							</span>
						</Link>
					</li>
				))}
			</ul>
			<ul className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 md:gap-y-14 xl:grid-cols-3 sm:max-xl:[&>li:nth-child(9)]:hidden max-sm:[&>li:nth-child(n+6)]:hidden">
				{more.map((entry) => (
					<li className="min-w-0" key={entry.id}>
						<EntryCard entry={entry} />
					</li>
				))}
			</ul>
		</section>
	);
}

function Guidelines() {
	return (
		<section className="grid grid-cols-1 gap-x-8 xl:grid-cols-3">
			{/* Stays beside the list while it scrolls by. */}
			<div className="xl:sticky xl:top-24 xl:self-start">
				<SectionHead
					action={
						<Link to="/guidelines">See all {guidelines.length} in use</Link>
					}
					heading="Guidelines"
					intro="Colors, type and rules to build by, each with a DESIGN.md for your coding agent."
				/>
			</div>
			<ul className="divide-y border-y xl:col-span-2">
				{guidelines.map((guideline) => (
					<li key={guideline.id}>
						<GuidelineRow guideline={guideline} />
					</li>
				))}
			</ul>
		</section>
	);
}

function Skills() {
	return (
		<section>
			<SectionHead
				action={<Link to="/skills">All {designSkills.length} packs</Link>}
				heading="Agent skills"
				intro="Design know-how that you install into a coding agent."
			/>
			<ul
				className={cn(
					"grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 xl:grid-cols-4",
					// One row to swipe through on a phone. It is the containing block of
					// the screen reader texts, which would widen the page otherwise.
					"relative max-sm:-mx-5 max-sm:flex max-sm:snap-x max-sm:snap-mandatory max-sm:scroll-px-5 max-sm:[scrollbar-width:none] max-sm:gap-x-4 max-sm:overflow-x-auto max-sm:overscroll-x-contain max-sm:px-5 max-sm:pb-1"
				)}
			>
				{designSkills.map((entry) => (
					<li
						className="min-w-0 max-sm:w-[78vw] max-sm:shrink-0 max-sm:snap-start"
						key={entry.id}
					>
						<EntryCard
							entry={entry}
							sizes="(min-width: 80rem) 23vw, (min-width: 40rem) 46vw, 78vw"
						/>
					</li>
				))}
			</ul>
		</section>
	);
}

function Inspiration() {
	return (
		<section>
			<SectionHead
				heading="Inspiration"
				intro="Sites to look through before you design."
			/>
			<ul className="divide-y border-y">
				{inspirationSources.map((entry) => (
					<li key={entry.id}>
						<SourceRow entry={entry} />
					</li>
				))}
			</ul>
		</section>
	);
}

function Suggest() {
	return (
		<section className="grid grid-cols-1 gap-x-8 gap-y-5 xl:grid-cols-3 xl:items-start">
			<h2 className={sectionHeadingClass}>Know one we missed?</h2>
			<div className="xl:col-span-2">
				<p className="max-w-[60ch] text-[17px] leading-6.5 text-pretty text-ink-2">
					Suggest a component library, skill pack or gallery in a GitHub issue.
					We read its docs and its license before adding it.
				</p>
				<OutboundLink
					className={cn(buttonVariants(), "mt-5")}
					href={site.submissionUrl}
				>
					Suggest on GitHub
				</OutboundLink>
			</div>
		</section>
	);
}
