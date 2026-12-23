import { StarIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "@tanstack/react-query";

import { cn } from "@/lib/utils";

import { githubStarsQueryOptions } from "../github-stars.queries";
import { formatStars, formatStarsCompact } from "../lib/format-stars";

interface StarCountProps {
	// "owner/repo", as in the catalog.
	repo: string;
	// Count from the build, shown until a live one arrives.
	snapshot: number;
	// compact: ★ 131.3k, for cards. full: 131,325 stars.
	variant: "compact" | "full";
	// Day the snapshot was taken, for the tooltip of the full variant.
	snapshotDate?: string;
	className?: string;
}

export function StarCount({
	className,
	repo,
	snapshot,
	snapshotDate,
	variant,
}: StarCountProps) {
	const { data } = useQuery(githubStarsQueryOptions());
	const count = data?.counts[repo] ?? snapshot;
	const isLive = data?.source === "live";
	if (variant === "compact") {
		return (
			<span
				className={cn(
					"inline-flex items-center gap-1 font-sans text-[13px] leading-6 whitespace-nowrap tabular-nums",
					className
				)}
			>
				<HugeiconsIcon
					aria-hidden="true"
					className="size-3.5 shrink-0"
					fill="currentColor"
					icon={StarIcon}
					strokeWidth={1.5}
				/>
				{formatStarsCompact(count)}
				<span className="sr-only">GitHub stars</span>
			</span>
		);
	}
	const origin = isLive
		? `Live count from GitHub, ${repo}`
		: `${repo}${snapshotDate ? `, counted on ${snapshotDate}` : ""}`;
	return (
		<span
			className={cn("whitespace-nowrap tabular-nums", className)}
			title={origin}
		>
			{formatStars(count)} {count === 1 ? "star" : "stars"}
		</span>
	);
}
