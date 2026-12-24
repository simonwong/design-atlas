import {
	cardFacts,
	catalogEntries,
	entryPath,
	EntryThumbnail,
	packSkillGroups,
} from "@/features/catalog";
import type { CatalogEntry } from "@/features/catalog";
import { getGuideline, guidelines } from "@/features/guidelines";
import { CommandPalette } from "@/features/search";
import type { SearchableItem } from "@/features/search";

const GROUPS = {
	component: "Components",
	skill: "Skills",
	inspiration: "Inspiration",
} as const satisfies Record<CatalogEntry["type"], SearchableItem["group"]>;

function GuidelineColors({ slug }: { slug: string }) {
	const colors = getGuideline(slug)?.tokens.colors;
	return colors ? (
		<span
			className="grid size-full place-items-center"
			style={{ backgroundColor: colors.background.hex }}
		>
			<span
				className="text-base font-semibold"
				style={{ color: colors.primary.hex }}
			>
				Aa
			</span>
		</span>
	) : null;
}

function entryItem(entry: CatalogEntry): SearchableItem {
	const { aiReadiness, tags } = entry;
	return {
		href: entryPath(entry),
		group: GROUPS[entry.type],
		title: entry.name,
		description: entry.tagline,
		picture: <EntryThumbnail entry={entry} />,
		installCommand:
			"installCommand" in entry ? entry.installCommand : undefined,
		keywords: [
			...tags,
			...cardFacts(entry),
			entry.pricing.label,
			...("installCommand" in entry ? ["CLI", entry.installCommand] : []),
			...(entry.type === "component" ? entry.frameworks : []),
			...(entry.type === "skill"
				? packSkillGroups(entry).flatMap(({ skills }) =>
						skills.map(({ name }) => name)
					)
				: []),
			...(aiReadiness.shadcnCli ? ["shadcn CLI"] : []),
			...(aiReadiness.mcp ? ["MCP server"] : []),
			...(aiReadiness.llmsTxt ? ["llms.txt"] : []),
		],
	};
}

const items: readonly SearchableItem[] = [
	...catalogEntries.map(entryItem),
	...guidelines.map(({ name, origin, path, slug, suits, tagline }) => ({
		href: path,
		group: "Guidelines" as const,
		title: name,
		description: suits,
		picture: <GuidelineColors slug={slug} />,
		keywords: [origin, tagline, "DESIGN.md", "design tokens"],
	})),
];

interface SearchPaletteProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

// The palette fed with every page of the atlas. Loaded on demand by the root
// route, which is why this is the default export.
export default function SearchPalette(props: SearchPaletteProps) {
	return <CommandPalette items={items} {...props} />;
}
