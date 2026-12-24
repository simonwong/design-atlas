import { describe, expect, it } from "vitest";

import {
	componentSearchSchema,
	inspirationSearchSchema,
} from "../search-params";
import { catalogEntries } from "./entries";
import {
	activeFilters,
	facetViews,
	filterEntries,
	removeLastFilter,
	sectionSeo,
	setQuery,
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
		expect(both).toStrictEqual(["heroui", "react-aria"]);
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
		expect(total).toStrictEqual([16, 4, 6]);
		expect(catalogEntries).toHaveLength(26);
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
