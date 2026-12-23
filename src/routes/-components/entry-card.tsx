import { getRepoSnapshot, ResourceCard } from "@/features/catalog";
import type { CatalogEntry } from "@/features/catalog";
import { StarCount } from "@/features/github-stars";

export function EntryStars({
	entry,
	variant,
}: {
	entry: CatalogEntry;
	variant: "compact" | "full";
}) {
	const snapshot = getRepoSnapshot(entry);
	return snapshot ? (
		<StarCount
			repo={snapshot.repo}
			snapshot={snapshot.stars}
			snapshotDate={snapshot.fetchedAt}
			variant={variant}
		/>
	) : null;
}

type EntryCardProps = Omit<Parameters<typeof ResourceCard>[0], "starsNode">;

// A catalog card with its star count. Lives with the routes because it combines
// two features.
export function EntryCard(props: EntryCardProps) {
	return (
		<ResourceCard
			{...props}
			starsNode={<EntryStars entry={props.entry} variant="compact" />}
		/>
	);
}
