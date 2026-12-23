import type { DeliveryModel, LibraryKind, PrimitiveBase } from "../constants";
import type { CatalogEntry, ComponentLibrary } from "../schemas";
import { baseLibraryPath, entryPath, librariesBuiltOn } from "./entries";
import { packSkillCount } from "./pack-skills";

export const KIND_LABELS = {
	"full-set": "Full component set",
	unstyled: "Unstyled components",
	animated: "Animated components",
	"css-transitions": "CSS transitions",
} as const satisfies Record<LibraryKind, string>;

// For the row of buttons in the filter bar and for headings.
export const KIND_PLURALS = {
	"full-set": "Full sets",
	unstyled: "Unstyled",
	animated: "Animated",
	"css-transitions": "CSS transitions",
} as const satisfies Record<LibraryKind, string>;

// Inside a sentence: "More animated libraries".
export const KIND_GROUPS = {
	"full-set": "full component sets",
	unstyled: "unstyled libraries",
	animated: "animated libraries",
	"css-transitions": "CSS transition libraries",
} as const satisfies Record<LibraryKind, string>;

export const DELIVERY_LABELS = {
	source: "Copy the source",
	package: "Install a package",
} as const satisfies Record<DeliveryModel, string>;

export const PRIMITIVE_LABELS = {
	"radix-ui": "Radix UI",
	"base-ui": "Base UI",
	"react-aria": "React Aria",
	"ui-sdk": "UI SDK",
} as const satisfies Record<PrimitiveBase, string>;

export function kindLabel({ kinds }: Pick<ComponentLibrary, "kinds">): string {
	// Animate UI is the one library of two kinds.
	return kinds.includes("unstyled") && kinds.includes("animated")
		? "Animated, unstyled components"
		: kinds.map((kind) => KIND_LABELS[kind]).join(", ");
}

function skillCountLabel(count: number): string {
	return count === 1 ? "1 agent skill" : `${count} agent skills`;
}

// Two or three facts under a card title.
export function cardFacts(entry: CatalogEntry): string[] {
	switch (entry.type) {
		case "component": {
			return [
				kindLabel(entry),
				DELIVERY_LABELS[entry.delivery],
				entry.license.label,
			];
		}
		case "skill": {
			return [skillCountLabel(packSkillCount(entry)), entry.license.label];
		}
		default: {
			return [entry.scopeLabel, entry.pricing.label];
		}
	}
}

export interface Fact {
	label: string;
	value: string;
	// Names that replace the plain value, linked when the atlas has a page.
	links?: readonly { label: string; path?: string }[];
	// The upstream page the value was read from.
	sourceUrl?: string;
	note?: string;
}

function libraryLinks(libraries: readonly ComponentLibrary[]) {
	return libraries.map((library) => ({
		label: library.name,
		path: entryPath(library),
	}));
}

// The facts people choose by, for the top of the page.
export function decidingFacts(entry: CatalogEntry): Fact[] {
	const price: Fact = { label: "Price", value: entry.pricing.label };
	switch (entry.type) {
		case "component": {
			const { evidence, license, primitiveBase } = entry;
			return [
				{
					label: "Type",
					value: kindLabel(entry),
					sourceUrl: evidence.styling,
				},
				{
					label: "How you get it",
					value: DELIVERY_LABELS[entry.delivery],
					sourceUrl: evidence.delivery,
				},
				{
					label: "Built on",
					value: "No other component library",
					links: primitiveBase.map((base) => ({
						label: PRIMITIVE_LABELS[base],
						path: baseLibraryPath(base),
					})),
					sourceUrl: evidence.base,
				},
				{
					label: "License",
					value: license.label,
					sourceUrl: license.url,
					note: license.note,
				},
				price,
			];
		}
		case "skill": {
			return [
				{
					label: "Includes",
					value: skillCountLabel(packSkillCount(entry)),
				},
				{ label: "Focus", value: entry.focus },
				{
					label: "License",
					value: entry.license.label,
					sourceUrl: entry.license.url,
					note: entry.license.note,
				},
				price,
			];
		}
		default: {
			return [{ label: "Includes", value: entry.scopeLabel }, price];
		}
	}
}

// Everything else we know, for further down. No fact is in both lists.
export function moreFacts(entry: CatalogEntry): Fact[] {
	const { aiReadiness } = entry;
	const agentFacts: Fact[] = [
		{ label: "MCP server", value: aiReadiness.mcp ?? "None" },
		{
			label: "llms.txt",
			value: aiReadiness.llmsTxt ? "Published" : "None",
			sourceUrl: aiReadiness.llmsTxt ?? undefined,
		},
	];
	if (entry.type !== "component") {
		return agentFacts;
	}
	const builtOnIt = librariesBuiltOn(entry.slug);
	return [
		{ label: "Includes", value: entry.componentCountLabel },
		{ label: "Frameworks", value: entry.frameworks.join(", ") },
		{ label: "Styling", value: entry.styling.join(" or ") },
		...(builtOnIt.length > 0
			? [
					{
						label: "Used by",
						value: "",
						links: libraryLinks(builtOnIt),
					},
				]
			: []),
		{
			label: "shadcn CLI",
			value: aiReadiness.shadcnCli ? "Supported" : "Not supported",
		},
		...agentFacts,
		{
			label: "Agent skill",
			value:
				aiReadiness.skill ??
				(aiReadiness.skillInstallCmd ? "Published" : "None"),
		},
	];
}
