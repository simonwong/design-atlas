import { Link } from "@tanstack/react-router";

import { entryPath } from "../lib/entries";
import { cardFacts } from "../lib/labels";
import type { InspirationSource } from "../schemas";

interface SourceRowProps {
	entry: InspirationSource;
	headingLevel?: "h2" | "h3";
}

// An inspiration source as a line of type. These sites show other people's
// work, so the atlas has no picture of them.
export function SourceRow({
	entry,
	headingLevel: Heading = "h3",
}: SourceRowProps) {
	return (
		<article>
			<Link
				className="group grid grid-cols-1 gap-x-8 gap-y-1 rounded-md py-5 md:grid-cols-3 md:items-baseline md:py-6"
				to={entryPath(entry)}
			>
				<Heading className="min-w-0 text-[clamp(26px,2.4vw,36px)] leading-[1.15] font-semibold tracking-[-0.032em] wrap-anywhere transition-colors group-hover:text-accent-ink group-active:text-accent-ink">
					{entry.name}
				</Heading>
				<p className="text-[17px] leading-6.5 text-pretty">{entry.tagline}</p>
				<ul className="text-[15px] leading-6.5 text-muted-foreground max-md:mt-1">
					{cardFacts(entry).map((fact) => (
						<li key={fact}>{fact}</li>
					))}
				</ul>
			</Link>
		</article>
	);
}
