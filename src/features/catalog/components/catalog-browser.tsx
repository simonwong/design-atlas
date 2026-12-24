import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

import { sectionHeadingClass } from "@/components/atlas";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import {
	activeFilters,
	clearFilters,
	facetViews,
	filterEntries,
	removeFilter,
	removeLastFilter,
	setQuery,
	setSort,
	toggleFilter,
} from "../lib/facets";
import type { CatalogEntry, EntryType } from "../schemas";
import type { FacetSearch } from "../search-params";
import { FacetBar } from "./facet-bar";
import { SortMenu } from "./sort-menu";

const NOUNS = {
	component: ["library", "libraries"],
	skill: ["skill pack", "skill packs"],
	inspiration: ["source", "sources"],
} as const satisfies Record<EntryType, readonly [string, string]>;

// Inspiration sources have no stars to sort by.
const SORTABLE = {
	component: true,
	skill: true,
	inspiration: false,
} as const satisfies Record<EntryType, boolean>;

const LAYOUTS = {
	component:
		"grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 md:gap-y-14 xl:grid-cols-3",
	// Four skill packs make a 2 × 2 grid, without a lone card.
	skill: "grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 md:gap-y-14",
	inspiration: "divide-y border-y",
} as const satisfies Record<EntryType, string>;

interface CatalogBrowserProps {
	type: EntryType;
	// Validated search params of the route.
	search: FacetSearch;
	onSearchChange: (search: FacetSearch) => void;
	// Composed by the route, which may use other features.
	renderCard: (entry: CatalogEntry, index: number) => ReactNode;
}

// Filter bar and results of one section. The URL holds all of its state.
export function CatalogBrowser({
	onSearchChange,
	renderCard,
	search,
	type,
}: CatalogBrowserProps) {
	const entries = filterEntries(type, search);
	const filters = activeFilters(type, search);
	const [singular, plural] = NOUNS[type];
	const resultLabel = `${entries.length} ${entries.length === 1 ? singular : plural}`;

	const resultsRef = useRef<HTMLHeadingElement>(null);
	const chipsRef = useRef<HTMLUListElement>(null);
	// Position of a filter whose button is about to disappear. Once the new
	// results are on screen, focus goes to the filter that took its place, or to
	// the result count when none is left.
	const removedAt = useRef<number | null>(null);

	useEffect(() => {
		if (removedAt.current === null) {
			return;
		}
		const chips = [
			...(chipsRef.current?.querySelectorAll<HTMLElement>("[data-chip]") ?? []),
		];
		const next = chips[removedAt.current] ?? chips.at(-1) ?? resultsRef.current;
		next?.focus();
		removedAt.current = null;
		// oxlint-disable-next-line react/exhaustive-effect-dependencies -- runs after the URL, and with it the list, has changed
	}, [search]);

	function clearFrom(index: number, next: FacetSearch) {
		removedAt.current = index;
		onSearchChange(next);
	}

	return (
		<>
			<FacetBar
				activeCount={filters.length}
				facets={facetViews(type, search)}
				onClear={(key) => {
					onSearchChange(
						key ? { ...search, [key]: undefined } : clearFilters(search)
					);
				}}
				onQueryChange={(query) => {
					onSearchChange(setQuery(search, query));
				}}
				onToggle={(key, value) => {
					onSearchChange(toggleFilter(search, key, value));
				}}
				query={search.q ?? ""}
				resultLabel={resultLabel}
			/>
			<div className="page-shell pb-20 md:pb-28">
				{/* Always one line high, so the results stay put. Filters that do not
				    fit scroll sideways. */}
				<div className="flex h-13 items-center gap-x-3 text-[15px]">
					<h2
						className="shrink-0 font-medium tabular-nums"
						ref={resultsRef}
						tabIndex={-1}
					>
						{resultLabel}
					</h2>
					<output aria-live="polite" className="sr-only">
						{resultLabel}
					</output>
					{filters.length > 0 && entries.length > 0 ? (
						<ul
							className="relative -my-1 flex min-w-0 scroll-fade-x [scrollbar-width:none] items-center gap-1.5 overflow-x-auto overscroll-x-contain p-1 max-sm:-mr-5 max-sm:pr-5"
							ref={chipsRef}
						>
							{filters.map((filter, index) => (
								<li className="shrink-0" key={`${filter.key}-${filter.value}`}>
									<button
										aria-label={`Remove filter ${filter.label}`}
										className="flex h-8 max-w-60 items-center gap-1.5 rounded-full bg-accent-tint px-3 text-sm text-accent-ink transition-colors hover:bg-well hover:text-foreground active:bg-well active:text-foreground pointer-coarse:h-10"
										data-chip=""
										onClick={() => {
											clearFrom(index, removeFilter(search, filter));
										}}
										type="button"
									>
										<span className="truncate">{filter.label}</span>
										<HugeiconsIcon
											aria-hidden="true"
											className="size-3.5 shrink-0"
											icon={Cancel01Icon}
											strokeWidth={2}
										/>
									</button>
								</li>
							))}
							<li className="shrink-0">
								<Button
									className="pointer-coarse:h-10"
									onClick={() => {
										clearFrom(0, clearFilters(search));
									}}
									size="sm"
									variant="ghost"
								>
									Clear all filters
								</Button>
							</li>
						</ul>
					) : null}
					{SORTABLE[type] && entries.length > 1 ? (
						<div className="ml-auto shrink-0">
							<SortMenu
								onSortChange={(sort) => {
									onSearchChange(setSort(search, sort));
								}}
								sort={search.sort}
							/>
						</div>
					) : null}
				</div>
				{entries.length > 0 ? (
					<ul className={cn("mt-1", LAYOUTS[type])}>
						{entries.map((entry, index) => (
							<li className="min-w-0" key={entry.id}>
								{renderCard(entry, index)}
							</li>
						))}
					</ul>
				) : (
					<div className="flex flex-col items-start gap-6 py-14 md:py-20">
						<h2 className={sectionHeadingClass}>
							No {plural} match these filters
						</h2>
						<p className="max-w-[52ch] text-base leading-relaxed text-ink-2">
							Active: {filters.map(({ label }) => label).join(", ")}. Remove one
							to widen the results.
						</p>
						<div className="flex flex-wrap gap-3">
							<Button
								onClick={() => {
									clearFrom(filters.length, removeLastFilter(type, search));
								}}
							>
								Remove last filter
							</Button>
							<Button
								onClick={() => {
									clearFrom(0, clearFilters(search));
								}}
								variant="outline"
							>
								Clear all filters
							</Button>
						</div>
					</div>
				)}
			</div>
		</>
	);
}
