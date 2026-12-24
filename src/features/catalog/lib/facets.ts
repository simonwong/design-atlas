import type { CatalogEntry, EntryType } from "../schemas";
import { agentOptions, baseOptions, siteAgentOptions } from "../search-params";
import type { FacetSearch } from "../search-params";
import { byPopularity, catalogEntries } from "./entries";
import {
	cardFacts,
	DELIVERY_LABELS,
	KIND_LABELS,
	PRIMITIVE_LABELS,
} from "./labels";
import { packSkillGroups } from "./pack-skills";

interface FacetOption {
	value: string;
	label: string;
}

interface Facet {
	key: string;
	label: string;
	options: readonly FacetOption[];
	// Option values this entry has. An entry matches when it has any of the
	// selected ones.
	valuesOf: (entry: CatalogEntry) => readonly string[];
}

export interface FacetOptionView extends FacetOption {
	// Results if this option were selected, given the other facets.
	count: number;
	selected: boolean;
	disabled: boolean;
}

export interface FacetView {
	key: string;
	label: string;
	options: readonly FacetOptionView[];
}

export interface ActiveFilter {
	key: string;
	value: string;
	label: string;
}

const AGENT_LABELS = {
	"shadcn-cli": "shadcn CLI",
	mcp: "MCP server",
	"llms-txt": "llms.txt",
	skill: "Agent skill",
} as const satisfies Record<(typeof agentOptions)[number], string>;

function agentValues({ aiReadiness }: CatalogEntry): string[] {
	const available = {
		"shadcn-cli": aiReadiness.shadcnCli,
		mcp: aiReadiness.mcp !== null,
		"llms-txt": aiReadiness.llmsTxt !== null,
		skill: Boolean(aiReadiness.skillInstallCmd ?? aiReadiness.skill),
	};
	return agentOptions.filter((option) => available[option]);
}

function agentFacet(options: readonly (typeof agentOptions)[number][]): Facet {
	return {
		key: "agent",
		label: "Agent access",
		options: options.map((value) => ({ value, label: AGENT_LABELS[value] })),
		valuesOf: agentValues,
	};
}

const pricingFacet: Facet = {
	key: "pricing",
	label: "Pricing",
	options: [
		{ value: "free", label: "Free" },
		{ value: "freemium", label: "Free with a paid tier" },
	],
	valuesOf: ({ pricing }) => [pricing.model],
};

// The first facet of each list is the row of buttons in the filter bar.
export const facetsByType: Record<EntryType, readonly [Facet, ...Facet[]]> = {
	component: [
		{
			key: "type",
			label: "Type",
			options: Object.entries(KIND_LABELS).map(([value, label]) => ({
				value,
				label,
			})),
			valuesOf: (entry) => (entry.type === "component" ? entry.kinds : []),
		},
		{
			key: "delivery",
			label: "How you get it",
			options: Object.entries(DELIVERY_LABELS).map(([value, label]) => ({
				value,
				label,
			})),
			valuesOf: (entry) => (entry.type === "component" ? [entry.delivery] : []),
		},
		{
			key: "license",
			label: "License",
			options: [
				{ value: "mit", label: "MIT" },
				{ value: "apache-2.0", label: "Apache-2.0" },
				{ value: "commons-clause", label: "MIT + Commons Clause" },
				{ value: "source-available", label: "Source-available" },
			],
			valuesOf: (entry) => ("license" in entry ? [entry.license.kind] : []),
		},
		{
			key: "base",
			label: "Built on",
			options: baseOptions.map((value) => ({
				value,
				label: value === "none" ? "No other library" : PRIMITIVE_LABELS[value],
			})),
			valuesOf: (entry) => {
				if (entry.type !== "component") {
					return [];
				}
				return entry.primitiveBase.length > 0 ? entry.primitiveBase : ["none"];
			},
		},
		agentFacet(agentOptions),
		pricingFacet,
	],
	skill: [
		{
			key: "use",
			label: "Use case",
			options: [
				{ value: "foundations", label: "UI foundations" },
				{ value: "motion", label: "Motion" },
				{ value: "art-direction", label: "Art direction" },
				{ value: "diagrams", label: "Diagrams" },
			],
			valuesOf: (entry) => (entry.type === "skill" ? entry.useCases : []),
		},
		agentFacet(siteAgentOptions),
		pricingFacet,
	],
	inspiration: [
		{
			key: "format",
			label: "Format",
			options: [
				{ value: "app-flows", label: "App flows" },
				{ value: "websites", label: "Websites" },
				{ value: "motion", label: "Motion" },
				{ value: "branding", label: "Logos & icons" },
				{ value: "cta-sections", label: "CTAs" },
				{ value: "sound", label: "Sound" },
			],
			valuesOf: (entry) => (entry.type === "inspiration" ? entry.formats : []),
		},
		agentFacet(siteAgentOptions),
		pricingFacet,
	],
};

export function selectedValues(search: FacetSearch, key: string): string[] {
	return search[key]?.split(",") ?? [];
}

function matchesFacet(
	entry: CatalogEntry,
	facet: Facet,
	selected: readonly string[]
): boolean {
	return (
		selected.length === 0 ||
		facet.valuesOf(entry).some((value) => selected.includes(value))
	);
}

function matchesQuery(entry: CatalogEntry, query: string | undefined): boolean {
	if (!query) {
		return true;
	}
	const text = [
		entry.name,
		entry.tagline,
		...entry.tags,
		...cardFacts(entry),
		...(entry.type === "component"
			? [
					...entry.kinds.map((kind) => KIND_LABELS[kind]),
					...entry.frameworks,
					...entry.styling,
					...entry.primitiveBase.map((base) => PRIMITIVE_LABELS[base]),
				]
			: []),
		...(entry.type === "skill"
			? packSkillGroups(entry).flatMap(({ skills }) =>
					skills.map(({ name }) => name)
				)
			: []),
	]
		.join(" ")
		.toLowerCase();
	return query
		.toLowerCase()
		.split(/\s+/u)
		.every((word) => text.includes(word));
}

// Any selected option within a facet, all facets together. The latest entries
// come first, unless the search asks for the popular ones.
export function filterEntries(
	type: EntryType,
	search: FacetSearch
): CatalogEntry[] {
	const entries = catalogEntries.filter(
		(entry) =>
			entry.type === type &&
			matchesQuery(entry, search.q) &&
			facetsByType[type].every((facet) =>
				matchesFacet(entry, facet, selectedValues(search, facet.key))
			)
	);
	return search.sort === "popular" ? byPopularity(entries) : entries;
}

export function facetViews(type: EntryType, search: FacetSearch): FacetView[] {
	return facetsByType[type].map((facet) => {
		const selected = selectedValues(search, facet.key);
		const others = filterEntries(type, { ...search, [facet.key]: undefined });
		// Leaves out options that no entry of the section has, whatever the
		// filters. One picked through the URL stays, so it can be turned off.
		const used = new Set([
			...selected,
			...catalogEntries
				.filter((entry) => entry.type === type)
				.flatMap((entry) => facet.valuesOf(entry)),
		]);
		const options = facet.options.filter(({ value }) => used.has(value));
		return {
			key: facet.key,
			label: facet.label,
			options: options.map((option) => {
				const count = others.filter((entry) =>
					facet.valuesOf(entry).includes(option.value)
				).length;
				const isSelected = selected.includes(option.value);
				return {
					...option,
					count,
					selected: isSelected,
					// A selected option stays clickable, so it can be turned off.
					disabled: count === 0 && !isSelected,
				};
			}),
		};
	});
}

// Moves the key to the end when it gains a value: the order of the search
// object is the order in which filters were added.
export function toggleFilter(
	search: FacetSearch,
	key: string,
	value: string
): FacetSearch {
	const { [key]: _current, ...rest } = search;
	const selected = selectedValues(search, key);
	if (!selected.includes(value)) {
		return { ...rest, [key]: [...selected, value].join(",") };
	}
	const remaining = selected.filter((item) => item !== value).join(",");
	return remaining ? { ...search, [key]: remaining } : rest;
}

// The order is not a filter, so it stays.
export function clearFilters({ sort }: FacetSearch): FacetSearch {
	return sort ? { sort } : {};
}

export function setSort(
	search: FacetSearch,
	sort: string | undefined
): FacetSearch {
	const { sort: _current, ...rest } = search;
	return sort ? { ...rest, sort } : rest;
}

export function setQuery(search: FacetSearch, query: string): FacetSearch {
	const { q: _current, ...rest } = search;
	return query.trim() ? { ...rest, q: query.trim() } : rest;
}

// In the order they were added.
export function activeFilters(
	type: EntryType,
	search: FacetSearch
): ActiveFilter[] {
	return Object.keys(search).flatMap((key) => {
		if (key === "q" && search.q) {
			return [{ key, value: search.q, label: `“${search.q}”` }];
		}
		const facet = facetsByType[type].find((item) => item.key === key);
		return selectedValues(search, key).flatMap((value) => {
			const option = facet?.options.find((item) => item.value === value);
			return option ? [{ key, value, label: option.label }] : [];
		});
	});
}

export function removeFilter(
	search: FacetSearch,
	{ key, value }: Pick<ActiveFilter, "key" | "value">
): FacetSearch {
	return key === "q" ? setQuery(search, "") : toggleFilter(search, key, value);
}

export function removeLastFilter(
	type: EntryType,
	search: FacetSearch
): FacetSearch {
	const last = activeFilters(type, search).at(-1);
	return last ? removeFilter(search, last) : search;
}

// What `seo()` needs for a section index. Facet combinations share the plain
// page's canonical. Free-text searches and empty results are noindex pages, and
// those point at themselves.
export function sectionSeo(
	type: EntryType,
	path: string,
	search: FacetSearch
): { path: string; noindex: boolean } {
	const noindex = Boolean(search.q) || filterEntries(type, search).length === 0;
	if (!noindex) {
		return { path, noindex };
	}
	const keys = [...facetsByType[type].map(({ key }) => key), "q"];
	const params = new URLSearchParams(
		keys.flatMap((key) => {
			const value = search[key];
			return value ? [[key, value]] : [];
		})
	);
	return { path: `${path}?${params}`, noindex };
}
