import { describe, expect, it } from "vitest";

import {
	componentSearchSchema,
	inspirationSearchSchema,
	skillSearchSchema,
} from "../search-params";
import { catalogEntries, getRepoSnapshot } from "./entries";
import {
	activeFilters,
	clearFilters,
	facetViews,
	filterEntries,
	removeLastFilter,
	sectionSeo,
	setQuery,
	setSort,
	toggleFilter,
} from "./facets";

function slugs(search: Record<string, string>) {
	return filterEntries("component", search).map(({ slug }) => slug);
}

function option(search: Record<string, string>, key: string, value: string) {
	return facetViews("component", search)
		.find((facet) => facet.key === key)
		?.options.find((item) => item.value === value);
}

function formats(search: Record<string, string>) {
	return facetViews("inspiration", search)[0]?.options.map(
		({ value }) => value
	);
}

describe("search params", () => {
	it("keeps valid values in order and drops the rest", () => {
		expect(
			componentSearchSchema.parse({ delivery: "package,bogus,source,package" })
		).toMatchObject({ delivery: "package,source" });
	});

	it.each([
		{ delivery: "bogus" },
		{ delivery: 3 },
		{ delivery: ["package"] },
		{ q: "  " },
		{ q: {} },
	])("treats %o as no filter", (raw) => {
		const search = componentSearchSchema.parse(raw);
		expect(Object.values(search).filter(Boolean)).toStrictEqual([]);
	});

	it.each([skillSearchSchema, inspirationSearchSchema])(
		"drops agent options the section does not offer",
		(schema) => {
			expect(schema.parse({ agent: "shadcn-cli,mcp,skill" }).agent).toBe("mcp");
			expect(schema.parse({ agent: "shadcn-cli" }).agent).toBeUndefined();
		}
	);

	it("accepts a query the router parsed as a number", () => {
		expect(inspirationSearchSchema.parse({ q: 3 }).q).toBe("3");
	});
});

describe(filterEntries, () => {
	it("combines options of one facet with OR", () => {
		const full = slugs({ type: "ready-made" });
		const unstyled = slugs({ type: "unstyled" });
		expect(full.length).toBeGreaterThan(0);
		expect(unstyled.length).toBeGreaterThan(0);
		expect(new Set(slugs({ type: "ready-made,unstyled" }))).toStrictEqual(
			new Set([...full, ...unstyled])
		);
	});

	it("finds a library under each of its kinds", () => {
		expect(slugs({ type: "unstyled" })).toContain("animate-ui");
		expect(slugs({ type: "motion" })).toContain("animate-ui");
	});

	it("finds a library by a base the atlas has no page for", () => {
		expect(slugs({ base: "ui-sdk" })).toStrictEqual(["gelatin-ui"]);
		expect(slugs({ base: "none" })).not.toContain("gelatin-ui");
	});

	it("combines facets with AND", () => {
		const both = slugs({ delivery: "package", license: "apache-2.0" });
		expect(both).toStrictEqual(["react-aria", "heroui"]);
	});

	it("counts an agent skill with or without a public install command", () => {
		const withSkill = slugs({ agent: "skill" });
		expect(withSkill).toStrictEqual(
			expect.arrayContaining(["boardui", "bencho"])
		);
		expect(withSkill).not.toContain("rare-ui");
	});

	it("needs every word of the query", () => {
		expect(slugs({ q: "boardui" })).toStrictEqual(["boardui"]);
		expect(slugs({ q: "commons clause" })).toContain("react-bits");
		expect(slugs({ q: "commons zebra" })).toStrictEqual([]);
	});

	it("returns only the section's entries", () => {
		const total = (["component", "skill", "inspiration"] as const).map(
			(type) => filterEntries(type, {}).length
		);
		expect(total).toStrictEqual([16, 4, 5]);
		expect(catalogEntries).toHaveLength(25);
	});
});

describe("order", () => {
	it("shows the latest entries first by default", () => {
		const ids = filterEntries("component", {}).map(({ id }) => id);
		// oxlint-disable-next-line unicorn/no-array-sort -- sorts a copy; toSorted is not in our lib target
		expect(ids).toStrictEqual([...ids].sort((a, b) => b.localeCompare(a)));
		expect(ids[0]).toBe("C-016");
	});

	it("puts the most stars first on request, without a repository last", () => {
		const entries = filterEntries("component", { sort: "popular" });
		const stars = entries.map((entry) => getRepoSnapshot(entry)?.stars ?? -1);
		// oxlint-disable-next-line unicorn/no-array-sort -- sorts a copy; toSorted is not in our lib target
		expect(stars).toStrictEqual([...stars].sort((a, b) => b - a));
		expect(entries.at(-1)?.slug).toBe("gelatin-ui");
		expect(entries).toHaveLength(filterEntries("component", {}).length);
	});

	it("is no filter: it is not listed and outlives clearing", () => {
		const search = { license: "mit", sort: "popular" };
		expect(
			activeFilters("component", search).map(({ key }) => key)
		).toStrictEqual(["license"]);
		expect(clearFilters(search)).toStrictEqual({ sort: "popular" });
		expect(setSort(search, undefined)).toStrictEqual({ license: "mit" });
		expect(sectionSeo("component", "/components", search)).toStrictEqual({
			path: "/components",
			noindex: false,
		});
	});

	it("ignores an unknown order in the URL", () => {
		expect(componentSearchSchema.parse({ sort: "x" }).sort).toBeUndefined();
	});
});

describe(facetViews, () => {
	it("counts what each option would return given the other facets", () => {
		const search = { license: "apache-2.0" };
		for (const { count, value } of facetViews("component", search)[0]
			?.options ?? []) {
			expect(count).toBe(slugs({ ...search, type: value }).length);
		}
	});

	it("leaves out options that no entry has, except a selected one", () => {
		expect(formats({})).not.toContain("motion");
		expect(formats({ format: "sound" })).toContain("websites");
		expect(formats({ format: "motion" })).toContain("motion");
	});

	it("disables options without results, except a selected one", () => {
		const search = { license: "apache-2.0" };
		expect(option(search, "delivery", "source")).toMatchObject({
			count: 0,
			disabled: true,
		});
		expect(
			option({ ...search, delivery: "source" }, "delivery", "source")
		).toMatchObject({ count: 0, selected: true, disabled: false });
	});
});

describe("changing filters", () => {
	it("adds, extends and removes values", () => {
		const one = toggleFilter({}, "delivery", "package");
		const two = toggleFilter(one, "delivery", "source");
		expect(two).toStrictEqual({ delivery: "package,source" });
		expect(toggleFilter(two, "delivery", "package")).toStrictEqual({
			delivery: "source",
		});
		expect(toggleFilter(one, "delivery", "package")).toStrictEqual({});
	});

	it("undoes the filter added last, whichever facet it is in", () => {
		let search = toggleFilter({}, "license", "mit");
		search = toggleFilter(search, "delivery", "package");
		search = toggleFilter(search, "license", "apache-2.0");
		expect(
			activeFilters("component", search)
				.map(({ value }) => value)
				.at(-1)
		).toBe("apache-2.0");
		expect(removeLastFilter("component", search)).toStrictEqual({
			delivery: "package",
			license: "mit",
		});
		expect(removeLastFilter("component", setQuery(search, "x"))).toStrictEqual(
			search
		);
		expect(removeLastFilter("component", {})).toStrictEqual({});
	});
});

describe(sectionSeo, () => {
	it("points facet combinations at the plain page", () => {
		expect(
			sectionSeo("component", "/components", { delivery: "package" })
		).toStrictEqual({ path: "/components", noindex: false });
	});

	it("keeps searches and empty results out of the index", () => {
		expect(
			sectionSeo("component", "/components", { q: "mcp", delivery: "package" })
		).toStrictEqual({
			path: "/components?delivery=package&q=mcp",
			noindex: true,
		});
		expect(
			sectionSeo("component", "/components", {
				license: "apache-2.0",
				delivery: "source",
			}).noindex
		).toBeTruthy();
	});
});
