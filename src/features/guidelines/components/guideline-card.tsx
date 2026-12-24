import { Link } from "@tanstack/react-router";
import type { CSSProperties } from "react";

import { pictureFrameClass } from "@/components/atlas";
import { cn } from "@/lib/utils";

import { getGuideline } from "../lib/guidelines";
import type { GuidelineSummary } from "../lib/guidelines";
import { cssVariables, distinctColors } from "../lib/tokens";
import { GuidelineVignette } from "./guideline-vignette";

interface GuidelineCardProps {
	guideline: GuidelineSummary;
	headingLevel?: "h2" | "h3";
}

// Link to a guideline. The picture shows a small screen in the system's own style
// over a strip of its colors.
export function GuidelineCard({
	guideline,
	headingLevel: Heading = "h3",
}: GuidelineCardProps) {
	const tokens = getGuideline(guideline.slug)?.tokens;
	return (
		<article className="min-w-0">
			<Link
				className="group block rounded-md focus-visible:outline-offset-4"
				to={guideline.path}
			>
				{tokens ? (
					<div
						aria-hidden="true"
						className={cn(
							pictureFrameClass,
							"@container after:transition-[box-shadow] group-hover:after:inset-ring-accent-ink group-active:after:inset-ring-accent-ink"
						)}
					>
						{/* The guideline's colors start here, so the frame keeps the site's. */}
						<div
							className="absolute inset-0 flex flex-col bg-background leading-tight text-foreground [--spacing:1cqw]"
							style={
								{
									...Object.fromEntries(cssVariables(tokens)),
									fontFamily: "var(--font-sans)",
								} as CSSProperties
							}
						>
							<div className="relative min-h-0 flex-1 overflow-hidden">
								<GuidelineVignette pattern={tokens.navigation.pattern} />
							</div>
							<div className="flex h-7 shrink-0">
								{distinctColors(tokens).map((hex) => (
									<span
										className={cn(
											"flex-1 ring-1 ring-inset",
											// An edge for swatches as light, or dark, as the plate.
											tokens.scheme === "light"
												? "ring-black/10"
												: "ring-white/15"
										)}
										key={hex}
										style={{ backgroundColor: hex }}
									/>
								))}
							</div>
						</div>
					</div>
				) : null}
				<Heading className="mt-3.5 text-[17px] leading-6 font-semibold tracking-[-0.012em] transition-colors group-hover:text-accent-ink group-active:text-accent-ink">
					{guideline.name}
				</Heading>
				<p className="mt-0.5 text-[15px] leading-5.5 text-pretty text-ink-2">
					{guideline.suits}
				</p>
				<p className="mt-2 text-sm leading-5.5 text-muted-foreground">
					{guideline.origin}
				</p>
			</Link>
		</article>
	);
}
