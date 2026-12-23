// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getServerEnv, resetServerEnvForTests } from "./env.server";

describe(getServerEnv, () => {
	beforeEach(() => {
		resetServerEnvForTests();
	});

	afterEach(() => {
		vi.unstubAllEnvs();
		resetServerEnvForTests();
	});

	it.each(["", "   "])("treats blank values (%o) as unset", (blank) => {
		vi.stubEnv("GITHUB_TOKEN", blank);
		vi.stubEnv("PUBLIC_SITE_URL", blank);
		const env = getServerEnv();
		expect(env.GITHUB_TOKEN).toBeUndefined();
		expect(env.PUBLIC_SITE_URL).toBeUndefined();
	});

	it("reads and trims set values", () => {
		vi.stubEnv("GITHUB_TOKEN", " token ");
		vi.stubEnv("PUBLIC_SITE_URL", "http://localhost:3000");
		expect(getServerEnv()).toStrictEqual({
			GITHUB_TOKEN: "token",
			PUBLIC_SITE_URL: "http://localhost:3000",
		});
	});

	it("rejects a malformed origin", () => {
		vi.stubEnv("PUBLIC_SITE_URL", "localhost");
		expect(() => getServerEnv()).toThrow(/PUBLIC_SITE_URL/u);
	});

	it("requires PUBLIC_SITE_URL in production", () => {
		vi.stubEnv("PROD", true);
		vi.stubEnv("PUBLIC_SITE_URL", "");
		expect(() => getServerEnv()).toThrow(/PUBLIC_SITE_URL/u);
	});

	it("caches until reset", () => {
		vi.stubEnv("GITHUB_TOKEN", "first");
		expect(getServerEnv().GITHUB_TOKEN).toBe("first");
		vi.stubEnv("GITHUB_TOKEN", "second");
		expect(getServerEnv().GITHUB_TOKEN).toBe("first");
		resetServerEnvForTests();
		expect(getServerEnv().GITHUB_TOKEN).toBe("second");
	});
});
