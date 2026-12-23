import type { ReactNode } from "react";

export const searchGroups = [
	"Components",
	"Guidelines",
	"Skills",
	"Inspiration",
] as const;

export type SearchGroup = (typeof searchGroups)[number];

// One row of the palette. Built by the route from other features' data.
export interface SearchableItem {
	href: string;
	group: SearchGroup;
	title: string;
	description: string;
	// A small picture, 4:3.
	picture?: ReactNode;
	// Text to match that is not shown: license, tags, "MCP", "CLI".
	keywords: readonly string[];
	installCommand?: string;
}

export interface SearchSection {
	group: SearchGroup;
	items: readonly SearchableItem[];
}

function scoreWord(item: SearchableItem, word: string): number {
	const title = item.title.toLowerCase();
	const keywords = item.keywords.join(" ").toLowerCase();
	if (title.startsWith(word)) {
		return 60;
	}
	if (title.includes(word)) {
		return 40;
	}
	if (keywords.includes(word)) {
		return 20;
	}
	return item.description.toLowerCase().includes(word) ? 10 : 0;
}

// Zero unless every word matches somewhere.
function scoreItem(item: SearchableItem, words: readonly string[]): number {
	let total = 0;
	for (const word of words) {
		const score = scoreWord(item, word);
		if (score === 0) {
			return 0;
		}
		total += score;
	}
	return total;
}

// Matching items by group. Without a query: everything, in the given order.
// With one: best match first, and the group holding it first.
export function searchItems(
	items: readonly SearchableItem[],
	query: string
): SearchSection[] {
	const words = query.toLowerCase().split(/\s+/u).filter(Boolean);
	const matches = items
		.map((item) => ({
			item,
			score: words.length > 0 ? scoreItem(item, words) : 1,
		}))
		.filter(({ score }) => score > 0);
	return (
		searchGroups
			.map((group) => {
				const hits = matches.filter(({ item }) => item.group === group);
				// Stable: ties keep the catalog order.
				// oxlint-disable-next-line unicorn/no-array-sort -- sorts the fresh array from filter(); toSorted is not in our lib target
				hits.sort((a, b) => b.score - a.score);
				return {
					group,
					items: hits.map(({ item }) => item),
					best: hits[0]?.score ?? 0,
				};
			})
			.filter(({ best }) => best > 0)
			// oxlint-disable-next-line unicorn/no-array-sort -- sorts the fresh array from filter(); toSorted is not in our lib target
			.sort((a, b) => b.best - a.best)
			.map(({ group, items: groupItems }) => ({ group, items: groupItems }))
	);
}
