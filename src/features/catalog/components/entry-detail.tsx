import { GithubIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { ReactNode } from "react";

import {
	bodyLinkClass,
	CommandLine,
	FitList,
	listHeadingClass,
	sectionHeadingClass,
	sectionLinkClass,
} from "@/components/atlas";
import { formatDay } from "@/lib/format-day";
import { cn } from "@/lib/utils";

import { getCaptures, getRepoSnapshot } from "../lib/entries";
import { decidingFacts, moreFacts } from "../lib/labels";
import { packSkillCount } from "../lib/pack-skills";
import type { Capture, CatalogEntry } from "../schemas";
import {
	CaptureImage,
	clipSource,
	EntryPicture,
	PictureFrame,
} from "./capture-picture";
import { ClipPlayer } from "./clip";
import { FactList } from "./fact-list";
import { OutboundLink } from "./outbound-link";
import { PackSkillList } from "./pack-skill-list";
import { SKILL_PICTURE_CAPTIONS } from "./skill-picture";

function hostname(url: string): string {
	return new URL(url).hostname.replace(/^www\./u, "");
}

const captionClass = "mt-2.5 text-sm leading-5 text-muted-foreground";

function CaptureFigure({
	capture,
	entry,
	priority,
	sizes,
}: {
	capture: Capture;
	entry: CatalogEntry;
	priority?: boolean;
	sizes: string;
}) {
	return (
		<figure>
			<PictureFrame>
				<CaptureImage
					capture={capture}
					libraryName={entry.name}
					priority={priority}
					sizes={sizes}
					slug={entry.slug}
				/>
				{capture.clip ? (
					<ClipPlayer
						src={clipSource(entry.slug, capture)}
						subject={`${entry.name}: ${capture.title}`}
					/>
				) : null}
			</PictureFrame>
			<figcaption className={captionClass}>
				<span className="font-medium text-foreground">{capture.title}.</span>{" "}
				Captured from{" "}
				<OutboundLink
					className="underline decoration-foreground/25 underline-offset-3 transition-colors hover:text-accent-ink active:text-accent-ink"
					href={capture.sourceUrl}
				>
					{hostname(capture.sourceUrl)}
				</OutboundLink>{" "}
				on{" "}
				<time className="whitespace-nowrap" dateTime={capture.capturedOn}>
					{formatDay(capture.capturedOn)}
				</time>
			</figcaption>
		</figure>
	);
}

// The large picture at the top.
function LeadPicture({ entry }: { entry: CatalogEntry }) {
	const sizes = "(min-width: 80rem) 62vw, (min-width: 60rem) 58vw, 92vw";
	const [capture] = getCaptures(entry.slug);
	if (capture) {
		return (
			<CaptureFigure capture={capture} entry={entry} priority sizes={sizes} />
		);
	}
	if (entry.type !== "skill") {
		return null;
	}
	const caption = SKILL_PICTURE_CAPTIONS[entry.slug];
	return (
		<figure>
			<PictureFrame>
				<EntryPicture entry={entry} priority sizes={sizes} />
			</PictureFrame>
			{caption ? (
				<figcaption className={captionClass}>
					{caption} Drawn by DesignAtlas.
				</figcaption>
			) : null}
		</figure>
	);
}

function allSkills(count: number): string {
	return count === 1 ? "one skill" : `all ${count} skills`;
}

function Install({ entry }: { entry: CatalogEntry }) {
	if (!("installCommand" in entry)) {
		return null;
	}
	const { installCommand } = entry;
	const note =
		entry.type === "component"
			? entry.installNote
			: allSkills(packSkillCount(entry));
	return (
		<section>
			<h2 className="mb-2 text-[15px] leading-5.5 font-semibold">
				Install{" "}
				<span className="font-normal text-muted-foreground">{note}</span>
			</h2>
			<CommandLine
				command={installCommand}
				subject={`${entry.name} install command`}
			/>
		</section>
	);
}

function UpstreamLinks({
	entry,
	starsNode,
}: {
	entry: CatalogEntry;
	starsNode?: ReactNode;
}) {
	return (
		<div className="flex flex-wrap items-center gap-x-5">
			<OutboundLink
				className="min-h-11 text-[17px] font-medium text-accent-ink underline-offset-4 hover:underline active:underline"
				href={entry.homepageUrl}
			>
				{hostname(entry.homepageUrl)}
			</OutboundLink>
			{"repo" in entry && entry.repo ? (
				<a
					aria-label={`${entry.name} on GitHub (opens in a new tab)`}
					className="inline-flex min-h-11 items-center gap-2 text-[15px] text-ink-2 transition-colors hover:text-accent-ink active:text-accent-ink"
					href={entry.sourceUrl}
					rel="noopener noreferrer"
					target="_blank"
				>
					<HugeiconsIcon
						aria-hidden="true"
						className="size-5.5"
						icon={GithubIcon}
						strokeWidth={1.8}
					/>
					{starsNode}
				</a>
			) : null}
		</div>
	);
}

function Affiliate({ entry }: { entry: CatalogEntry }) {
	if (!entry.affiliate) {
		return null;
	}
	const { disclosure, program, referralUrl, url } = entry.affiliate;
	return (
		<p className="mt-4 text-sm leading-5.5 text-pretty text-muted-foreground">
			<OutboundLink
				className={bodyLinkClass}
				href={url}
				referralUrl={referralUrl}
			>
				See {entry.name} pricing
			</OutboundLink>{" "}
			{program}. {disclosure}
		</p>
	);
}

// The day of the check, and how fresh the project itself is.
function Checked({ entry }: { entry: CatalogEntry }) {
	const snapshot = getRepoSnapshot(entry);
	return (
		<p className="mt-4 text-sm leading-5.5 text-muted-foreground">
			Facts checked against{" "}
			<OutboundLink className={bodyLinkClass} href={entry.sourceUrl}>
				{snapshot ? snapshot.repo : hostname(entry.sourceUrl)}
			</OutboundLink>{" "}
			on <time dateTime={entry.checkedAt}>{formatDay(entry.checkedAt)}</time>.
			{snapshot ? ` Last commit there: ${formatDay(snapshot.pushedAt)}.` : null}
		</p>
	);
}

function About({ entry }: { entry: CatalogEntry }) {
	return (
		<section>
			<h2 className={listHeadingClass}>About {entry.name}</h2>
			<p className="mt-3 max-w-[62ch] text-[17px] leading-7 text-pretty">
				{entry.summary}
			</p>
			<h2 className={cn(listHeadingClass, "mt-8")}>Our take</h2>
			<p className="mt-3 max-w-[62ch] text-[17px] leading-7 text-pretty">
				{entry.verdict}
			</p>
		</section>
	);
}

function MoreFacts({ entry }: { entry: CatalogEntry }) {
	const { skillInstallCmd } = entry.aiReadiness;
	return (
		<section>
			<h2 className={cn(listHeadingClass, "mb-2")}>More facts</h2>
			<FactList facts={moreFacts(entry)} />
			{entry.type === "component" && skillInstallCmd ? (
				<div className="mt-5">
					<h3 className="mb-2 text-[15px] leading-5.5 font-semibold">
						Install its agent skill
					</h3>
					<CommandLine
						command={skillInstallCmd}
						subject={`${entry.name} agent skill command`}
					/>
				</div>
			) : null}
			<Affiliate entry={entry} />
			<Checked entry={entry} />
		</section>
	);
}

interface EntryDetailProps {
	entry: CatalogEntry;
	starsNode?: ReactNode;
	// More entries of the same type, or nothing when there are none.
	related?: ReactNode;
}

function EntryTitle({ entry }: { entry: CatalogEntry }) {
	return (
		<>
			<h1 className="text-[clamp(38px,3.6vw,54px)] leading-[1.04] font-semibold tracking-[-0.04em] text-balance break-words lg:-mt-1.5">
				{entry.name}
			</h1>
			<p className="mt-2.5 max-w-[46ch] text-lg leading-6.5 tracking-[-0.012em] text-pretty md:text-xl md:leading-7">
				{entry.tagline}
			</p>
		</>
	);
}

function Fit({ entry }: { entry: CatalogEntry }) {
	return (
		<div className="space-y-4">
			<FitList fits items={entry.bestFor} />
			<FitList fits={false} items={entry.notIdealFor} />
		</div>
	);
}

// Inspiration sources have no picture, so the text takes its place.
function TextDetail({ entry }: { entry: CatalogEntry }) {
	return (
		<article className="grid grid-cols-1 gap-x-8 gap-y-8 lg:grid-cols-[minmax(0,1fr)_23rem] xl:grid-cols-3">
			<header className="xl:col-span-2">
				<EntryTitle entry={entry} />
				<div className="mt-3">
					<UpstreamLinks entry={entry} />
				</div>
			</header>
			<div className="space-y-6 lg:row-span-2">
				<Fit entry={entry} />
				<FactList facts={[...decidingFacts(entry), ...moreFacts(entry)]} />
				<Checked entry={entry} />
			</div>
			<div className="xl:col-span-2">
				<About entry={entry} />
			</div>
		</article>
	);
}

// Libraries and skill packs. The first screen answers what it is, what it looks
// like, how to get it and whether it fits; everything below is detail.
function PictureDetail({ entry, starsNode }: EntryDetailProps) {
	const otherCaptures = getCaptures(entry.slug).slice(1);
	return (
		<article className="space-y-14 md:space-y-20">
			<div className="grid grid-cols-1 gap-x-8 gap-y-6 lg:grid-cols-[23rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr] xl:grid-cols-3">
				<header>
					<EntryTitle entry={entry} />
				</header>
				<div className="lg:col-start-2 lg:-col-end-1 lg:row-span-2 lg:row-start-1">
					<LeadPicture entry={entry} />
				</div>
				<div className="space-y-6">
					<div>
						<Install entry={entry} />
						<div className="mt-1.5">
							<UpstreamLinks entry={entry} starsNode={starsNode} />
						</div>
					</div>
					<Fit entry={entry} />
					<FactList facts={decidingFacts(entry)} />
				</div>
			</div>

			{entry.type === "skill" ? <PackSkillList entry={entry} /> : null}

			<div className="grid grid-cols-1 items-start gap-x-8 gap-y-12 lg:grid-cols-2">
				{otherCaptures.length > 0 ? (
					<>
						<section
							aria-label={`More of ${entry.name}`}
							className="space-y-10"
						>
							{otherCaptures.map((capture) => (
								<CaptureFigure
									capture={capture}
									entry={entry}
									key={capture.name}
									sizes="(min-width: 64rem) 46vw, 92vw"
								/>
							))}
						</section>
						<div className="space-y-10">
							<About entry={entry} />
							<MoreFacts entry={entry} />
						</div>
					</>
				) : (
					<>
						<About entry={entry} />
						<MoreFacts entry={entry} />
					</>
				)}
			</div>
		</article>
	);
}

export function EntryDetail({ entry, related, starsNode }: EntryDetailProps) {
	return (
		<div className="page-shell space-y-18 pt-8 pb-20 md:space-y-24 md:pt-11 md:pb-28">
			{entry.type === "inspiration" ? (
				<TextDetail entry={entry} />
			) : (
				<PictureDetail entry={entry} starsNode={starsNode} />
			)}
			{related}
		</div>
	);
}

interface RelatedEntriesProps {
	heading: string;
	action: ReactNode;
	children: ReactNode;
}

export function RelatedEntries({
	action,
	children,
	heading,
}: RelatedEntriesProps) {
	return (
		<section>
			<div className="mb-7 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
				<h2 className={sectionHeadingClass}>{heading}</h2>
				<div className={sectionLinkClass}>{action}</div>
			</div>
			{children}
		</section>
	);
}
