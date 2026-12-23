import { describe, expect, it } from "vitest";

import { isInSection, primaryNav } from "./site";

function sectionsOf(pathname: string) {
	return primaryNav
		.filter((section) => isInSection(section, pathname))
		.map(({ label }) => label);
}

describe(isInSection, () => {
	it.each([
		["/components", "Components"],
		["/library/shadcn-ui", "Components"],
		["/guidelines/apple-human-interface", "Guidelines"],
		["/skills/taste-skill", "Skills"],
		["/inspiration/mobbin", "Inspiration"],
	])("%s belongs to %s", (pathname, label) => {
		expect(sectionsOf(pathname)).toStrictEqual([label]);
	});

	it.each(["/", "/skillset", "/compare", "/does-not-exist"])(
		"%s belongs to no section",
		(pathname) => {
			expect(sectionsOf(pathname)).toStrictEqual([]);
		}
	);
});
