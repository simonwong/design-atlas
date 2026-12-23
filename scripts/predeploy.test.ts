// @vitest-environment node
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { site } from "../src/lib/site";
import { checkOrigin, checkSiteUrl } from "./predeploy";

const withOrigin = (value: unknown) => ({
	env: { PUBLIC_SITE_URL: { type: "text", value } },
});
const withProductionUrl = (url: string) => `const PRODUCTION_URL = "${url}";`;

describe(checkOrigin, () => {
	it("accepts a real https origin", () => {
		expect(checkOrigin(withOrigin("https://designatlas.dev"))).toBeNull();
	});

	it("rejects a placeholder origin", () => {
		expect(
			checkOrigin(withOrigin("https://design-atlas.example.workers.dev"))
		).toMatch(/placeholder/u);
	});

	it("rejects http and missing origins", () => {
		expect(checkOrigin(withOrigin("http://localhost:3000"))).toMatch(/https/u);
		expect(checkOrigin({})).toMatch(/missing/u);
	});

	it.each([
		"https://designatlas.dev/",
		"https://designatlas.dev/path",
		"https://",
		"https://DesignAtlas.dev",
	])("rejects %s, which is not a bare origin", (origin) => {
		expect(checkOrigin(withOrigin(origin))).toMatch(/https origin/u);
	});

	it("rejects a build made for another origin", () => {
		const staging = "https://staging.designatlas.dev";
		expect(checkOrigin(withOrigin(staging))).toMatch(/must equal/u);
		expect(checkOrigin(withOrigin(staging), staging)).toBeNull();
	});
});

describe(checkSiteUrl, () => {
	it("accepts the committed site.url and PRODUCTION_URL", () => {
		expect(site.url).toBe("https://designatlas.dev");
		expect(
			checkSiteUrl(site.url, readFileSync("cloudflare.config.ts", "utf-8"))
		).toBeNull();
	});

	it("rejects a mismatch or an absent PRODUCTION_URL", () => {
		expect(
			checkSiteUrl("https://a.dev", withProductionUrl("https://b.dev"))
		).toMatch(/must equal/u);
		expect(checkSiteUrl("https://a.dev", "")).toMatch(/not found/u);
	});

	it("rejects placeholder and http site URLs", () => {
		const placeholder = "https://design-atlas.example.workers.dev";
		expect(checkSiteUrl(placeholder, withProductionUrl(placeholder))).toMatch(
			/placeholder/u
		);
		expect(
			checkSiteUrl("http://a.dev", withProductionUrl("http://a.dev"))
		).toMatch(/https/u);
	});
});
