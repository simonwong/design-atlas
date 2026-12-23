import { describe, expect, it } from "vitest";

import { contrastLevel, contrastRatio, formatRatio } from "./contrast";

describe(contrastRatio, () => {
	it("matches the WCAG reference values in either order", () => {
		expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21);
		expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21);
		expect(contrastRatio("#767676", "#ffffff")).toBeCloseTo(4.54, 2);
	});

	it("rejects anything but #rrggbb", () => {
		expect(() => contrastRatio("#fff", "#000000")).toThrow(/#rrggbb/u);
	});
});

describe(contrastLevel, () => {
	it.each([
		[7, "AAA"],
		[4.5, "AA"],
		[4.49, "AA large"],
		[2.99, "Fail"],
	])("rates %d as %s", (ratio, level) => {
		expect(contrastLevel(ratio)).toBe(level);
	});
});

describe(formatRatio, () => {
	it("rounds down", () => {
		expect(formatRatio(4.499)).toBe("4.49:1");
	});
});
