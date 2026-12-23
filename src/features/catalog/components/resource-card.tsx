import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { entryPath, getCaptures } from "../lib/entries";
import { cardFacts } from "../lib/labels";
import type { CatalogEntry } from "../schemas";
import { clipSource, EntryPicture, PictureFrame } from "./capture-picture";
import { CardClip } from "./clip";

// Three columns on a wide screen, two on a tablet, one on a phone.
const GRID_SIZES = "(min-width: 80rem) 30vw, (min-width: 40rem) 46vw, 92vw";

interface ResourceCardProps {
	entry: CatalogEntry;
	// The entry's star count, from the github-stars feature.
	starsNode?: ReactNode;
	// Follows the heading above the grid.
	headingLevel?: "h2" | "h3";
	sizes?: string;
	priority?: boolean;
	// Shares the rows of the grid around it on a wide screen, so that pictures
	// of two sizes end on the same line. Place it with `className`.
	aligned?: boolean;
	className?: string;
}

// The whole card is one link: picture, name, what it is, and the facts that
// decide whether it is worth opening.
export function ResourceCard({
	aligned = false,
	className,
	entry,
	headingLevel: Heading = "h3",
	priority,
	sizes = GRID_SIZES,
	starsNode,
}: ResourceCardProps) {
	const [capture] = getCaptures(entry.slug);
	return (
		<article
			className={cn(
				"min-w-0",
				aligned && "xl:grid xl:grid-rows-subgrid",
				className
			)}
		>
			<Link
				className={cn(
					"group block rounded-md focus-visible:outline-offset-4",
					aligned && "xl:row-span-full xl:grid xl:grid-rows-subgrid"
				)}
				to={entryPath(entry)}
			>
				<PictureFrame
					className={cn(
						"after:transition-[box-shadow] group-hover:after:inset-ring-accent-ink group-active:after:inset-ring-accent-ink",
						aligned && "xl:row-[1/-2] xl:self-end"
					)}
				>
					<EntryPicture entry={entry} priority={priority} sizes={sizes} />
					{capture?.clip ? (
						<CardClip src={clipSource(entry.slug, capture)} />
					) : null}
				</PictureFrame>
				<div className="mt-3.5">
					<div className="flex items-baseline justify-between gap-3">
						<Heading className="min-w-0 text-[17px] leading-6 font-semibold tracking-[-0.012em] break-words transition-colors group-hover:text-accent-ink group-active:text-accent-ink">
							{entry.name}
						</Heading>
						{starsNode}
					</div>
					<p className="mt-0.5 text-[15px] leading-5.5 text-pretty text-ink-2">
						{entry.tagline}
					</p>
					<ul className="mt-2 flex flex-wrap gap-x-4 text-sm leading-5.5 text-muted-foreground">
						{cardFacts(entry).map((fact) => (
							<li key={fact}>{fact}</li>
						))}
					</ul>
				</div>
			</Link>
		</article>
	);
}
