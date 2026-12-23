import { Link } from "@tanstack/react-router";

import type { GuidelineSummary } from "../lib/guidelines";

interface GuidelineRowProps {
	guideline: GuidelineSummary;
	headingLevel?: "h2" | "h3";
}

// A guideline as a line of type: its name, what it suits and whose it is.
export function GuidelineRow({
	guideline,
	headingLevel: Heading = "h3",
}: GuidelineRowProps) {
	return (
		<Link
			className="group grid gap-x-8 gap-y-1 rounded-md py-5 md:grid-cols-2 md:items-baseline md:py-6"
			to={guideline.path}
		>
			<Heading className="text-[clamp(24px,2.2vw,34px)] leading-[1.15] font-semibold tracking-[-0.032em] text-balance transition-colors group-hover:text-accent-ink group-active:text-accent-ink">
				{guideline.name}
			</Heading>
			<span>
				<span className="block text-[17px] leading-6.5 text-pretty">
					{guideline.suits}
				</span>
				<span className="block text-[15px] leading-6 text-muted-foreground">
					{guideline.origin}
				</span>
			</span>
		</Link>
	);
}
