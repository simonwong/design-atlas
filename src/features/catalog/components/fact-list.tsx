import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "@tanstack/react-router";
import { Fragment } from "react";

import { bodyLinkClass } from "@/components/atlas";

import type { Fact } from "../lib/labels";

function SourceArrow({ label, sourceUrl }: Fact) {
	return sourceUrl ? (
		<a
			aria-label={`${label}: upstream source (opens in a new tab)`}
			className="touch-target ml-1 inline-grid size-5 place-items-center rounded-sm align-text-bottom text-muted-foreground transition-colors hover:text-accent-ink active:text-accent-ink"
			href={sourceUrl}
			rel="noopener noreferrer"
			target="_blank"
		>
			<HugeiconsIcon
				aria-hidden="true"
				className="size-4"
				icon={ArrowUpRight01Icon}
				strokeWidth={1.8}
			/>
		</a>
	) : null;
}

// The arrow stays on the line of the last word.
function FactValue({ fact }: { fact: Fact }) {
	const { links, value } = fact;
	if (!links || links.length === 0) {
		const lastWord = value.lastIndexOf(" ") + 1;
		return (
			<>
				{value.slice(0, lastWord)}
				<span className="whitespace-nowrap">
					{value.slice(lastWord)}
					<SourceArrow {...fact} />
				</span>
			</>
		);
	}
	return links.map(({ label, path }, index) => {
		const isLast = index === links.length - 1;
		return (
			<Fragment key={label}>
				<span className="whitespace-nowrap">
					{path ? (
						<Link className={bodyLinkClass} to={path}>
							{label}
						</Link>
					) : (
						label
					)}
					{isLast ? <SourceArrow {...fact} /> : ","}
				</span>
				{/* Outside the span, so that a line can end here. */}
				{isLast ? null : " "}
			</Fragment>
		);
	});
}

// Label and value pairs. The arrow after a value opens the upstream page it was
// read from.
export function FactList({ facts }: { facts: readonly Fact[] }) {
	return (
		<dl className="text-[15px] leading-5.5">
			{facts.map((fact) => (
				<div
					className="grid grid-cols-[7.75rem_minmax(0,1fr)] gap-x-3 py-1.25"
					key={fact.label}
				>
					<dt className="text-muted-foreground">{fact.label}</dt>
					<dd>
						<FactValue fact={fact} />
						{fact.note ? (
							<p className="mt-0.5 text-sm leading-5 text-pretty text-muted-foreground">
								{fact.note}
							</p>
						) : null}
					</dd>
				</div>
			))}
		</dl>
	);
}
